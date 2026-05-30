import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getDMs, DMConversation } from '../services/storage';
import { getUserById, AI_USERS } from '../data/aiUsers';
import { Avatar } from '../components/Avatar';

export default function MessagesScreen() {
  const [conversations, setConversations] = useState<DMConversation[]>([]);

  const loadConversations = useCallback(async () => {
    const dms = await getDMs();
    // Sort by most recent message
    dms.sort((a, b) => {
      const aLast = a.messages[a.messages.length - 1]?.timestamp || 0;
      const bLast = b.messages[b.messages.length - 1]?.timestamp || 0;
      return bLast - aLast;
    });
    setConversations(dms);
  }, []);

  useFocusEffect(useCallback(() => {
    loadConversations();
  }, [loadConversations]));

  const startNewDM = () => {
    // Pick a random AI user who doesn't have a conversation yet
    const existingIds = conversations.map(c => c.id);
    const available = AI_USERS.filter(u => !existingIds.includes(u.id));
    if (available.length > 0) {
      const random = available[Math.floor(Math.random() * available.length)];
      router.push({ pathname: '/dm', params: { userId: random.id } });
    }
  };

  const renderConversation = ({ item }: { item: DMConversation }) => {
    const user = getUserById(item.id);
    if (!user) return null;
    const lastMsg = item.messages[item.messages.length - 1];
    const hasUnread = item.messages.some(
      m => m.role === 'ai' && m.timestamp > item.lastRead
    );

    return (
      <TouchableOpacity
        style={styles.convRow}
        onPress={() => router.push({ pathname: '/dm', params: { userId: user.id } })}
      >
        <View style={styles.avatarContainer}>
          <Avatar user={user} size={52} />
          {hasUnread && <View style={styles.unreadDot} />}
        </View>
        <View style={styles.convInfo}>
          <View style={styles.convHeader}>
            <Text style={styles.convName}>{user.displayName}</Text>
            {lastMsg && (
              <Text style={styles.convTime}>
                {new Date(lastMsg.timestamp).toLocaleDateString()}
              </Text>
            )}
          </View>
          <Text style={styles.convUsername}>@{user.username}</Text>
          {lastMsg && (
            <Text style={[styles.convPreview, hasUnread && styles.convPreviewUnread]} numberOfLines={1}>
              {lastMsg.role === 'user' ? 'You: ' : ''}{lastMsg.content}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity onPress={startNewDM}>
          <Ionicons name="create-outline" size={24} color="#7C3AED" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={renderConversation}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the pencil icon to start chatting with one of your AI followers
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={startNewDM}>
              <Text style={styles.startButtonText}>Start a Conversation</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#1a1a1a',
  },
  headerTitle: { color: '#fff', fontWeight: '600', fontSize: 18 },
  convRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#111',
  },
  avatarContainer: { position: 'relative' },
  unreadDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7C3AED',
    borderWidth: 2,
    borderColor: '#0a0a0a',
  },
  convInfo: { flex: 1, justifyContent: 'center' },
  convHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  convName: { color: '#fff', fontWeight: '600', fontSize: 15 },
  convTime: { color: '#555', fontSize: 12 },
  convUsername: { color: '#555', fontSize: 12, marginBottom: 2 },
  convPreview: { color: '#666', fontSize: 13, marginTop: 2 },
  convPreviewUnread: { color: '#ccc', fontWeight: '500' },
  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '600', marginBottom: 10 },
  emptySubtitle: { color: '#666', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  startButton: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  startButtonText: { color: '#fff', fontWeight: '600' },
});
