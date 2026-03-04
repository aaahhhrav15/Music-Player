import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import TrackPlayer, { RepeatMode } from 'react-native-track-player';
import { MMKV } from 'react-native-mmkv';
import * as FileSystem from 'expo-file-system';
import type { Track } from '../types/api.types';

// ─── MMKV storage adapter for Zustand persist ───────────────────────────────

const mmkv = new MMKV({ id: 'player-storage' });

const mmkvStorage: StateStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => mmkv.delete(key),
};

// ─── Store types ─────────────────────────────────────────────────────────────

export interface PlayerState {
  // Playback state
  activeTrack: Track | null;
  isPlaying: boolean;
  repeatMode: RepeatMode;
  shuffleMode: boolean;

  // Queue
  queue: Track[];

  // Downloads (by track id)
  downloadedIds: string[];
  downloads: Track[];
  downloadPaths: Record<string, string>;
  downloadStatus: Record<string, 'idle' | 'downloading' | 'downloaded' | 'error'>;

  // Actions — playback
  play: (track: Track) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  skipToNext: () => Promise<void>;
  skipToPrevious: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
  setRepeatMode: (mode: RepeatMode) => Promise<void>;
  toggleShuffle: () => void;

  // Actions — queue
  addToQueue: (track: Track) => Promise<void>;
  removeFromQueue: (trackId: string) => Promise<void>;
  clearQueue: () => Promise<void>;
  playFromQueue: (index: number) => Promise<void>;

  // Actions — queue ordering
  moveInQueue: (fromIndex: number, toIndex: number) => void;

  // Actions — downloads
  downloadTrack: (track: Track) => Promise<void>;
  removeDownload: (trackId: string) => Promise<void>;

  // Actions — state sync (called from PlaybackService events)
  setActiveTrack: (track: Track | null) => void;
  setIsPlaying: (playing: boolean) => void;
}

// ─── Helper: convert our Track to TrackPlayer's format ───────────────────────

function toTPTrack(track: Track) {
  return {
    id: track.id,
    url: track.url,
    title: track.title,
    artist: track.artist,
    artwork: track.artwork,
    duration: track.duration,
    album: track.album,
  };
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      activeTrack: null,
      isPlaying: false,
      repeatMode: RepeatMode.Off,
      shuffleMode: false,
      queue: [],
      downloadedIds: [],
      downloads: [],
      downloadPaths: {},
      downloadStatus: {},

      // ── Playback ────────────────────────────────────────────────────────

      play: async (track: Track) => {
        const { queue, downloadPaths } = get();

        // If track isn't in the queue yet, add it
        const existsInQueue = queue.some((t) => t.id === track.id);
        if (!existsInQueue) {
          set({ queue: [...queue, track] });
        }

        const url = downloadPaths[track.id] ?? track.url;
        await TrackPlayer.reset();
        await TrackPlayer.add({
          ...toTPTrack(track),
          url,
        });
        await TrackPlayer.play();

        set({ activeTrack: track, isPlaying: true });
      },

      togglePlayPause: async () => {
        const { isPlaying } = get();
        if (isPlaying) {
          await TrackPlayer.pause();
        } else {
          await TrackPlayer.play();
        }
        set({ isPlaying: !isPlaying });
      },

      skipToNext: async () => {
        const { queue, activeTrack, repeatMode, shuffleMode, downloadPaths } = get();
        if (queue.length === 0 || !activeTrack) return;

        const currentIndex = queue.findIndex((t) => t.id === activeTrack.id);
        let nextIndex: number;

        if (shuffleMode) {
          // Pick a random index that isn't the current one
          if (queue.length === 1) return;
          do {
            nextIndex = Math.floor(Math.random() * queue.length);
          } while (nextIndex === currentIndex);
        } else {
          nextIndex = currentIndex + 1;
        }

        if (nextIndex >= queue.length) {
          if (repeatMode === RepeatMode.Queue) {
            nextIndex = 0;
          } else {
            return; // end of queue, no repeat
          }
        }

        const nextTrack = queue[nextIndex];
        const url = downloadPaths[nextTrack.id] ?? nextTrack.url;
        await TrackPlayer.reset();
        await TrackPlayer.add({
          ...toTPTrack(nextTrack),
          url,
        });
        await TrackPlayer.play();
        set({ activeTrack: nextTrack, isPlaying: true });
      },

      skipToPrevious: async () => {
        const { queue, activeTrack, repeatMode, downloadPaths } = get();
        if (queue.length === 0 || !activeTrack) return;

        const currentIndex = queue.findIndex((t) => t.id === activeTrack.id);
        let prevIndex = currentIndex - 1;

        if (prevIndex < 0) {
          if (repeatMode === RepeatMode.Queue) {
            prevIndex = queue.length - 1;
          } else {
            // Restart current track
            await TrackPlayer.seekTo(0);
            return;
          }
        }

        const prevTrack = queue[prevIndex];
        const url = downloadPaths[prevTrack.id] ?? prevTrack.url;
        await TrackPlayer.reset();
        await TrackPlayer.add({
          ...toTPTrack(prevTrack),
          url,
        });
        await TrackPlayer.play();
        set({ activeTrack: prevTrack, isPlaying: true });
      },

      seekTo: async (seconds: number) => {
        await TrackPlayer.seekTo(seconds);
      },

      setRepeatMode: async (mode: RepeatMode) => {
        await TrackPlayer.setRepeatMode(mode);
        set({ repeatMode: mode });
      },

      toggleShuffle: () => {
        set((state) => ({ shuffleMode: !state.shuffleMode }));
      },

      // ── Queue management ────────────────────────────────────────────────

      addToQueue: async (track: Track) => {
        const { queue } = get();
        if (queue.some((t) => t.id === track.id)) return; // deduplicate
        set({ queue: [...queue, track] });
      },

      removeFromQueue: async (trackId: string) => {
        const { queue, activeTrack } = get();
        const filtered = queue.filter((t) => t.id !== trackId);
        set({ queue: filtered });

        if (activeTrack?.id === trackId) {
          await TrackPlayer.reset();
          set({ activeTrack: null, isPlaying: false });
        }
      },

      clearQueue: async () => {
        await TrackPlayer.reset();
        set({ queue: [], activeTrack: null, isPlaying: false });
      },

      playFromQueue: async (index: number) => {
        const { queue, downloadPaths } = get();
        if (index < 0 || index >= queue.length) return;

        const track = queue[index];
        const url = downloadPaths[track.id] ?? track.url;
        await TrackPlayer.reset();
        await TrackPlayer.add({
          ...toTPTrack(track),
          url,
        });
        await TrackPlayer.play();
        set({ activeTrack: track, isPlaying: true });
      },

      moveInQueue: (fromIndex: number, toIndex: number) => {
        const { queue } = get();
        if (
          fromIndex === toIndex ||
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= queue.length ||
          toIndex >= queue.length
        ) {
          return;
        }
        const updated = [...queue];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        set({ queue: updated });
      },

      downloadTrack: async (track: Track) => {
        const { downloadedIds, downloads, downloadPaths, downloadStatus } = get();
        const currentStatus = downloadStatus[track.id];
        if (currentStatus === 'downloading' || downloadedIds.includes(track.id)) return;

        try {
          set({
            downloadStatus: {
              ...downloadStatus,
              [track.id]: 'downloading',
            },
          });

          const downloadsDir = `${FileSystem.documentDirectory}downloads/`;

          await FileSystem.makeDirectoryAsync(downloadsDir, {
            intermediates: true,
          });

          const dest = `${downloadsDir}${track.id}.mp3`;
          const result = await FileSystem.downloadAsync(track.url, dest);

          const finalPath = result?.uri ?? dest;
          const nextDownloadedIds = [...downloadedIds, track.id];
          const exists = downloads.some((t) => t.id === track.id);
          const nextDownloads = exists ? downloads : [...downloads, track];
          const nextPaths = { ...downloadPaths, [track.id]: finalPath };
          const nextStatus = { ...downloadStatus, [track.id]: 'downloaded' };

          set({
            downloadedIds: nextDownloadedIds,
            downloads: nextDownloads,
            downloadPaths: nextPaths,
            downloadStatus: nextStatus,
          });
        } catch (e) {
          // For now just log; UI can surface errors later
          // eslint-disable-next-line no-console
          console.warn('Download failed', e);
          set({
            downloadStatus: {
              ...downloadStatus,
              [track.id]: 'error',
            },
          });
        }
      },

      removeDownload: async (trackId: string) => {
        const { downloadedIds, downloads, downloadPaths, downloadStatus } = get();
        try {
          const path = downloadPaths[trackId];
          if (path) {
            try {
              await FileSystem.deleteAsync(path, { idempotent: true });
            } catch {
              // ignore file deletion errors, we'll still update state
            }
          }
        } finally {
          set({
            downloadedIds: downloadedIds.filter((id) => id !== trackId),
            downloads: downloads.filter((t) => t.id !== trackId),
            downloadPaths: Object.fromEntries(
              Object.entries(downloadPaths).filter(([id]) => id !== trackId),
            ),
            downloadStatus: Object.fromEntries(
              Object.entries(downloadStatus).filter(([id]) => id !== trackId),
            ),
          });
        }
      },

      // ── State sync (called from background PlaybackService) ─────────────

      setActiveTrack: (track: Track | null) => set({ activeTrack: track }),
      setIsPlaying: (playing: boolean) => set({ isPlaying: playing }),
    }),
    {
      name: 'player-queue-storage',
      storage: createJSONStorage(() => mmkvStorage),
      // Persist queue & downloads — playback state resets on launch
      partialize: (state) => ({
        queue: state.queue,
        downloadedIds: state.downloadedIds,
        downloads: state.downloads,
        downloadPaths: state.downloadPaths,
        downloadStatus: state.downloadStatus,
      }),
    },
  ),
);
