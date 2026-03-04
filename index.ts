import { registerRootComponent } from 'expo';
import TrackPlayer from 'react-native-track-player';

import App from './App';

registerRootComponent(App);

// Background playback service — implemented fully in Phase 3
TrackPlayer.registerPlaybackService(() => require('./src/services/PlaybackService'));
