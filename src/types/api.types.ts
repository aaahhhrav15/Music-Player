// ─── Raw JioSaavn API response shapes ────────────────────────────────────────
// Derived from live calls to https://saavn.sumit.co

export interface SaavnImage {
  quality: '50x50' | '150x150' | '500x500';
  url: string;
}

export interface SaavnDownloadUrl {
  quality: '12kbps' | '48kbps' | '96kbps' | '160kbps' | '320kbps';
  url: string;
}

export interface SaavnArtist {
  id: string;
  name: string;
  role: string;
  image: SaavnImage[];
  type: 'artist';
  url: string;
}

export interface SaavnAlbum {
  id: string;
  name: string;
  url: string;
}

export interface SaavnSong {
  id: string;
  name: string;
  type: 'song';
  year: string;
  releaseDate: string | null;
  duration: number;
  label: string;
  explicitContent: boolean;
  playCount: number;
  language: string;
  hasLyrics: boolean;
  lyricsId: string | null;
  url: string;
  copyright: string;
  album: SaavnAlbum;
  artists: {
    primary: SaavnArtist[];
    featured: SaavnArtist[];
    all: SaavnArtist[];
  };
  image: SaavnImage[];
  downloadUrl: SaavnDownloadUrl[];
}

// ─── API response wrappers ───────────────────────────────────────────────────

export interface SaavnSearchResponse {
  success: boolean;
  data: {
    total: number;
    start: number;
    results: SaavnSong[];
  };
}

export interface SaavnSongDetailResponse {
  success: boolean;
  data: SaavnSong[];
}

// ─── Clean app-level Track type (used by TrackPlayer & Zustand) ──────────────

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  url: string;
  duration: number;
  language: string;
}
