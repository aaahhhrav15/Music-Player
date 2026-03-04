import React, { useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';

import { usePlayerStore } from '../store/usePlayerStore';
import TrackListItem from '../components/TrackListItem';
import type { Track } from '../types/api.types';
import type { RootStackScreenProps } from '../types/navigation.types';

export default function QueueScreen({ navigation }: RootStackScreenProps<'Queue'>) {
  const queue = usePlayerStore((s) => s.queue);
  const activeTrack = usePlayerStore((s) => s.activeTrack);
  const play = usePlayerStore((s) => s.play);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const clearQueue = usePlayerStore((s) => s.clearQueue);
  const moveInQueue = usePlayerStore((s) => s.moveInQueue);

  const handleClearQueue = useCallback(() => {
    Alert.alert(
      'Clear Queue',
      'Remove all songs from the queue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => clearQueue(),
        },
      ],
    );
  }, [clearQueue]);

  const handleTrackPress = useCallback(
    (track: Track) => {
      play(track);
    },
    [play],
  );

  const renderItem = useCallback(
    ({ item, drag }: RenderItemParams<Track>) => (
      <TrackListItem
        track={item}
        onPress={handleTrackPress}
        onLongPress={drag}
        isActive={activeTrack?.id === item.id}
        trailing={
          <Pressable
            onPress={() => removeFromQueue(item.id)}
            hitSlop={10}
            style={styles.removeBtn}
          >
            <Ionicons name="close-circle-outline" size={22} color="#b3b3b3" />
          </Pressable>
        }
      />
    ),
    [handleTrackPress, activeTrack?.id, removeFromQueue],
  );

  const keyExtractor = useCallback((item: Track) => item.id, []);

  return (
    <View style={styles.container}>
      {/* Summary bar */}
      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          {queue.length} {queue.length === 1 ? 'song' : 'songs'}
        </Text>

        <View style={styles.summaryActions}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs', { screen: 'Search' })}
            hitSlop={8}
            style={styles.addBtn}
          >
            <Ionicons name="add" size={18} color="#1DB954" />
            <Text style={styles.addText}>Add Songs</Text>
          </Pressable>

          {queue.length > 0 && (
            <Pressable onPress={handleClearQueue} hitSlop={8}>
              <Text style={styles.clearText}>Clear All</Text>
            </Pressable>
          )}
        </View>
      </View>

      {queue.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={64} color="#404040" />
          <Text style={styles.emptyTitle}>Your queue is empty</Text>
          <Text style={styles.emptySubtitle}>
            Search and play songs to build your queue
          </Text>
        </View>
      ) : (
        <DraggableFlatList
          data={queue}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          onDragEnd={({ from, to }) => {
            moveInQueue(from, to);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  summaryText: {
    color: '#b3b3b3',
    fontSize: 14,
  },
  summaryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addText: {
    color: '#1DB954',
    fontSize: 14,
    fontWeight: '600',
  },
  clearText: {
    color: '#e74c3c',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 80,
  },
  removeBtn: {
    paddingLeft: 8,
  },
});
