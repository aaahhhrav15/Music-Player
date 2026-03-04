import apiClient from './apiClient';
import type {
  SaavnSearchResponse,
  SaavnSongDetailResponse,
  SaavnSong,
  SaavnImage,
  SaavnDownloadUrl,
  Track,
} from '../types/api.types';

// ─── HTML entity decoding (Saavn returns encoded strings) ───────────────────

const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'",
  '&#039;': "'",
};

const ENTITY_PATTERN = /&(?:amp|lt|gt|quot|apos|#0?39);/g;

function decodeHTMLEntities(text: string): string {
  return text.replace(ENTITY_PATTERN, (match) => HTML_ENTITIES[match] ?? match);
}

// ─── Quality extraction utilities ────────────────────────────────────────────

const IMAGE_QUALITY_PREFERENCE: SaavnImage['quality'][] = ['500x500', '150x150', '50x50'];
const AUDIO_QUALITY_PREFERENCE: SaavnDownloadUrl['quality'][] = ['320kbps', '160kbps', '96kbps', '48kbps', '12kbps'];

function getBestImageUrl(images: SaavnImage[]): string {
  for (const quality of IMAGE_QUALITY_PREFERENCE) {
    const match = images.find((img) => img.quality === quality);
    if (match) return match.url;
  }
  return images[images.length - 1]?.url ?? '';
}

function getBestAudioUrl(urls: SaavnDownloadUrl[]): string {
  for (const quality of AUDIO_QUALITY_PREFERENCE) {
    const match = urls.find((dl) => dl.quality === quality);
    if (match) return match.url;
  }
  return urls[urls.length - 1]?.url ?? '';
}

// ─── Map raw API song → clean Track ─────────────────────────────────────────

export function mapSaavnSongToTrack(song: SaavnSong): Track {
  const artistNames = song.artists.primary.map((a) => a.name).join(', ');

  return {
    id: song.id,
    title: decodeHTMLEntities(song.name),
    artist: decodeHTMLEntities(artistNames || 'Unknown Artist'),
    album: decodeHTMLEntities(song.album.name),
    artwork: getBestImageUrl(song.image),
    url: getBestAudioUrl(song.downloadUrl),
    duration: song.duration,
    language: song.language,
  };
}

// ─── API functions ───────────────────────────────────────────────────────────

export interface SearchResult {
  total: number;
  start: number;
  tracks: Track[];
}

export async function searchSongs(
  query: string,
  page: number = 1,
  limit: number = 20,
): Promise<SearchResult> {
  const { data: response } = await apiClient.get<SaavnSearchResponse>(
    '/search/songs',
    { params: { query, page, limit } },
  );

  if (!response.success) {
    throw new Error('Search request failed');
  }

  return {
    total: response.data.total,
    start: response.data.start,
    tracks: response.data.results.map(mapSaavnSongToTrack),
  };
}

export async function getSongDetails(id: string): Promise<Track | null> {
  const { data: response } = await apiClient.get<SaavnSongDetailResponse>(
    `/songs/${id}`,
  );

  if (!response.success || response.data.length === 0) {
    return null;
  }

  return mapSaavnSongToTrack(response.data[0]);
}
