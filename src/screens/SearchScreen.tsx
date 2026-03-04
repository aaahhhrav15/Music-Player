import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { searchSongs, type SearchResult } from '../api/musicApi';
import { usePlayerStore } from '../store/usePlayerStore';
import TrackListItem from '../components/TrackListItem';
import type { Track } from '../types/api.types';
import type { TabScreenProps } from '../types/navigation.types';

const PAGE_LIMIT = 20;

export default function SearchScreen({ navigation }: TabScreenProps<'Search'>) {
  const insets = useSafeAreaInsets();
  const play = usePlayerStore((s) => s.play);
  const activeTrack = usePlayerStore((s) => s.activeTrack);

  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  const isFetchingMore = useRef(false);

  const handleSearch = useCallback(async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    Keyboard.dismiss();
    setSearching(true);
    setTracks([]);
    setPage(1);

    try {
      const result: SearchResult = await searchSongs(trimmed, 1, PAGE_LIMIT);
      setTracks(result.tracks);
      setTotal(result.total);
      setPage(2);
    } catch {
      // handled silently
    } finally {
      setSearching(false);
    }
  }, [query]);

  const loadMore = useCallback(async () => {
    if (isFetchingMore.current || loading || tracks.length >= total) return;

    isFetchingMore.current = true;
    setLoading(true);

    try {
      const result = await searchSongs(query.trim(), page, PAGE_LIMIT);
      setTracks((prev) => [...prev, ...result.tracks]);
      setPage((p) => p + 1);
    } catch {
      // pagination failure — silent
    } finally {
      setLoading(false);
      isFetchingMore.current = false;
    }
  }, [query, page, total, tracks.length, loading]);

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
      <Text style={styles.header}>Search</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="What do you want to listen to?"
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {searching && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1DB954" />
        </View>
      )}

      {!searching && tracks.length === 0 && (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>
            Find songs, artists, and more
          </Text>
        </View>
      )}

      {tracks.length > 0 && (
        <FlatList
          data={tracks}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={styles.listContent}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator color="#1DB954" style={styles.footer} />
            ) : null
          }
          keyboardShouldPersistTaps="handled"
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
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchInput: {
    backgroundColor: '#282828',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#fff',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#888',
    fontSize: 15,
  },
  listContent: {
    paddingBottom: 80,
  },
  footer: {
    paddingVertical: 20,
  },
});
