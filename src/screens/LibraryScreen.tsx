import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { usePlayerStore } from '../store/usePlayerStore';
import TrackListItem from '../components/TrackListItem';
import type { Track } from '../types/api.types';
import type { TabScreenProps } from '../types/navigation.types';

export default function LibraryScreen({ navigation }: TabScreenProps<'Library'>) {
  const insets = useSafeAreaInsets();
  const queue = usePlayerStore((s) => s.queue);
  const downloads = usePlayerStore((s) => s.downloads);
  const activeTrack = usePlayerStore((s) => s.activeTrack);
  const removeDownload = usePlayerStore((s) => s.removeDownload);
  const play = usePlayerStore((s) => s.play);

  const handleTrackPress = useCallback(
    (track: Track) => play(track),
    [play],
  );

  const renderItem = useCallback(
    ({ item }: { item: Track }) => (
      <TrackListItem
        track={item}
        onPress={handleTrackPress}
        isActive={activeTrack?.id === item.id}
      />
    ),
    [handleTrackPress, activeTrack?.id],
  );

  const keyExtractor = useCallback((item: Track) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Your Library</Text>
        <Pressable
          onPress={() => navigation.getParent()?.navigate('Queue')}
          hitSlop={8}
        >
          <Ionicons name="list" size={24} color="#fff" />
        </Pressable>
      </View>

      {queue.length === 0 && downloads.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={64} color="#404040" />
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptySubtitle}>
            Songs you play will appear in your library
          </Text>
        </View>
      ) : (
        <>
          {downloads.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Downloads</Text>
              <View style={styles.downloadsSection}>
                {downloads.map((track) => (
                  <TrackListItem
                    key={track.id}
                    track={track}
                    onPress={handleTrackPress}
                    isActive={activeTrack?.id === track.id}
                    trailing={
                      <Pressable
                        onPress={() => removeDownload(track.id)}
                        hitSlop={8}
                        style={styles.removeDownloadBtn}
                      >
                        <Ionicons name="trash-outline" size={18} color="#e74c3c" />
                      </Pressable>
                    }
                  />
                ))}
              </View>
            </>
          )}

          {queue.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Recently Played</Text>
              <FlatList
                data={queue}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                contentContainerStyle={styles.listContent}
              />
            </>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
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
  downloadsSection: {
    paddingBottom: 8,
  },
  removeDownloadBtn: {
    paddingLeft: 8,
  },
});
