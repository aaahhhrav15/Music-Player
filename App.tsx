import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import AppNavigator from './src/navigation/AppNavigator';
import MiniPlayer from './src/components/MiniPlayer';
import { setupTrackPlayer } from './src/services/TrackPlayerService';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#121212',
    card: '#181818',
    text: '#ffffff',
    primary: '#1DB954',
  },
};

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        await setupTrackPlayer();
      } catch (e) {
        console.warn('TrackPlayer setup failed:', e);
      }
      setIsReady(true);
    }
    void init();
  }, []);

  if (!isReady) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#1DB954" />
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer theme={navTheme}>
        <View style={styles.navigatorWrapper}>
          <AppNavigator />
          <MiniPlayer />
        </View>
      </NavigationContainer>
      <StatusBar style="light" />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#121212',
  },
  navigatorWrapper: {
    flex: 1,
  },
  loader: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
