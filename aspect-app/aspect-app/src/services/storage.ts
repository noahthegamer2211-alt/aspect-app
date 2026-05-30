import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Post {
  id: string;
  imageUri: string;
  caption: string;
  timestamp: number;
  likes: string[]; // array of AI user IDs who liked
  comments: Comment[];
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  timestamp: number;
}

export interface DMConversation {
  id: string; // AI user ID
  messages: DMMessage[];
  lastRead: number;
}

export interface DMMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

const POSTS_KEY = 'aspect_posts';
const DMS_KEY = 'aspect_dms';

// POSTS
export const getPosts = async (): Promise<Post[]> => {
  try {
    const data = await AsyncStorage.getItem(POSTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
};

export const savePost = async (post: Post): Promise<void> => {
  const posts = await getPosts();
  posts.unshift(post);
  await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

export const updatePost = async (updatedPost: Post): Promise<void> => {
  const posts = await getPosts();
  const idx = posts.findIndex(p => p.id === updatedPost.id);
  if (idx !== -1) {
    posts[idx] = updatedPost;
    await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }
};

export const deletePost = async (postId: string): Promise<void> => {
  const posts = await getPosts();
  const filtered = posts.filter(p => p.id !== postId);
  await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(filtered));
};

// DMs
export const getDMs = async (): Promise<DMConversation[]> => {
  try {
    const data = await AsyncStorage.getItem(DMS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
};

export const getDMConversation = async (userId: string): Promise<DMConversation | null> => {
  const dms = await getDMs();
  return dms.find(d => d.id === userId) || null;
};

export const saveDMMessage = async (
  userId: string,
  message: DMMessage
): Promise<void> => {
  const dms = await getDMs();
  const idx = dms.findIndex(d => d.id === userId);
  if (idx !== -1) {
    dms[idx].messages.push(message);
    if (message.role === 'user') dms[idx].lastRead = Date.now();
  } else {
    dms.push({ id: userId, messages: [message], lastRead: message.role === 'user' ? Date.now() : 0 });
  }
  await AsyncStorage.setItem(DMS_KEY, JSON.stringify(dms));
};

export const markDMRead = async (userId: string): Promise<void> => {
  const dms = await getDMs();
  const idx = dms.findIndex(d => d.id === userId);
  if (idx !== -1) {
    dms[idx].lastRead = Date.now();
    await AsyncStorage.setItem(DMS_KEY, JSON.stringify(dms));
  }
};

export const getUnreadDMCount = async (): Promise<number> => {
  const dms = await getDMs();
  let count = 0;
  for (const dm of dms) {
    const unread = dm.messages.filter(
      m => m.role === 'ai' && m.timestamp > dm.lastRead
    );
    count += unread.length;
  }
  return count;
};
