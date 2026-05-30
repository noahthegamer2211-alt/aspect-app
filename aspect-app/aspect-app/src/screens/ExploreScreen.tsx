import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { AI_USERS } from '../data/aiUsers';
import { Avatar } from '../components/Avatar';

export default function ExploreScreen() {
  const [search, setSearch] = useState('');

  const filtered = AI_USERS.filter(u =>
    u.displayName.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.bio.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Followers</Text>
        <Text style={styles.headerCount}>{AI_USERS.length} AI users</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search followers..."
          placeholderTextColor="#555"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item: user }) => (
          <TouchableOpacity
            style={styles.userRow}
            onPress={() => router.push({ pathname: '/dm', params: { userId: user.id } })}
          >
            <Avatar user={user} size={48} />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.displayName}</Text>
              <Text style={styles.userUsername}>@{user.username}</Text>
              <Text style={styles.userBio} numberOfLines={1}>{user.bio}</Text>
            </View>
            <View style={styles.dmBtn}>
              <Text style={styles.dmBtnText}>DM</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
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
  headerTitle: { color: '#fff', fontWeight: '600', fontSize: 20 },
  headerCount: { color: '#666', fontSize: 13 },
  searchRow: { padding: 12 },
  searchInput: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    fontSize: 14,
    borderWidth: 0.5,
    borderColor: '#2a2a2a',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#0f0f0f',
  },
  userInfo: { flex: 1 },
  userName: { color: '#fff', fontWeight: '600', fontSize: 14 },
  userUsername: { color: '#555', fontSize: 12, marginTop: 1 },
  userBio: { color: '#777', fontSize: 12, marginTop: 2 },
  dmBtn: {
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#7C3AED',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  dmBtnText: { color: '#7C3AED', fontWeight: '600', fontSize: 12 },
});
