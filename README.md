<a id="readme-top"></a>

<br />
<div align="center">
<h3 align="center">4HYBD — Snapshoot</h3>
<p align="center">Réseau social mobile inspiré de Snapchat / BeReal, ciblant les 16–35 ans.</p>
</div>

---

## Sommaire

- [À propos du projet](#à-propos-du-projet)
- [Architecture](#architecture)
- [Stack technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
  - [Backend (Docker Compose)](#backend-docker-compose)
  - [Frontend Android](#frontend-android)
- [Variables d'environnement](#variables-denvironnement)
- [Notifications push (FCM)](#notifications-push-fcm)
- [Fonctionnalités](#fonctionnalités)
- [Contributeurs](#contributeurs)

---

## À propos du projet

Snapshoot est une application mobile permettant d'échanger des messages, photos et courtes vidéos (10 s max), en conversation privée ou en groupe. Elle propose également la découverte de *stories* publiées par des utilisateurs à proximité via la géolocalisation GPS.

Le projet cible Android en priorité et est développé avec Ionic / Capacitor pour une compatibilité iOS future.

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Architecture

L'application repose sur une architecture **microservices** déployée avec Docker Compose. Chaque service est indépendant et communique via HTTP ou WebSocket.

```
Mobile App (Ionic/Capacitor)
        │
        ▼
    Nginx :8080          ← point d'entrée unique, sert aussi les fichiers /media/
        │
        ▼
   API Gateway           ← reverse proxy, validation JWT, routage
   ┌────┴────────────────────────────────────┐
   │                                         │
   ▼                                         ▼
AuthService          UserService       MessagingService     StoryService
(inscription/        (profils,         (contacts,           (stories,
 connexion JWT)       tokens FCM)       messages, SignalR,   géolocalisation,
                                        groupes, FCM)        Redis)
```

| Service | Port interne | Port hôte (dev) | Langage |
|---|---|---|---|
| Nginx | 80 | **8080** | — |
| API Gateway | 8080 | — | .NET 9 |
| AuthService | 8080 | 5001 | .NET 9 |
| UserService | 8080 | 5002 | .NET 9 |
| MessagingService | 8080 | 5003 | .NET 9 |
| StoryService | 8000 | 5004 | Python / FastAPI |
| SQL Server | 1433 | 1435 | — |
| Redis | 6379 | 6379 | — |

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Stack technique

### Frontend
| Technologie | Rôle |
|---|---|
| Ionic 8 + React 18 | UI mobile |
| Capacitor 8 | Accès natif Android/iOS |
| TypeScript + Vite | Build |
| TanStack Query | Gestion du cache serveur |
| Zustand | État global |
| Axios | Appels HTTP |
| @microsoft/signalr | WebSocket temps réel |
| @capacitor/push-notifications | Notifications FCM (background) |
| @capacitor/local-notifications | Notifications locales (foreground) |
| @capacitor/geolocation | GPS pour les stories à proximité |
| @capacitor/camera | Capture photo/vidéo |

### Backend
| Technologie | Rôle |
|---|---|
| .NET 9 / ASP.NET Core | AuthService, UserService, MessagingService, ApiGateway |
| Entity Framework Core 9 | ORM (SQL Server) |
| SignalR | WebSocket temps réel (messages, événements) |
| FastAPI + Python 3.12 | StoryService |
| Redis | Cache et stockage des stories (TTL 24 h) |
| SQL Server 2022 | Persistance AuthDb, UserDb, MessagingDb |
| Firebase Admin SDK | Envoi de notifications FCM (background) |
| JWT Bearer | Authentification inter-services et mobile |
| Nginx | Reverse proxy, fichiers statiques /media/ |
| Docker Compose | Orchestration |

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Prérequis

- [Docker](https://www.docker.com/) ≥ 24 et Docker Compose V2
- [Node.js](https://nodejs.org/) ≥ 20 et npm
- [Android Studio](https://developer.android.com/studio) (SDK Android 34+)
- Un fichier `firebase-credentials.json` (compte de service Firebase) — voir [Notifications push](#notifications-push-fcm)
- Un appareil ou émulateur Android pour tester les notifications FCM

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Installation

### Backend (Docker Compose)

1. **Cloner le dépôt**

   ```sh
   git clone https://github.com/littleDiatom/4HYBD_Snapshoot.git
   cd 4HYBD_Snapshoot
   ```

2. **Créer le fichier `.env`** à la racine (voir [Variables d'environnement](#variables-denvironnement))

3. **Placer le fichier Firebase** à la racine (voir [Notifications push](#notifications-push-fcm))

4. **Lancer tous les services**

   ```sh
   docker compose up --build
   ```

   L'API est accessible sur **`http://localhost:8080`**.

   > Pour reconstruire un seul service sans vider la base :
   > ```sh
   > docker compose build --no-cache messaging-service && docker compose up
   > ```

5. **(Optionnel) Peupler la base avec des données de test**

   ```sh
   chmod +x seed.sh && ./seed.sh
   ```

---

### Frontend Android

1. **Installer les dépendances**

   ```sh
   cd snapshoot
   npm install
   ```

2. **Builder et synchroniser avec Android**

   ```sh
   npm run build
   npx cap sync android
   ```

3. **Ouvrir dans Android Studio et lancer sur l'appareil**

   ```sh
   npx cap open android
   ```

---

#### Appareil physique

Dans `src/services/api/axiosInstance.ts`, remplacer l'URL de base par l'IP de la machine hôte :

```
http://<IP_machine>:8080
```

---

#### Live-reload sur émulateur

1. Démarrer le serveur Vite en parallèle :

   ```sh
   npm run dev
   ```

2. Décommenter la ligne `url` dans `capacitor.config.ts` :

   ```ts
   // url: "http://10.0.2.2:5173",  ← décommenter
   ```

   > `10.0.2.2` est l'alias de `localhost` vu depuis l'émulateur Android.  
   > **Recommenter** cette ligne avant de builder pour un appareil physique.

3. Synchroniser et lancer :

   ```sh
   npx cap sync android
   npx cap open android
   ```

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Variables d'environnement

Créer un fichier `.env` à la racine du projet :

```env
# SQL Server
PASSWORD=VotreMotDePasse

# Bases de données
AUTH_DB=Server=sqlserver,1433;Database=AuthDb;User Id=sa;Password=${PASSWORD};TrustServerCertificate=True;
USER_DB=Server=sqlserver,1433;Database=UserDb;User Id=sa;Password=${PASSWORD};TrustServerCertificate=True;
MESSAGING_DB=Server=sqlserver,1433;Database=MessagingDb;User Id=sa;Password=${PASSWORD};TrustServerCertificate=True;

# JWT
JWT_KEY=votre-clé-secrète-min-32-caractères
JWT_ISSUER=snapshoot
JWT_AUDIENCE=snapshoot
JWT_EXPIRESECONDS=3600

# URLs services internes (Docker Compose)
AUTH_SERVICE_URL=http://auth-service:8080
USER_SERVICE_URL=http://user-service:8080
MESSAGING_SERVICE_URL=http://messaging-service:8080
STORY_SERVICE_URL=http://story-service:8000

# Stockage fichiers media
STORAGE_PATH=/storage
```

> **Ne jamais commiter `.env`** — il est dans `.gitignore`.

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Notifications push (FCM)

Les notifications background (app en arrière-plan ou fermée) utilisent Firebase Cloud Messaging.

### Setup Firebase

1. Créer un projet sur [console.firebase.google.com](https://console.firebase.google.com)
2. Ajouter une application Android (package `io.ionic.starter`)
3. Télécharger `google-services.json` → le placer dans `snapshoot/android/app/`
4. **Compte de service** : Paramètres → Comptes de service → Générer une clé privée
   → Renommer le fichier `firebase-credentials.json` et le placer **à la racine du projet**

> `firebase-credentials.json` est dans `.gitignore` — ne jamais le commiter.

### Cas couverts

| Événement | Foreground (app ouverte) | Background (app fermée) |
|---|---|---|
| Nouveau message | ✅ SignalR → notification locale | ✅ FCM |
| Demande d'ami | ✅ SignalR → notification locale | ✅ FCM |
| Ajouté à un groupe | ✅ SignalR → notification locale | ✅ FCM |
| Nouvelle story d'un ami | ✅ SignalR → notification locale | ✅ FCM |

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Fonctionnalités

### Authentification
- [x] Inscription / connexion par email + mot de passe
- [x] Authentification JWT (access token)

### Profil utilisateur
- [x] Création et modification du profil (pseudo, avatar, bio, localisation)
- [x] Coordonnées GPS stockées pour les stories à proximité

### Contacts & Amis
- [x] Recherche d'utilisateurs par email
- [x] Envoi / acceptation / refus de demande d'ami
- [x] Badge temps réel sur les demandes en attente

### Messagerie
- [x] Conversations privées (1:1)
- [x] Groupes (création, ajout de membres)
- [x] Envoi de texte, images, vidéos
- [x] Indicateur de messages non lus (badge temps réel)
- [x] Marquage comme lu
- [x] Page dédiée par conversation (URL `/messages/:id`, lien direct partageable)
- [x] Ouverture rapide d'une conversation depuis la liste d'amis (création automatique si inexistante)
- [x] Filtrage des conversations par onglets (Amis / Groupes) avec recherche

### Stories
- [x] Publication de photos/vidéos (TTL 24 h)
- [x] Découverte des stories de ses amis
- [x] Découverte des stories à proximité via GPS
- [x] Compteur de vues

### Notifications push
- [x] Notifications foreground via SignalR + LocalNotifications
- [x] Notifications background via Firebase Cloud Messaging (FCM)
- [x] Navigation automatique au tap (messages → conversation, ami → profil, story → accueil)

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

## Contributeurs

- [@GregAcket](https://github.com/GregAcket)
- [@littleDiatom](https://github.com/littleDiatom)

<p align="right">(<a href="#readme-top">↑ haut</a>)</p>

---

<!-- BADGES -->
[React-badge]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://reactjs.org/
[Node-badge]: https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
[Node-url]: https://nodejs.org/
[Ionic-badge]: https://img.shields.io/badge/-Ionic-3880FF?style=flat&logo=ionic&logoColor=white
[Ionic-url]: https://ionicframework.com/
