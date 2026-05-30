import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getUserById } from '../data/aiUsers';
import { getDMConversation, saveDMMessage, markDMRead, DMMessage } from '../services/storage';
import { getApiKey, generateDMResponse, generateInitialDM } from '../services/togetherAI';
import { Avatar } from '../components/Avatar';

export default function DMScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [messages, setMessages] = useState<DMMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const user = getUserById(userId || '');

  const loadMessages = useCallback(async () => {
    if (!userId) return;
    const conv = await getDMConversation(userId);
    const msgs = conv?.messages || [];
    setMessages(msgs);
    await markDMRead(userId);

    // If no messages, AI sends an opening message
    if (msgs.length === 0 && user) {
      const apiKey = await getApiKey();
      if (apiKey) {
        setTyping(true);
        const opener = await generateInitialDM(user, apiKey);
        setTyping(false);
        const aiMsg: DMMessage = {
          id: `dm_${Date.now()}`,
          role: 'ai',
          content: opener,
          timestamp: Date.now(),
        };
        await saveDMMessage(userId, aiMsg);
        setMessages([aiMsg]);
        await markDMRead(userId);
      }
    }
  }, [userId, user]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const sendMessage = async () => {
    if (!input.trim() || !userId || !user) return;
    const apiKey = await getApiKey();
    if (!apiKey) return;

    const userMsg: DMMessage = {
      id: `dm_${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    await saveDMMessage(userId, userMsg);
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    setTyping(true);
    const history = newMessages.map(m => ({
      role: m.role === 'user' ? 'user' as const : 'assistant' as const,
      content: m.content,
    }));

    const response = await generateDMResponse(user, history, apiKey);
    setTyping(false);

    const aiMsg: DMMessage = {
      id: `dm_${Date.now() + 1}`,
      role: 'ai',
      content: response,
      timestamp: Date.now(),
    };

    await saveDMMessage(userId, aiMsg);
    setMessages([...newMessages, aiMsg]);
    await markDMRead(userId);
  };

  const renderMessage = ({ item }: { item: DMMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgRow, isUser && styles.msgRowUser]}>
        {!isUser && user && <Avatar user={user} size={28} />}
        <View style={[styles.msgBubble, isUser ? styles.msgBubbleUser : styles.msgBubbleAI]}>
          <Text style={[styles.msgText, isUser && styles.msgTextUser]}>{item.content}</Text>
        </View>
      </View>
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: '#fff', padding: 20 }}>User not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Avatar user={user} size={32} />
          <View>
            <Text style={styles.headerName}>{user.displayName}</Text>
            <Text style={styles.headerUsername}>@{user.username}</Text>
          </View>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListFooterComponent={
            typing ? (
              <View style={styles.typingRow}>
                <Avatar user={user} size={28} />
                <View style={styles.typingBubble}>
                  <ActivityIndicator size="small" color="#7C3AED" />
                </View>
              </View>
            ) : null
          }
          contentContainerStyle={{ padding: 16, gap: 10 }}
        />

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`Message ${user.displayName}...`}
            placeholderTextColor="#555"
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!input.trim() || typing}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#1a1a1a',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerName: { color: '#fff', fontWeight: '600', fontSize: 15 },
  headerUsername: { color: '#555', fontSize: 12 },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 4,
  },
  msgRowUser: { justifyContent: 'flex-end' },
  msgBubble: {
    maxWidth: '75%',
    borderRadius: 18,
    padding: 12,
  },
  msgBubbleAI: {
    backgroundColor: '#1a1a1a',
    borderBottomLeftRadius: 4,
  },
  msgBubbleUser: {
    backgroundColor: '#7C3AED',
    borderBottomRightRadius: 4,
  },
  msgText: { color: '#ddd', fontSize: 15, lineHeight: 20 },
  msgTextUser: { color: '#fff' },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  typingBubble: {
    backgroundColor: '#1a1a1a',
    borderRadius: 18,
    padding: 12,
    paddingHorizontal: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    gap: 10,
    borderTopWidth: 0.5,
    borderTopColor: '#1a1a1a',
  },
  input: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 0.5,
    borderColor: '#2a2a2a',
  },
  sendBtn: {
    backgroundColor: '#7C3AED',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
});
