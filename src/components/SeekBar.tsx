import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  LayoutChangeEvent,
} from 'react-native';
import { useProgress } from 'react-native-track-player';

import { usePlayerStore } from '../store/usePlayerStore';

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function SeekBar() {
  const { position, duration } = useProgress(300);
  const seekTo = usePlayerStore((s) => s.seekTo);

  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);
  const [barWidth, setBarWidth] = useState(0);
  const lastSeekPosRef = useRef(0);

  const displayPosition = isSeeking ? seekPosition : position;
  const progressPercent = duration > 0 ? (displayPosition / duration) * 100 : 0;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (evt) => {
      if (barWidth <= 0 || duration <= 0) return;
      setIsSeeking(true);
      const x = evt.nativeEvent.locationX;
      const ratio = Math.max(0, Math.min(1, x / barWidth));
      const newPos = ratio * duration;
      lastSeekPosRef.current = newPos;
      setSeekPosition(newPos);
    },

    onPanResponderMove: (evt) => {
      if (barWidth <= 0 || duration <= 0) return;
      const x = evt.nativeEvent.locationX;
      const ratio = Math.max(0, Math.min(1, x / barWidth));
      const newPos = ratio * duration;
      lastSeekPosRef.current = newPos;
      setSeekPosition(newPos);
    },

    onPanResponderRelease: () => {
      const target = lastSeekPosRef.current;
      if (duration > 0 && target >= 0 && target <= duration) {
        void seekTo(target);
      }
      setIsSeeking(false);
    },
  });

  const onLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={styles.container}>
      <View
        style={styles.trackBar}
        onLayout={onLayout}
        {...panResponder.panHandlers}
      >
        {/* Background */}
        <View style={styles.trackBg} />

        {/* Filled portion */}
        <View style={[styles.trackFill, { width: `${progressPercent}%` }]} />

        {/* Thumb */}
        <View
          style={[
            styles.thumb,
            { left: `${progressPercent}%` },
          ]}
        />
      </View>

      <View style={styles.timeRow}>
        <Text style={styles.timeText}>{formatTime(displayPosition)}</Text>
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
}

const THUMB_SIZE = 14;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
    marginTop: 16,
  },
  trackBar: {
    height: 40,
    justifyContent: 'center',
  },
  trackBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#404040',
  },
  trackFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1DB954',
    position: 'absolute',
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: '#fff',
    marginLeft: -(THUMB_SIZE / 2),
    top: (40 - THUMB_SIZE) / 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeText: {
    color: '#b3b3b3',
    fontSize: 12,
  },
});
