import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Track } from '../types/api.types';

interface TrackListItemProps {
  track: Track;
  onPress: (track: Track) => void;
  onLongPress?: (track: Track) => void;
  isActive?: boolean;
  /** Render a trailing icon/button (e.g. remove from queue) */
  trailing?: React.ReactNode;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function TrackListItem({ track, onPress, onLongPress, isActive, trailing }: TrackListItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(track)}
      onLongPress={onLongPress ? () => onLongPress(track) : undefined}
    >
      <Image
        source={{ uri: track.artwork }}
        style={styles.artwork}
      />

      <View style={styles.info}>
        <Text
          style={[styles.title, isActive && styles.activeTitle]}
          numberOfLines={1}
        >
          {track.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {track.artist} · {track.album}
        </Text>
      </View>

      {isActive && (
        <Ionicons
          name="musical-notes"
          size={16}
          color="#1DB954"
          style={styles.activeIcon}
        />
      )}

      <Text style={styles.duration}>{formatDuration(track.duration)}</Text>

      {trailing}
    </Pressable>
  );
}

export default React.memo(TrackListItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  pressed: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: '#333',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  activeTitle: {
    color: '#1DB954',
  },
  subtitle: {
    color: '#b3b3b3',
    fontSize: 13,
    marginTop: 2,
  },
  activeIcon: {
    marginRight: 6,
  },
  duration: {
    color: '#b3b3b3',
    fontSize: 12,
    marginRight: 4,
    minWidth: 36,
    textAlign: 'right',
  },
});
