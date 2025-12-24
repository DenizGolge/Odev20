import { useAudioPlayer } from 'expo-audio';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useEffect, useMemo, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Image, ImageSourcePropType, Text, TouchableOpacity, View, SafeAreaView } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SpeechBubble } from '../../src/components/SpeechBubble';
import { db } from '../../src/config/firebase';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const { width, height } = Dimensions.get('window');

// --- STAT BAR BİLEŞENİ ---
const StatBar = ({ icon, value, color, label }: { icon: string; value: number; color: string; label: string }) => {
  const animatedWidth = useAnimatedStyle(() => {
    return {
      width: withTiming(`${Math.max(5, Math.min(100, value))}%`, { duration: 500 }),
    };
  });

  return (
    <View className="flex-col items-center mx-2">
      <View className="flex-row items-center mb-1">
        <Text className="text-lg mr-1">{icon}</Text>
        <Text className="text-white font-bold text-xs shadow-black drop-shadow-md">{label}</Text>
      </View>
      <View className="w-20 h-3 bg-black/30 rounded-full overflow-hidden border border-white/20">
        <Animated.View style={[{ height: '100%', backgroundColor: color }, animatedWidth]} />
      </View>
    </View>
  );
};

// Star Component
const Star = ({ style, delay, duration }: { style: any; delay: number; duration: number }) => {
  const opacity = useSharedValue(0.3);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: duration, easing: Easing.inOut(Easing.ease) }), -1, true)
    );
    scale.value = withDelay(
      delay,
      withRepeat(
        withTiming(1.2, { duration: duration, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [delay, duration, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[style, animatedStyle, { alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ fontSize: style.width, color: '#FFF' }}>✨</Text>
    </Animated.View>
  );
};

export default function Home() {
  const [isBlinking, setIsBlinking] = useState(false);
  const [characterState, setCharacterState] = useState<string>('happy'); 
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);
  
  // --- DÜZELTME BURADA YAPILDI ---
  // NodeJS.Timeout yerine ReturnType<typeof setTimeout> kullandık.
  // Bu sayede 'number is not assignable to Timeout' hatası çözüldü.
  const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // İstatistik State'leri
  const [stats, setStats] = useState({
    hunger: 40,   // Başlangıç değeri: 40
    happiness: 50,
    energy: 90
  });
  
  const scale = useSharedValue(1);
  const { musicEnabled, darkMode } = useSettings();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();

  // --- İHTİYAÇ KONTROL SİSTEMİ ---
  useEffect(() => {
    const checkNeeds = () => {
      // 30'un altına düştüğünde uyarı verir
      if (stats.hunger < 30) {
        setCurrentMessage("Karnım gurulduyor... 🍎");
        setCharacterState('sad');
      } else if (stats.energy < 30) {
        setCurrentMessage("Gözlerim kapanıyor... 💤");
        setCharacterState('sleepy');
      } else if (stats.happiness < 30) {
        setCurrentMessage("Çok sıkıldım... 🎮");
        setCharacterState('bored');
      } 
    };

    // Mesajların hemen kaybolmaması için 2 saniye gecikmeli kontrol
    const timer = setTimeout(() => {
        checkNeeds();
    }, 2000);

    return () => clearTimeout(timer);
  }, [stats]);


  // Interaction Handler
  const handleInteraction = async (action: 'feed' | 'play' | 'rest') => {
    let newState = 'happy';
    let message = '';
    
    if (action === 'feed') {
      newState = 'happy';
      message = "Mmm, çok lezzetli! 🍎";
      setStats(prev => ({
        ...prev,
        hunger: Math.min(100, prev.hunger + 20),
        energy: Math.min(100, prev.energy + 5)
      }));
    } else if (action === 'play') {
      newState = 'happy'; 
      message = "Oley! Çok eğlenceli! 🎮";
      setStats(prev => ({
        ...prev,
        happiness: Math.min(100, prev.happiness + 20),
        hunger: Math.max(0, prev.hunger - 10),
        energy: Math.max(0, prev.energy - 15)
      }));
    } else if (action === 'rest') {
      newState = 'sleepy';
      message = "İyi geceler... 💤";
      setStats(prev => ({
        ...prev,
        energy: Math.min(100, prev.energy + 30),
        hunger: Math.max(0, prev.hunger - 5)
      }));
    }

    setCharacterState(newState);
    setCurrentMessage(message);

    // --- 5 SANİYE KURALI ---
    // Eğer hali hazırda bir geri sayım varsa iptal et (üst üste tıklanırsa süre sıfırlansın)
    if (messageTimerRef.current) {
        clearTimeout(messageTimerRef.current);
    }

    // Yeni zamanlayıcı başlat (5 saniye sonra mesajı null yap)
    messageTimerRef.current = setTimeout(() => {
        setCurrentMessage(null);
    }, 5000);

    if (user) {
      try {
        await addDoc(collection(db, 'moods'), {
          userEmail: user.email,
          action: action,
          stats: stats,
          timestamp: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error adding interaction: ', error);
      }
    }
  };

  // --- Arka Plan Yıldızları ---
  const stars = useMemo(
    () =>
      Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        left: Math.random() * width,
        top: Math.random() * height,
        size: Math.random() * 15 + 10,
        delay: Math.random() * 2000,
        duration: Math.random() * 1000 + 1000,
      })),
    []
  );

  // --- Müzik ---
  const player = useAudioPlayer(require('../../assets/music/lofi-background-music.mp3'));

  useEffect(() => {
    player.loop = true;
    player.volume = 0.5;
  }, [player]);

  useEffect(() => {
    if (musicEnabled) {
      player.play();
    } else {
      player.pause();
    }
  }, [musicEnabled, player]);

  // --- Nefes Alma Animasyonu ---
  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.05, {
        duration: 3000,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [scale]);

  // --- Göz Kırpma ---
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const delay = Math.random() * 4000 + 2000;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scaleY: scale.value }],
    };
  });

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Arka Plan Resmi */}
      <Image
        source={
          darkMode
            ? require('../../assets/backgrounds/bg_home_dark.png')
            : require('../../assets/backgrounds/bg_home.png')
        }
        style={{ position: 'absolute', width: '100%', height: '100%' }}
        resizeMode="cover"
      />

      {/* Yıldızlar */}
      {stars.map((star) => (
        <Star
          key={star.id}
          style={{
            position: 'absolute',
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
          }}
          delay={star.delay}
          duration={star.duration}
        />
      ))}

      {/* SafeAreaView: Üst ve Alt boşlukları güvenli alanda tutar */}
      <SafeAreaView className="flex-1 justify-between">
        
        {/* 1. ÜST BÖLÜM: Başlık ve Statlar */}
        <View className="items-center mt-4 z-10">
          <Text
            style={{
              fontFamily: 'CherryBombOne_400Regular',
              fontSize: 48,
              color: 'white',
              textShadowColor: 'rgba(255, 105, 180, 0.5)',
              textShadowOffset: { width: 2, height: 2 },
              textShadowRadius: 4,
              marginBottom: 10
            }}>
            Yumi
          </Text>
          
          <View className="flex-row justify-center w-full px-4">
              <StatBar 
                  icon="🍎" 
                  label={i18n.language === 'tr' ? "Tokluk" : "Hunger"}
                  value={stats.hunger} 
                  color="#4ade80" 
              />
              <StatBar 
                  icon="🎮" 
                  label={i18n.language === 'tr' ? "Neşe" : "Fun"}
                  value={stats.happiness} 
                  color="#facc15" 
              />
              <StatBar 
                  icon="⚡" 
                  label={i18n.language === 'tr' ? "Enerji" : "Energy"}
                  value={stats.energy} 
                  color="#60a5fa" 
              />
          </View>
        </View>

        {/* 2. ORTA BÖLÜM: Karakter */}
        <View className="flex-1 items-center justify-center -mt-10">
          <View className="absolute h-[340px] w-[340px] rounded-full bg-white/40 blur-2xl" />

          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            {currentMessage && <SpeechBubble text={currentMessage} />}

            <Animated.Image
              source={
                  characterState === 'sleepy'
                  ? require('../../assets/characters/yumi/yumi_sleepy.png')
                  : characterState === 'bored'
                    ? require('../../assets/characters/yumi/yumi_bored.png')
                    : characterState === 'sad'
                      ? require('../../assets/characters/yumi/yumi_sad.png')
                      : characterState === 'happy'
                        ? require('../../assets/characters/yumi/yumi_happy.png')
                        : isBlinking
                          ? require('../../assets/characters/yumi/yumi_blink.png')
                          : require('../../assets/characters/yumi/yumi_base.png')
              }
              style={[{ width: width * 0.8, height: width * 0.8 }, animatedStyle]}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* 3. ALT BÖLÜM: Aksiyon Butonları */}
        {/* pb-40: Butonları biraz daha yukarı aldık */}
        <View className="w-full flex-row items-center justify-around px-8 pb-40">
          
          <View className="items-center">
              <ActionButton
              imageSource={require('../../assets/icons/actions/action_feed.png')} 
              onPress={() => handleInteraction('feed')}
              />
          </View>

          <View className="items-center">
              <ActionButton
              imageSource={require('../../assets/icons/actions/action_play.png')}
              onPress={() => handleInteraction('play')}
              />
          </View>

          <View className="items-center">
              <ActionButton
              imageSource={require('../../assets/icons/actions/action_rest.png')}
              onPress={() => handleInteraction('rest')}
              />
          </View>
          
        </View>
      </SafeAreaView>
    </View>
  );
}

const ActionButton = ({
  imageSource,
  onPress,
}: {
  imageSource: ImageSourcePropType;
  onPress: () => void;
}) => (
  <TouchableOpacity
    className="items-center justify-center shadow-2xl active:scale-95 transition-transform"
    activeOpacity={0.8}
    onPress={onPress}>
    <Image source={imageSource} style={{ width: 85, height: 85 }} resizeMode="contain" />
  </TouchableOpacity>
);