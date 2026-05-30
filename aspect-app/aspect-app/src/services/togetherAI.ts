import AsyncStorage from '@react-native-async-storage/async-storage';
import { AIUser } from '../data/aiUsers';

const TOGETHER_API_URL = 'https://api.together.xyz/v1/chat/completions';
const API_KEY_STORAGE = 'together_api_key';

export const saveApiKey = async (key: string) => {
  await AsyncStorage.setItem(API_KEY_STORAGE, key);
};

export const getApiKey = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(API_KEY_STORAGE);
};

export const generateComment = async (
  user: AIUser,
  imageCaption: string,
  apiKey: string
): Promise<string> => {
  try {
    const response = await fetch(TOGETHER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
        max_tokens: 100,
        messages: [
          {
            role: 'system',
            content: user.personality + ' You are commenting on a social media post. Keep your comment short (1-2 sentences max), natural, and in character. Do not use quotation marks around your response.',
          },
          {
            role: 'user',
            content: `Comment on this post: "${imageCaption}"`,
          },
        ],
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || 'Love this! 🔥';
  } catch (error) {
    console.error('Comment generation error:', error);
    return 'Amazing! 🔥';
  }
};

export const generateDMResponse = async (
  user: AIUser,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[],
  apiKey: string
): Promise<string> => {
  try {
    const response = await fetch(TOGETHER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
        max_tokens: 200,
        messages: [
          {
            role: 'system',
            content: user.personality + ' You are having a direct message conversation on a social media app. Be natural, conversational, and stay in character. Keep responses reasonably short like a real DM.',
          },
          ...conversationHistory,
        ],
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || 'Hey!';
  } catch (error) {
    console.error('DM generation error:', error);
    return 'Sorry, having trouble responding right now...';
  }
};

export const generateInitialDM = async (
  user: AIUser,
  apiKey: string
): Promise<string> => {
  try {
    const response = await fetch(TOGETHER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
        max_tokens: 100,
        messages: [
          {
            role: 'system',
            content: user.personality + ' You are initiating a DM conversation on a social media app. Send a short, natural opening message that fits your personality. 1-2 sentences max.',
          },
          {
            role: 'user',
            content: 'Send an opening DM message to start a conversation.',
          },
        ],
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || 'Hey! Loved your content 🔥';
  } catch (error) {
    return 'Hey! Just wanted to reach out 👋';
  }
};
