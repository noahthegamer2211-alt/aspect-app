import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { savePost } from '../services/storage';
import { getApiKey, generateComment } from '../services/togetherAI';
import { getRandomUsers } from '../data/aiUsers';

const { width } = Dimensions.get('window');

export default function NewPostScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow access to your photos to post images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow camera access to take photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    if (!imageUri) {
      Alert.alert('Select a photo', 'Pick or take a photo first.');
      return;
    }

    const apiKey = await getApiKey();
    if (!apiKey) {
      Alert.alert('No API Key', 'Set up your Together.ai key in Settings first.');
      return;
    }

    setLoading(true);
    setLoadingText('Posting to your feed...');

    const postId = `post_${Date.now()}`;

    // Pick random likers (5-15 AI users instantly like it)
    const likeCount = Math.floor(Math.random() * 11) + 5;
    const likers = getRandomUsers(likeCount);

    // Generate initial comments from 3-6 AI users
    setLoadingText('Your followers are reacting...');
    const commentCount = Math.floor(Math.random() * 4) + 3;
    const commenters = getRandomUsers(commentCount, likers.map(u => u.id));

    const comments = await Promise.all(
      commenters.map(async (user, i) => {
        const text = await generateComment(user, caption || 'this amazing photo', apiKey);
        return {
          id: `comment_${postId}_${i}`,
          userId: user.id,
          text,
          timestamp: Date.now() + i * 1000,
        };
      })
    );

    const newPost = {
      id: postId,
      imageUri,
      caption,
      timestamp: Date.now(),
      likes: likers.map(u => u.id),
      comments,
    };

    await savePost(newPost);
    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelBtn}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Post</Text>
        <TouchableOpacity onPress={handlePost} disabled={loading || !imageUri}>
          <Text style={[styles.shareBtn, (!imageUri || loading) && styles.shareBtnDisabled]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {!imageUri ? (
          <View style={styles.pickContainer}>
            <Text style={styles.pickTitle}>Add a photo</Text>
            <TouchableOpacity style={styles.pickButton} onPress={pickFromGallery}>
              <Ionicons name="images-outline" size={28} color="#7C3AED" />
              <Text style={styles.pickButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pickButton} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={28} color="#7C3AED" />
              <Text style={styles.pickButtonText}>Take a Photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <TouchableOpacity style={styles.changePhoto} onPress={pickFromGallery}>
              <Text style={styles.changePhotoText}>Change Photo</Text>
            </TouchableOpacity>
            <View style={styles.captionContainer}>
              <View style={styles.userAvatarSmall}>
                <Text style={styles.userAvatarText}>You</Text>
              </View>
              <TextInput
                style={styles.captionInput}
                placeholder="Write a caption..."
                placeholderTextColor="#555"
                value={caption}
                onChangeText={setCaption}
                multiline
                maxLength={500}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={styles.loadingText}>{loadingText}</Text>
        </View>
      )}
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
  cancelBtn: { color: '#aaa', fontSize: 15 },
  shareBtn: { color: '#7C3AED', fontWeight: '700', fontSize: 15 },
  shareBtnDisabled: { opacity: 0.3 },
  pickContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  pickTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '300',
    marginBottom: 40,
    letterSpacing: 1,
  },
  pickButton: {
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  pickButtonText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  previewImage: {
    width: width,
    height: width,
  },
  changePhoto: {
    padding: 12,
    alignItems: 'center',
  },
  changePhotoText: { color: '#7C3AED', fontSize: 13 },
  captionContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    alignItems: 'flex-start',
  },
  userAvatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  captionInput: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    lineHeight: 22,
    minHeight: 60,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
  },
});
