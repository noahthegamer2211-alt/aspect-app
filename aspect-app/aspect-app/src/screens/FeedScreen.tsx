import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPosts, Post, updatePost } from '../services/storage';
import { getApiKey, generateComment } from '../services/togetherAI';
import { getRandomUsers, getUserById } from '../data/aiUsers';
import { Avatar } from '../components/Avatar';

const { width } = Dimensions.get('window');

export default function FeedScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});

  const loadPosts = useCallback(async () => {
    const loaded = await getPosts();
    setPosts(loaded);
  }, []);

  useFocusEffect(useCallback(() => {
    loadPosts();
  }, [loadPosts]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handleLike = async (post: Post) => {
    const apiKey = await getApiKey();
    if (!apiKey) return;

    // Toggle like from random AI user
    const randomUser = getRandomUsers(1)[0];
    const alreadyLiked = post.likes.includes(randomUser.id);
    const updatedPost = {
      ...post,
      likes: alreadyLiked
        ? post.likes.filter(id => id !== randomUser.id)
        : [...post.likes, randomUser.id],
    };
    await updatePost(updatedPost);
    await loadPosts();
  };

  const generateMoreComments = async (post: Post) => {
    const apiKey = await getApiKey();
    if (!apiKey) {
      Alert.alert('No API Key', 'Please set up your Together.ai API key first.');
      return;
    }

    const commenters = getRandomUsers(2, post.comments.map(c => c.userId));
    const newComments = await Promise.all(
      commenters.map(async (user) => {
        const text = await generateComment(user, post.caption || 'this photo', apiKey);
        return {
          id: `${Date.now()}-${user.id}`,
          userId: user.id,
          text,
          timestamp: Date.now(),
        };
      })
    );

    const updatedPost = {
      ...post,
      comments: [...post.comments, ...newComments],
    };
    await updatePost(updatedPost);
    await loadPosts();
  };

  const renderPost = ({ item: post }: { item: Post }) => {
    const showAllComments = expandedComments[post.id];
    const displayComments = showAllComments ? post.comments : post.comments.slice(0, 2);

    return (
      <View style={styles.postContainer}>
        {/* Header */}
        <View style={styles.postHeader}>
          <View style={styles.postHeaderLeft}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>You</Text>
            </View>
            <View>
              <Text style={styles.postUsername}>you</Text>
              <Text style={styles.postTime}>
                {new Date(post.timestamp).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/post-detail', params: { postId: post.id } })}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <TouchableOpacity
          onPress={() => router.push({ pathname: '/post-detail', params: { postId: post.id } })}
          activeOpacity={0.95}
        >
          <Image
            source={{ uri: post.imageUri }}
            style={styles.postImage}
            resizeMode="cover"
          />
        </TouchableOpacity>

        {/* Actions */}
        <View style={styles.postActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleLike(post)}>
            <Ionicons name="heart-outline" size={26} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push({ pathname: '/post-detail', params: { postId: post.id } })}
          >
            <Ionicons name="chatbubble-outline" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => generateMoreComments(post)}>
            <Ionicons name="refresh-outline" size={24} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Likes */}
        {post.likes.length > 0 && (
          <Text style={styles.likesText}>
            ❤️ {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
          </Text>
        )}

        {/* Caption */}
        {post.caption ? (
          <View style={styles.captionRow}>
            <Text style={styles.captionUsername}>you </Text>
            <Text style={styles.captionText}>{post.caption}</Text>
          </View>
        ) : null}

        {/* Comments */}
        {displayComments.map(comment => {
          const user = getUserById(comment.userId);
          if (!user) return null;
          return (
            <TouchableOpacity
              key={comment.id}
              style={styles.commentRow}
              onPress={() => router.push({ pathname: '/dm', params: { userId: user.id } })}
            >
              <Avatar user={user} size={24} />
              <View style={styles.commentContent}>
                <Text style={styles.commentUsername}>{user.username} </Text>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {post.comments.length > 2 && !showAllComments && (
          <TouchableOpacity
            onPress={() => setExpandedComments(prev => ({ ...prev, [post.id]: true }))}
          >
            <Text style={styles.viewMore}>
              View all {post.comments.length} comments
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerLogo}>aspect</Text>
        <TouchableOpacity onPress={() => router.push('/messages')}>
          <Ionicons name="paper-plane-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        renderItem={renderPost}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7C3AED" />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📷</Text>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button to share your first photo with your AI followers
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#1a1a1a',
  },
  headerLogo: {
    fontSize: 28,
    fontWeight: '200',
    color: '#fff',
    letterSpacing: 4,
  },
  postContainer: {
    marginBottom: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  postHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  postUsername: { color: '#fff', fontWeight: '600', fontSize: 14 },
  postTime: { color: '#555', fontSize: 11 },
  postImage: {
    width: width,
    height: width,
  },
  postActions: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 10,
    gap: 16,
  },
  actionBtn: { padding: 2 },
  likesText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  captionRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 4,
    flexWrap: 'wrap',
  },
  captionUsername: { color: '#fff', fontWeight: '700', fontSize: 13 },
  captionText: { color: '#ddd', fontSize: 13, flex: 1 },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingTop: 5,
    gap: 8,
  },
  commentContent: { flexDirection: 'row', flex: 1, flexWrap: 'wrap' },
  commentUsername: { color: '#fff', fontWeight: '700', fontSize: 13 },
  commentText: { color: '#ddd', fontSize: 13, flex: 1 },
  viewMore: {
    color: '#666',
    fontSize: 13,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: '600', marginBottom: 10 },
  emptySubtitle: { color: '#666', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
