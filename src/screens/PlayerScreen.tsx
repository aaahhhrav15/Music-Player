import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RepeatMode } from 'react-native-track-player';

import { usePlayerStore } from '../store/usePlayerStore';
import SeekBar from '../components/SeekBar';
import type { RootStackScreenProps } from '../types/navigation.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ART_SIZE = SCREEN_WIDTH - 64;

const REPEAT_ICONS: Record<RepeatMode, { name: keyof typeof Ionicons.glyphMap; active: boolean }> = {
  [RepeatMode.Off]: { name: 'repeat', active: false },
  [RepeatMode.Queue]: { name: 'repeat', active: true },
  [RepeatMode.Track]: { name: 'repeat-outline', active: true },
};

function cycleRepeatMode(current: RepeatMode): RepeatMode {
  if (current === RepeatMode.Off) return RepeatMode.Queue;
  if (current === RepeatMode.Queue) return RepeatMode.Track;
  return RepeatMode.Off;
}

export default function PlayerScreen({ navigation }: RootStackScreenProps<'FullPlayer'>) {
  const insets = useSafeAreaInsets();

  const activeTrack = usePlayerStore((s) => s.activeTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const repeatMode = usePlayerStore((s) => s.repeatMode);
  const shuffleMode = usePlayerStore((s) => s.shuffleMode);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const skipToNext = usePlayerStore((s) => s.skipToNext);
  const skipToPrevious = usePlayerStore((s) => s.skipToPrevious);
  const setRepeatMode = usePlayerStore((s) => s.setRepeatMode);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const downloadTrack = usePlayerStore((s) => s.downloadTrack);
  const removeDownload = usePlayerStore((s) => s.removeDownload);
  const downloadedIds = usePlayerStore((s) => s.downloadedIds);
  const downloadStatus = usePlayerStore((s) => s.downloadStatus);

  if (!activeTrack) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyText}>No track selected</Text>
      </View>
    );
  }

  const repeatIcon = REPEAT_ICONS[repeatMode];
  const currentStatus = downloadStatus[activeTrack.id];
  const isDownloaded = downloadedIds.includes(activeTrack.id) || currentStatus === 'downloaded';
  const isDownloading = currentStatus === 'downloading';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-down" size={28} color="#fff" />
        </Pressable>

        <Text style={styles.topBarTitle} numberOfLines={1}>
          Now Playing
        </Text>

        <View style={styles.topBarRight}>
          <Pressable
            onPress={() => {
              if (isDownloading) return;
              if (isDownloaded) {
                void removeDownload(activeTrack.id);
              } else {
                void downloadTrack(activeTrack);
              }
            }}
            hitSlop={10}
            style={styles.topIconBtn}
          >
            <Ionicons
              name={
                isDownloading
                  ? 'time-outline'
                  : isDownloaded
                  ? 'download-outline'
                  : 'cloud-download-outline'
              }
              size={22}
              color={
                isDownloading
                  ? '#b3b3b3'
                  : isDownloaded
                  ? '#1DB954'
                  : '#fff'
              }
            />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Queue')}
            hitSlop={12}
            style={styles.topIconBtn}
          >
            <Ionicons name="list" size={24} color="#fff" />
          </Pressable>
        </View>
      </View>

      {/* Album art */}
      <View style={styles.artContainer}>
        <Image
          source={{ uri: activeTrack.artwork }}
          style={styles.artwork}
        />
      </View>

      {/* Track info */}
      <View style={styles.trackInfo}>
        <Text style={styles.title} numberOfLines={2}>
          {activeTrack.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {activeTrack.artist}
        </Text>
      </View>

      {/* Seek bar */}
      <SeekBar />

      {/* Playback controls */}
      <View style={styles.controlsRow}>
        <Pressable onPress={toggleShuffle} hitSlop={10} style={styles.smallControl}>
          <Ionicons
            name="shuffle"
            size={22}
            color={shuffleMode ? '#1DB954' : '#b3b3b3'}
          />
          <Text style={styles.smallControlLabel}>Shuffle</Text>
        </Pressable>

        <View style={styles.mainControls}>
          <Pressable onPress={skipToPrevious} hitSlop={10} style={styles.sideControl}>
            <Ionicons name="play-skip-back" size={30} color="#fff" />
            <Text style={styles.sideControlLabel}>Previous</Text>
          </Pressable>

          <Pressable
            onPress={togglePlayPause}
            style={styles.playBtn}
            hitSlop={10}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={34}
              color="#000"
            />
          </Pressable>

          <Pressable onPress={skipToNext} hitSlop={10} style={styles.sideControl}>
            <Ionicons name="play-skip-forward" size={30} color="#fff" />
            <Text style={styles.sideControlLabel}>Next</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => setRepeatMode(cycleRepeatMode(repeatMode))}
          hitSlop={10}
          style={styles.smallControl}
        >
          <Ionicons
            name={repeatIcon.name}
            size={22}
            color={repeatIcon.active ? '#1DB954' : '#b3b3b3'}
          />
          <Text style={styles.smallControlLabel}>Repeat</Text>
          {repeatMode === RepeatMode.Track && (
            <Text style={styles.repeatBadge}>1</Text>
          )}
        </Pressable>
      </View>

      {/* Download control moved to top bar */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topBarTitle: {
    color: '#b3b3b3',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topIconBtn: {
    marginLeft: 16,
  },

  // Album art
  artContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 16,
  },
  artwork: {
    width: ART_SIZE,
    height: ART_SIZE,
    borderRadius: 12,
    backgroundColor: '#282828',
  },

  // Track info
  trackInfo: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  artist: {
    color: '#b3b3b3',
    fontSize: 16,
    marginTop: 4,
  },

  // Controls
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 28,
  },
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  sideControl: {
    alignItems: 'center',
  },
  sideControlLabel: {
    marginTop: 6,
    fontSize: 11,
    color: '#b3b3b3',
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallControl: {
    alignItems: 'center',
  },
  smallControlLabel: {
    marginTop: 6,
    fontSize: 11,
    color: '#b3b3b3',
  },
  repeatBadge: {
    position: 'absolute',
    bottom: -4,
    right: -2,
    color: '#1DB954',
    fontSize: 9,
    fontWeight: '700',
  },
  // download controls now live in top bar
});
