import TrackPlayer, { Event } from 'react-native-track-player';
import { usePlayerStore } from '../store/usePlayerStore';

/**
 * Background playback service registered with TrackPlayer at the app entry
 * point (index.ts). This runs even when the app is backgrounded or the
 * screen is off. All handlers sync state back to the Zustand store so the
 * UI stays consistent.
 */
module.exports = async function PlaybackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, async () => {
    await TrackPlayer.play();
    usePlayerStore.getState().setIsPlaying(true);
  });

  TrackPlayer.addEventListener(Event.RemotePause, async () => {
    await TrackPlayer.pause();
    usePlayerStore.getState().setIsPlaying(false);
  });

  TrackPlayer.addEventListener(Event.RemoteStop, async () => {
    await TrackPlayer.reset();
    usePlayerStore.getState().setIsPlaying(false);
    usePlayerStore.getState().setActiveTrack(null);
  });

  TrackPlayer.addEventListener(Event.RemoteNext, async () => {
    await usePlayerStore.getState().skipToNext();
  });

  TrackPlayer.addEventListener(Event.RemotePrevious, async () => {
    await usePlayerStore.getState().skipToPrevious();
  });

  TrackPlayer.addEventListener(Event.RemoteSeek, async (event) => {
    await TrackPlayer.seekTo(event.position);
  });

  // Fired when TrackPlayer's current track ends naturally
  TrackPlayer.addEventListener(Event.PlaybackQueueEnded, async (event) => {
    if (event.track == null) return;
    const { repeatMode } = usePlayerStore.getState();
    // RepeatMode.Track is handled natively by TrackPlayer.
    // RepeatMode.Queue → skip to the first track.
    if (repeatMode === TrackPlayer.RepeatMode.Queue) {
      await usePlayerStore.getState().playFromQueue(0);
    } else {
      usePlayerStore.getState().setIsPlaying(false);
    }
  });

  // Keep Zustand's isPlaying in sync when the native player state changes
  // (e.g. audio focus loss on Android)
  TrackPlayer.addEventListener(Event.PlaybackState, async (event) => {
    const isPlaying =
      event.state === TrackPlayer.State.Playing ||
      event.state === TrackPlayer.State.Buffering;
    usePlayerStore.getState().setIsPlaying(isPlaying);
  });
};
