import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { getApiKey } from '../src/services/togetherAI';
import { router } from 'expo-router';

export default function RootLayout() {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    getApiKey().then(key => {
      if (!key) {
        router.replace('/setup');
      }
      setChecked(true);
    });
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0a0a0a' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="messages" />
        <Stack.Screen name="dm" />
        <Stack.Screen name="new-post" />
        <Stack.Screen name="post-detail" />
      </Stack>
    </>
  );
}
