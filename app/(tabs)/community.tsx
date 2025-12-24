import { Stack } from 'expo-router';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../../src/config/firebase';
import { useSettings } from '../context/SettingsContext';

type InteractionEntry = {
  id: string;
  userEmail: string;
  action?: string; // Feed, Play, Rest
  mood?: string;   // Eski versiyon uyumluluğu için
  timestamp: any;
};

export default function Community() {
  const { darkMode } = useSettings();
  const [interactions, setInteractions] = useState<InteractionEntry[]>([]);

  useEffect(() => {
    // Moods koleksiyonunu dinliyoruz (Home ekranı buraya yazıyor)
    const q = query(collection(db, 'moods'), orderBy('timestamp', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: InteractionEntry[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as InteractionEntry);
      });
      setInteractions(list);
    });

    return () => unsubscribe();
  }, []);

  const getActionDetails = (action: string | undefined, mood: string | undefined) => {
    // Yeni sistem (Action based)
    if (action === 'feed') return { emoji: '🍎', text: 'fed Yumi' };
    if (action === 'play') return { emoji: '🎮', text: 'played with Yumi' };
    if (action === 'rest') return { emoji: '💤', text: 'put Yumi to sleep' };

    // Eski sistem (Mood based - fallback)
    switch (mood) {
      case 'happy': return { emoji: '😊', text: 'is feeling happy' };
      case 'sad': return { emoji: '😢', text: 'is feeling sad' };
      case 'bored': return { emoji: '😐', text: 'is feeling bored' };
      case 'sleepy': return { emoji: '😴', text: 'is sleepy' };
      default: return { emoji: '✨', text: 'interacted with Yumi' };
    }
  };

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? 'bg-gray-900' : 'bg-white'} px-4`}>
      <Stack.Screen options={{ headerShown: false }} />

      <Text
        className={`mt-4 text-center text-3xl ${darkMode ? 'text-white' : 'text-slate-600'} mb-6`}
        style={{ fontFamily: 'CherryBombOne_400Regular' }}>
        Community Log
      </Text>

      <FlatList
        data={interactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const { emoji, text } = getActionDetails(item.action, item.mood);
          
          return (
            <View
              className={`mb-4 rounded-2xl p-4 shadow-sm ${darkMode ? 'bg-gray-800' : 'bg-pink-50'}`}>
              <View className="flex-row items-center justify-between">
                <Text className={`font-bold ${darkMode ? 'text-pink-300' : 'text-pink-500'}`}>
                  {item.userEmail ? item.userEmail.split('@')[0] : 'Anonymous'}
                </Text>
                <Text className="text-2xl">{emoji}</Text>
              </View>
              <Text className={`mt-1 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {text}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}