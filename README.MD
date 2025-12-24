# 🐣 Kawaii Friend Simulator

Kawaii Friend Simulator, Expo ve React Native kullanılarak geliştirilmiş bir **Virtual Companion (Sanal Arkadaş)** mobil uygulamasıdır.  
Kullanıcılar kendi dijital arkadaşlarını oluşturur, onunla etkileşime girer ve durumunu (state) yönetir.

Bu proje bir **oyun değil**, gerçek hayata yakın, store’a çıkabilecek basit bir mobil ürün olarak tasarlanmıştır.

---

## 🎯 Amaç

Bu uygulamanın amacı:

- Expo ekosistemi ile mobil uygulama geliştirme pratiği kazanmak
- State yönetimini gerçek bir senaryo üzerinden öğrenmek
- Firebase Authentication & Firestore kullanımını kavramak
- Push Notification mantığını uygulamalı olarak görmek
- Basit ama çalışan bir mobil ürün ortaya koymak

---

## 🛠️ Kullanılan Teknolojiler

| Alan           | Teknoloji                                  |
| -------------- | ------------------------------------------ |
| Framework      | Expo (Managed Workflow)                    |
| UI             | React Native                               |
| Dil            | TypeScript                                 |
| Styling        | NativeWind                                 |
| Authentication | Firebase Authentication (Email / Password) |
| Database       | Firebase Firestore                         |
| Notifications  | Expo Notifications                         |
| Navigation     | Expo Router (Bottom Tabs)                  |

❌ Redux / Zustand kullanılmamıştır  
❌ Custom backend veya API yoktur

---

## 🧩 Uygulama Konsepti

Uygulama, kullanıcının kendi **dijital arkadaşını (virtual companion)** oluşturduğu ve onunla etkileşime geçtiği bir simülasyondur.

- ❌ Mood app değildir
- ❌ Checklist app değildir
- ✅ Tamagotchi / Tomodachi benzeri bir **Virtual Companion** deneyimidir

---

## 🔐 Authentication

- Firebase Authentication kullanılmıştır
- Email / Password ile giriş yapılır
- Login olmadan uygulama kullanılamaz
- Kullanıcı ilk giriş yaptığında Firestore’da arkadaşı otomatik olarak oluşturulur

---

## 🐣 Home Screen – My Friend

Ana ekranda aşağıdaki bilgiler yer alır:

- Karakter görseli (PNG / illustration)
- Karakter adı
- Karakterin mevcut durumu (state)

Karakter durumu Firestore’dan okunur ve **gerçek zamanlı** olarak UI’da güncellenir.

---

## 🎮 Friend States

Karakterin durumu Firestore’da tutulur.

Örnek state’ler:

- `hungry`
- `tired`
- `happy`
- `bored`

State değişimleri kullanıcı etkileşimleri ile gerçekleşir.

---

## 🎮 Interactions

Uygulamada en az 3 zorunlu etkileşim bulunur:

| Action  | Açıklama              |
| ------- | --------------------- |
| 🍎 Feed | Karakteri besler      |
| 🎮 Play | Karakterle oynar      |
| 💤 Rest | Karakteri dinlendirir |

Her etkileşim:

- Karakter state’ini değiştirir
- Firestore’a kaydedilir
- UI’da anında güncellenir

---

## ☁️ Firestore Veri Modeli
