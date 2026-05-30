import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPosts, updatePost, deletePost, Post } from '../src/services/storage';
import { getApiKey, generateComment } from '../src/services/togetherAI';
import { getRandomUsers, getUserById } from '../src/data/aiUsers';
import { Avatar } from '../src/components/Avatar';

const { width } = Dimensions.get('window');

export default function PostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [generating, setGenerating] = useState(false);

  const loadPost = useCallback(async () => {
    const posts = await getPosts();
    const found = posts.find(p => p.id === postId);
    setPost(found || null);
  }, [postId]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleDelete = () => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (postId) {
            await deletePost(postId);
            router.back();
          }
        },
      },
    ]);
  };

  const generateMoreComments = async () => {
    if (!post) return;
    const apiKey = await getApiKey();
    if (!apiKey) return;
    setGenerating(true);
    const commenters = getRandomUsers(3, post.comments.map(c => c.userId));
    const newComments = await Promise.all(
      commenters.map(async (user) => {
        const text = await generateComment(user, post.caption || 'this photo', apiKey);
        return {
          id: `comment_${Date.now()}_${user.id}`,
          userId: user.id,
          text,
          timestamp: Date.now(),
        };
      })
    );
    const updated = { ...post, comments: [...post.comments, ...newComments] };
    await updatePost(updated);
    setPost(updated);
    setGenerating(false);
  };

  if (!post) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={post.comments}
        keyExtractor={item => item.id}
        ListHeaderComponent={() => (
          <View>
            <Image source={{ uri: post.imageUri }} style={styles.image} resizeMode="cover" />
            <View style={styles.postInfo}>
              {post.caption ? (
                <Text style={styles.caption}><Text style={styles.captionBold}>you </Text>{post.caption}</Text>
              ) : null}
              <Text style={styles.likes}>❤️ {post.likes.length} likes · {post.comments.length} comments</Text>
              <TouchableOpacity
                style={styles.generateBtn}
                onPress={generateMoreComments}
                disabled={generating}
              >
                <Ionicons name="refresh" size={14} color="#7C3AED" />
                <Text style={styles.generateBtnText}>
                  {generating ? 'Generating...' : 'Generate more comments'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />
          </View>
        )}
        renderItem={({ item: comment }) => {
          const user = getUserById(comment.userId);
          if (!user) return null;
          return (
            <TouchableOpacity
              style={styles.commentRow}
              onPress={() => router.push({ pathname: '/dm', params: { userId: user.id } })}
            >
              <Avatar user={user} size={36} />
              <View style={styles.commentContent}>
                <Text style={styles.commentName}>{user.displayName}</Text>
                <Text style={styles.commentUsername}>@{user.username}</Text>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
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
  headerTitle: { color: '#fff', fontWeight: '600', fontSize: 16 },
  image: { width, height: width },
  postInfo: { padding: 16 },
  caption: { color: '#ddd', fontSize: 14, marginBottom: 8 },
  captionBold: { fontWeight: '700', color: '#fff' },
  likes: { color: '#888', fontSize: 13, marginBottom: 12 },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#7C3AED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  generateBtnText: { color: '#7C3AED', fontSize: 13, fontWeight: '500' },
  divider: { height: 0.5, backgroundColor: '#1a1a1a' },
  commentRow: {
    flexDirection: 'row',
    padding: 14,
    gap: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#0f0f0f',
  },
  commentContent: { flex: 1 },
  commentName: { color: '#fff', fontWeight: '600', fontSize: 14 },
  commentUsername: { color: '#555', fontSize: 12, marginBottom: 3 },
  commentText: { color: '#ccc', fontSize: 14, lineHeight: 20 },
});
