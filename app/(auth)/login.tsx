import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../src/config/firebase';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Giriş Hatası', 'E-posta veya şifre hatalı olabilir 😿');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-kawaii-bg flex-1 justify-center px-6">
      <View className="mb-10 items-center">
        <Image
          source={require('../../assets/characters/yumi/yumi_happy.png')}
          className="mb-4 h-32 w-32"
          resizeMode="contain"
        />
        <Text className="text-kawaii-text text-3xl font-bold">Tekrar Merhaba!</Text>
        <Text className="mt-2 text-gray-400">Arkadaşın seni özledi 💕</Text>
      </View>

      <View className="space-y-4">
        <TextInput
          className="border-kawaii-pink text-kawaii-text w-full rounded-2xl border bg-white p-4"
          placeholder="E-posta Adresi"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor="#A0A0A0"
        />
        <TextInput
          className="border-kawaii-pink text-kawaii-text w-full rounded-2xl border bg-white p-4"
          placeholder="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#A0A0A0"
        />

        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
          className="bg-kawaii-darkPink mt-4 w-full items-center rounded-2xl p-4 shadow-md">
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text className="text-lg font-bold text-white">Giriş Yap 🌸</Text>
          )}
        </TouchableOpacity>

        <View className="mt-4 flex-row justify-center">
          <Text className="text-gray-500">Henüz bir arkadaşın yok mu? </Text>
          <Link href="/signup" asChild>
            <TouchableOpacity>
              <Text className="text-kawaii-darkPink font-bold">Oluştur</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </View>
  );
}
