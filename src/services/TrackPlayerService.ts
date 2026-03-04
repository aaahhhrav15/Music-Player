import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
} from 'react-native-track-player';

let isInitialized = false;

/**
 * Idempotent TrackPlayer setup. Safe to call multiple times — the second call
 * is a no-op. Should be invoked once when the app mounts (inside App.tsx).
 */
export async function setupTrackPlayer(): Promise<void> {
  if (isInitialized) return;

  try {
    await TrackPlayer.setupPlayer({
      maxCacheSize: 1024 * 5, // 5 MB cache
    });

    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior:
          AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
        Capability.Stop,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
      ],
      progressUpdateEventInterval: 1,
    });

    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    isInitialized = true;
  } catch (error) {
    // setupPlayer throws if called twice; treat that as success
    const msg = (error as Error)?.message ?? '';
    if (msg.includes('already been initialized')) {
      isInitialized = true;
      return;
    }
    throw error;
  }
}
