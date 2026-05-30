import { useEffect } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

export default function NewPostTab() {
  useEffect(() => {
    router.push('/new-post');
  }, []);
  return <View style={{ flex: 1, backgroundColor: '#0a0a0a' }} />;
}
