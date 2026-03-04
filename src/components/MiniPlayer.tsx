import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProgress } from 'react-native-track-player';

import { usePlayerStore } from '../store/usePlayerStore';
import type { RootStackParamList } from '../types/navigation.types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function MiniPlayer() {
  const navigation = useNavigation<NavProp>();
  const activeTrack = usePlayerStore((s) => s.activeTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const skipToNext = usePlayerStore((s) => s.skipToNext);
  const { position, duration } = useProgress(200);

  if (!activeTrack) return null;

  const progressPercent = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <Pressable
      style={styles.container}
      onPress={() => navigation.navigate('FullPlayer')}
    >
      {/* Thin progress bar along the top edge */}
      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
      </View>

      <View style={styles.content}>
        {/* Album art */}
        <Image
          source={{ uri: activeTrack.artwork }}
          style={styles.artwork}
        />

        {/* Track info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {activeTrack.title}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {activeTrack.artist}
          </Text>
        </View>

        {/* Controls */}
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            togglePlayPause();
          }}
          hitSlop={8}
          style={styles.controlBtn}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={26}
            color="#fff"
          />
        </Pressable>

        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            skipToNext();
          }}
          hitSlop={8}
          style={styles.controlBtn}
        >
          <Ionicons name="play-forward" size={22} color="#fff" />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#282828',
    borderTopWidth: 1,
    borderTopColor: '#383838',
  },
  progressBarBg: {
    height: 2,
    backgroundColor: '#404040',
  },
  progressBarFill: {
    height: 2,
    backgroundColor: '#1DB954',
  },
  content: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  artwork: {
    width: 42,
    height: 42,
    borderRadius: 6,
    backgroundColor: '#404040',
  },
  info: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  artist: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 1,
  },
  controlBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
