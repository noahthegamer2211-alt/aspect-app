import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { getApiKey, saveApiKey } from '../services/togetherAI';
import { router } from 'expo-router';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getApiKey().then(key => {
      if (key) setApiKey(key);
    });
  }, []);

  const handleSave = async () => {
    await saveApiKey(apiKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>API Configuration</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Together.ai API Key</Text>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="your-api-key-here"
              placeholderTextColor="#555"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>{saved ? '✓ Saved!' : 'Save API Key'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => Linking.openURL('https://api.together.ai')}
            >
              <Text style={styles.linkBtnText}>Get a free API key at together.ai →</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <Text style={styles.aboutText}>
              Aspect is your personal private social media feed powered by AI.{'\n\n'}
              • 103 unique AI personalities follow you{'\n'}
              • Unlimited photo uploads{'\n'}
              • Unlimited messages{'\n'}
              • All stored privately on your device{'\n'}
              • Powered by Together.ai
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: {
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#1a1a1a',
  },
  headerTitle: { color: '#fff', fontWeight: '600', fontSize: 20 },
  section: { padding: 16 },
  sectionTitle: { color: '#666', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
  card: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    borderWidth: 0.5,
    borderColor: '#1e1e1e',
  },
  label: { color: '#aaa', fontSize: 13, marginBottom: 8 },
  input: {
    backgroundColor: '#0a0a0a',
    borderWidth: 0.5,
    borderColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontFamily: 'monospace',
    fontSize: 12,
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  linkBtn: { alignItems: 'center', padding: 8 },
  linkBtnText: { color: '#7C3AED', fontSize: 13 },
  aboutText: { color: '#aaa', fontSize: 14, lineHeight: 22 },
});
