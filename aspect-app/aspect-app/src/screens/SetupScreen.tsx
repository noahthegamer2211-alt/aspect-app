import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Linking,
  Alert,
  ScrollView,
} from 'react-native';
import { saveApiKey } from '../services/togetherAI';
import { router } from 'expo-router';

export default function SetupScreen() {
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      Alert.alert('Enter your API key', 'You need a Together.ai API key to continue.');
      return;
    }
    setLoading(true);
    await saveApiKey(apiKey.trim());
    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>aspect</Text>
        <Text style={styles.tagline}>your personal AI social world</Text>

        <View style={styles.card}>
          <Text style={styles.title}>Welcome to Aspect</Text>
          <Text style={styles.description}>
            Aspect is a private social media feed just for you — with over 100 unique AI users who will like your posts, comment, and message you.{'\n\n'}
            To power the AI, you'll need a free API key from Together.ai.
          </Text>

          <View style={styles.steps}>
            <Text style={styles.stepTitle}>How to get your free API key:</Text>
            <Text style={styles.step}>1. Go to together.ai and sign up for free</Text>
            <Text style={styles.step}>2. Navigate to Settings → API Keys</Text>
            <Text style={styles.step}>3. Create a new key and paste it below</Text>
            <Text style={styles.stepNote}>💡 Free credits are enough for thousands of interactions</Text>
          </View>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => Linking.openURL('https://api.together.ai')}
          >
            <Text style={styles.linkButtonText}>Open Together.ai →</Text>
          </TouchableOpacity>

          <Text style={styles.inputLabel}>Your API Key</Text>
          <TextInput
            style={styles.input}
            placeholder="paste your together.ai API key here"
            placeholderTextColor="#555"
            value={apiKey}
            onChangeText={setApiKey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry={false}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Setting up...' : 'Enter Aspect →'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.privacy}>
            🔒 Your API key is stored only on your device and never sent anywhere except Together.ai
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: '200',
    color: '#fff',
    letterSpacing: 8,
    marginTop: 40,
    marginBottom: 8,
  },
  tagline: {
    color: '#666',
    fontSize: 14,
    marginBottom: 40,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1e1e1e',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 12,
  },
  description: {
    color: '#aaa',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  steps: {
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  stepTitle: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 10,
    fontSize: 13,
  },
  step: {
    color: '#aaa',
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 20,
  },
  stepNote: {
    color: '#7C3AED',
    fontSize: 12,
    marginTop: 8,
  },
  linkButton: {
    backgroundColor: '#1a1a2e',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#7C3AED',
  },
  linkButtonText: {
    color: '#7C3AED',
    fontWeight: '600',
    fontSize: 14,
  },
  inputLabel: {
    color: '#777',
    fontSize: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderRadius: 10,
    padding: 14,
    color: '#fff',
    fontSize: 13,
    marginBottom: 16,
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  privacy: {
    color: '#555',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});
