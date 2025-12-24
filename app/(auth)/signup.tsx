import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../src/config/firebase';

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [friendName, setFriendName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !friendName) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldur 🌸');
      return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // Firestore'a başlangıç verilerini yazıyoruz (Initial Game State)
      await setDoc(doc(db, "users", uid), {
        email: email,
        friendName: friendName,
        friendState: "happy", // Başlangıç modu
        stats: {
          hunger: 100, // Tok
          happiness: 100, // Mutlu
          energy: 100 // Dinç
        },
        lastInteraction: new Date()
      });

      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Kayıt Hatası', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-kawaii-bg justify-center px-6">
      <View className="items-center mb-8">
        {/* Logo veya sevimli bir ikon */}
        <Image 
          source={require('../../assets/icons/tab/icon_home.png')} 
          className="w-24 h-24 mb-4"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-kawaii-text">Aramıza Katıl!</Text>
        <Text className="text-gray-400 mt-2">Kendi sanal arkadaşını oluştur ✨</Text>
      </View>

      <View className="space-y-4">
         <TextInput
          className="w-full bg-white p-4 rounded-2xl border border-kawaii-pink text-kawaii-text"
          placeholder="Arkadaşının Adı (Örn: Yumi)"
          value={friendName}
          onChangeText={setFriendName}
          placeholderTextColor="#A0A0A0"
        />
        <TextInput
          className="w-full bg-white p-4 rounded-2xl border border-kawaii-pink text-kawaii-text"
          placeholder="E-posta Adresi"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor="#A0A0A0"
        />
        <TextInput
          className="w-full bg-white p-4 rounded-2xl border border-kawaii-pink text-kawaii-text"
          placeholder="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#A0A0A0"
        />

        <TouchableOpacity 
          onPress={handleSignup}
          disabled={loading}
          className="w-full bg-kawaii-darkPink p-4 rounded-2xl items-center shadow-md mt-4"
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text className="text-white font-bold text-lg">Oluştur ve Başla 💖</Text>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center mt-4">
          <Text className="text-gray-500">Zaten bir hesabın var mı? </Text>
          <Link href="/login" asChild>
            <TouchableOpacity>
              <Text className="text-kawaii-darkPink font-bold">Giriş Yap</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </View>
  );
}