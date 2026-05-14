# Connexion au simulateur (android studio)

## 1. Ajouter la plateforme Android 

```
npm install @capacitor/android
npx cap add android
```

## 2. Builder l'app web
```
npm run build
```
## 3. Copier le build vers le projet natif Android
```
  npx cap sync android
```

## 4. Lancer sur l'émulateur (qui doit être déjà démarré)

```
npx cap run android
```

## 5. Lancer le serveur Vite
```
npm run dev
```

Puis éditer le `capacitor.config.ts` pour ajouter :
```ts
server: {
    url: 'http://10.0.2.2:5173', // 10.0.2.2 = localhost de l'émulateur Android
    cleartext: true,
} 
```