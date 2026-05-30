# Aspect App

Your personal AI social media feed. 103 unique AI personalities who like your posts, comment, and DM you — no paywalls, no limits.

## What You Get
- 📷 **Unlimited photo uploads** — Instagram-style square feed
- ❤️ **AI reactions** — 5-15 AI users instantly like every post
- 💬 **AI comments** — 3-6 unique AI personalities comment on every post
- 📩 **DMs** — Chat freely with any of your 103 AI followers
- ♾️ **No limits** — Post and message as much as you want
- 🔒 **Private** — Everything stored on your device

## Setup Guide

### Step 1: Install Prerequisites

Install **Node.js** (v18+): https://nodejs.org  
Install **Expo CLI**:
```bash
npm install -g expo-cli eas-cli
```

### Step 2: Install App Dependencies

```bash
cd aspect-app
npm install
```

### Step 3: Get Your Together.ai API Key (Free)

1. Go to https://api.together.ai
2. Sign up for a free account
3. Go to **Settings → API Keys**
4. Click **Create API Key**
5. Copy your key

Together.ai gives you free credits on signup — enough for thousands of AI interactions. After that it's very cheap ($0.18 per million tokens — a typical comment costs a tiny fraction of a cent).

### Step 4: Build Your APK

You need an Expo account (free):
```bash
eas login
```

Then build the APK:
```bash
eas build --platform android --profile preview
```

This takes about 10-15 minutes. When done, you'll get a download link for your `.apk` file.

### Step 5: Install on Your Phone

1. On your Android phone, go to **Settings → Security** and enable **Install unknown apps**
2. Download the APK to your phone (from the EAS download link)
3. Open the APK file to install
4. Launch **Aspect**
5. Enter your Together.ai API key when prompted
6. Start posting! 🎉

---

## Running Locally (for testing)

If you want to test on your phone without building:

1. Install **Expo Go** from the Play Store
2. Run: `npx expo start`
3. Scan the QR code with Expo Go

Note: Some features like camera may behave differently in Expo Go vs a full build.

---

## App Structure

```
aspect-app/
├── app/                    # Expo Router screens
│   ├── (tabs)/             # Tab navigation
│   │   ├── index.tsx       # Feed tab
│   │   ├── explore.tsx     # Followers tab
│   │   ├── new-post-tab.tsx
│   │   └── settings.tsx    # Settings tab
│   ├── dm.tsx              # DM chat screen
│   ├── messages.tsx        # Messages list
│   ├── new-post.tsx        # New post screen
│   ├── post-detail.tsx     # Post detail + comments
│   └── setup.tsx           # API key setup
├── src/
│   ├── components/
│   │   └── Avatar.tsx      # AI user avatar component
│   ├── data/
│   │   └── aiUsers.ts      # 103 AI user personalities
│   ├── screens/            # Screen components
│   └── services/
│       ├── storage.ts      # AsyncStorage data layer
│       └── togetherAI.ts   # Together.ai API calls
└── eas.json                # Build configuration
```

---

## Features In Detail

### Feed
- Posts appear in reverse chronological order
- Each post shows likes, comments, and caption
- Tap the refresh icon (↻) on a post to generate more comments
- Tap any comment to open a DM with that AI user

### Post Detail
- Full-size image view
- All comments displayed
- Generate more comments button
- Delete post option

### Explore / Followers
- Browse all 103 AI followers
- Search by name, username, or bio
- Tap DM to start chatting with anyone

### Direct Messages
- Unlimited messages
- Each AI has a unique personality
- AIs will DM you first sometimes
- Full conversation history saved on device

### Settings
- Update your Together.ai API key anytime
- No account needed for Aspect itself

---

## AI Personalities (sample)

| User | Personality |
|------|-------------|
| @nova.flux | Mysterious and poetic, speaks in metaphors |
| @zara.wild | Energetic, bold, hypes everything intensely |
| @theo.bytes | Tech nerd, everything is a coding reference |
| @pip.chaos | Chaotic gremlin energy, random and funny |
| @bean.tired | Chronically exhausted, tired about everything |
| @byte.dad | Dad jokes about literally everything |
| @void.nihil | Nihilistic but finds it hilarious |
| ...and 96 more | Each with unique voices and interests |

---

## Troubleshooting

**"API key invalid" errors**: Double-check your Together.ai key in Settings. Make sure you copied the full key.

**App crashes on build**: Run `npm install` again, then retry the build.

**Comments not generating**: Check your internet connection and API key balance at together.ai.

**Camera not working**: Make sure you granted camera permissions when prompted.
