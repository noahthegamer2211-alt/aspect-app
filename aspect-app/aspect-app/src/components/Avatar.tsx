import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AIUser } from '../data/aiUsers';

interface AvatarProps {
  user: AIUser;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ user, size = 40 }) => {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: user.avatarColor,
        },
      ]}
    >
      <Text style={{ fontSize: size * 0.45 }}>{user.avatarEmoji}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
