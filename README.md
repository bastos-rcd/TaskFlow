# TaskFlow

Application mobile de gestion de tâches multi-utilisateur, construite de TP en TP dans le cadre du module « Application Mobile & Connectée » (MBA2 DEV).

L'application React Native communique avec une API Express sécurisée, qui s'appuie sur une base MySQL lancée avec Docker.

```
 Téléphone (Expo Go)        API Express           MySQL (Docker)
 ┌────────────────┐  HTTP  ┌────────────┐  SQL  ┌──────────────┐
 │  app/          │ ─────► │  api/      │ ────► │  db/         │
 │  React Native  │ ◄───── │  Node.js   │ ◄──── │  taskflow    │
 └────────────────┘  + WS  └────────────┘       └──────────────┘
```

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Technologies](#technologies)
3. [Architecture](#architecture)
4. [Installation](#installation)
5. [Base de données](#base-de-données)
6. [API](#api)
7. [Application mobile](#application-mobile)
8. [Comptes de démonstration](#comptes-de-démonstration)
9. [Limites](#limites)
10. [Historique du projet](#historique-du-projet)

## Fonctionnalités

- Inscription, connexion et déconnexion : mots de passe hachés avec bcrypt, session par token JWT stocké avec SecureStore.
- Gestion des tâches : création, consultation, bascule terminée / à faire, suppression avec confirmation.
- Chaque utilisateur ne voit que ses propres tâches.
- Lieu (GPS et adresse) et distance affichée dans le détail d'une tâche.
- Photo prise ou choisie, compressée puis envoyée à l'API.
- Rappel par notification locale 1 heure avant l'échéance, annulé si la tâche est terminée ou supprimée.
- Secouer le téléphone rafraîchit la liste.
- Synchronisation en temps réel entre les appareils d'un même utilisateur (WebSocket, reconnexion progressive).

## Technologies

| Couche          | Technologies                                               |
| --------------- | ---------------------------------------------------------- |
| Application     | React Native, Expo, TypeScript, React Navigation, axios    |
| API             | Node.js, Express, mysql2, bcrypt, jsonwebtoken, multer, ws |
| Base de données | MySQL 8.4 dans Docker                                      |

## Architecture

```
task-flow/
├── app/                      # application mobile
│   └── src/
│       ├── app/              # point d'entrée expo-router
│       ├── App.tsx           # providers, ErrorBoundary, NavigationContainer
│       ├── navigation/       # AuthNavigator, AppNavigator (onglets + pile), RootNavigator
│       ├── screens/          # Login, Register, Home, Add, Detail, Profil
│       ├── components/       # TaskCard, DateTimeField, ErrorBoundary
│       ├── context/          # AuthContext (session)
│       ├── hooks/            # useShake, useRealtime, useNotificationOpening
│       ├── services/         # api (axios), authStorage (SecureStore), notifications, permissions, images
│       └── utils/            # distance (Haversine), gestion des erreurs
├── api/                      # API REST et WebSocket
│   ├── server.js             # serveur HTTP, middlewares, routes
│   ├── db.js                 # pool de connexions MySQL
│   ├── realtime.js           # WebSocket : connexions authentifiées et diffusion
│   ├── routes/               # auth.js (inscription, connexion), tasks.js (tâches, photos)
│   ├── middlewares/auth.js   # vérification du token JWT
│   ├── utils/validation.js
│   └── uploads/              # photos envoyées (non versionné)
└── db/                       # base de données
    ├── docker-compose.yml
    ├── schemas.sql           # création des tables
    ├── datas.sql             # données de démonstration
    └── requests.sql          # requêtes du TP3
```

## Installation

Prérequis :

- Node.js (version LTS) ;
- Docker Desktop, lancé ;
- l'application Expo Go sur un téléphone, connecté au même réseau que l'ordinateur.

Il faut démarrer les trois parties dans cet ordre.

### 1. Base de données (dossier `db/`)

```bash
docker compose up -d
```

### 2. API (dossier `api/`)

```bash
npm install
cp .env.example .env
npm run dev
```

Dans `.env`, renseigner `JWT_SECRET` avec une valeur longue et aléatoire. Pour en générer une :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable                                                  | Rôle                            |
| --------------------------------------------------------- | ------------------------------- |
| `PORT`                                                    | Port de l'API (3000 par défaut) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Connexion à MySQL               |
| `JWT_SECRET`                                              | Secret de signature des tokens  |

### 3. Application (dossier `app/`)

```bash
npm install
cp .env.example .env
npx expo start
```

Dans `.env` : `EXPO_PUBLIC_API_URL=http://<IP_DE_L_ORDINATEUR>:3000/api`. Utiliser l'adresse IP locale de l'ordinateur (commande `ipconfig`) et non `localhost`, car sur le téléphone `localhost` désigne le téléphone lui-même. Scanner ensuite le QR code avec Expo Go. Après chaque changement du `.env`, relancer avec `npx expo start -c`.

Si le téléphone n'atteint pas l'API, vérifier que les deux appareils sont sur le même Wi-Fi (certains réseaux d'entreprise isolent les appareils), et que le pare-feu autorise le port 3000.

## Base de données

Base MySQL `taskflow`, lancée avec Docker : aucun serveur ni client MySQL à installer sur le poste.

### Schéma

```
users      (id PK, name, email UNIQUE, password [hash bcrypt], created_at)
categories (id PK, name UNIQUE, color)
tasks      (id PK, title, description, finished, due_date,
            latitude, longitude, address, photo_url, created_at,
            user_id     FK → users.id,
            category_id FK → categories.id)

users 1 ──── N tasks N ──── 1 categories
```

- Un utilisateur possède plusieurs tâches ; une catégorie regroupe plusieurs tâches.
- `due_date`, `latitude`, `longitude`, `address` et `photo_url` sont facultatifs.
- Les identifiants MySQL (`root` / `root`) ne servent qu'en local.

### Démarrage et initialisation

Au **premier** démarrage (volume vide), `schemas.sql` puis `datas.sql` sont exécutés automatiquement : les tables et les données de démonstration sont créées. Aux démarrages suivants, ils ne sont plus rejoués et les données restent dans le volume Docker `db_data`.

Depuis le dossier `db/` :

```bash
docker compose up -d      # démarrer
docker compose ps         # vérifier l'état
docker compose down       # arrêter (les données sont conservées)
```

### Utiliser la base

Client MySQL interactif dans le conteneur (taper `exit` pour quitter) :

```bash
docker compose exec db mysql -uroot -proot taskflow
```

Requête isolée :

```bash
docker compose exec db mysql -uroot -proot --default-character-set=utf8mb4 taskflow -e "SELECT id, email FROM users;"
```

### Lancer les requêtes du TP3

Le dossier `db/` est monté dans le conteneur sous `/sql`. Les résultats s'affichent en tableaux :

```bash
docker compose exec db mysql -uroot -proot --default-character-set=utf8mb4 --table taskflow -e "source /sql/requests.sql"
```

Alternative qui n'utilise pas le montage, en envoyant le fichier directement au client :

- Git Bash ou cmd :
  ```bash
  docker compose exec -T db mysql -uroot -proot --default-character-set=utf8mb4 --table taskflow < requests.sql
  ```
- PowerShell :
  ```powershell
  Get-Content requests.sql -Raw -Encoding UTF8 | docker compose exec -T db mysql -uroot -proot --default-character-set=utf8mb4 --table taskflow
  ```

> `requests.sql` modifie les données (`UPDATE`, `DELETE`, `ALTER TABLE`). Le relancer une deuxième fois donne une erreur (la colonne `priority` existe déjà) : repartir de zéro d'abord.

### Repartir de zéro

Supprime le volume, donc toutes les données, puis recrée la base avec `schemas.sql` et `datas.sql` :

```bash
docker compose down -v
docker compose up -d
```

À faire aussi après toute modification de `schemas.sql` ou `datas.sql`, car ces fichiers ne sont lus qu'au premier démarrage.

## API

API REST Node.js / Express avec un WebSocket pour le temps réel.

| Méthode | Route                  | Description                                     |
| ------- | ---------------------- | ----------------------------------------------- |
| POST    | `/api/register`        | Inscription (mot de passe haché avec bcrypt)    |
| POST    | `/api/login`           | Connexion, renvoie un token JWT valable 7 jours |
| GET     | `/api/tasks`           | Tâches de l'utilisateur connecté                |
| GET     | `/api/tasks/:id`       | Détail d'une tâche                              |
| POST    | `/api/tasks`           | Création (titre, catégorie, échéance, lieu)     |
| PUT     | `/api/tasks/:id`       | Modification (titre, description, terminée)     |
| POST    | `/api/tasks/:id/photo` | Envoi d'une photo (5 Mo maximum, images)        |
| DELETE  | `/api/tasks/:id`       | Suppression                                     |

- Les routes `/api/tasks` exigent l'en-tête `Authorization: Bearer <token>` (réponse 401 sinon).
- Chaque utilisateur ne voit et ne modifie que ses propres tâches : celle d'un autre utilisateur est traitée comme introuvable (404).
- Toutes les requêtes SQL sont préparées.
- Le WebSocket (`ws://<hôte>:3000?token=<token>`) diffuse `task_created`, `task_updated` et `task_deleted` aux seuls appareils du propriétaire de la tâche.

Exemple de test avec curl (sous PowerShell, utiliser `curl.exe`) :

```bash
curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d "{\"email\":\"bastien@gmail.com\",\"password\":\"Demo1234!\"}"
curl -i http://localhost:3000/api/tasks                                   # 401 sans token
curl -i http://localhost:3000/api/tasks -H "Authorization: Bearer <token>"   # 200
```

## Application mobile

Application React Native (Expo, TypeScript).

- **Navigation :** selon la session, `RootNavigator` affiche soit `AuthNavigator` (connexion, inscription), soit `AppNavigator` (onglets « Tâches » et « Profil », avec une pile Accueil, Ajouter, Détail).
- **Session :** le token est stocké avec SecureStore et ajouté automatiquement à chaque requête par un intercepteur axios. Une réponse 401 (token expiré) déconnecte l'utilisateur.
- **États :** chaque écran gère les états de chargement, d'erreur et de succès. Un `ErrorBoundary` évite l'écran blanc en cas d'erreur d'affichage.
- **Fonctions mobiles :** lieu (expo-location), photo (expo-image-picker et expo-image-manipulator), rappels (expo-notifications), secousse (expo-sensors).

## Comptes de démonstration

| Utilisateur    | Email               | Mot de passe |
| -------------- | ------------------- | ------------ |
| Bastien RECORD | `bastien@gmail.com` | `Demo1234!`  |
| Elora THIEBLIN | `elora@gmail.com`   | `Demo1234!`  |

Les mots de passe sont stockés hachés (bcrypt) en base.

## Limites

- Les fonctions mobiles (caméra, capteurs, notifications) demandent un téléphone : elles ne sont pas disponibles sur le web.
- L'API et le WebSocket passent en clair (`http://`, `ws://`) : en production, il faudrait HTTPS et `wss://`.
- Pas de limitation du nombre de tentatives de connexion, ni de renouvellement du token.
- Les photos sont servies publiquement (noms aléatoires) et stockées sur le disque du serveur ; leur type est vérifié d'après l'en-tête envoyé par le client.
- Le rappel n'est programmé que sur l'appareil qui crée la tâche.
- Les tâches ne sont pas disponibles hors connexion, et les catégories sont partagées entre tous les utilisateurs.

## Historique du projet

Chaque travail pratique correspond à un tag Git, de `tp1-fin` à `tp6-fin`.

| TP  | Contenu                                                        |
| --- | -------------------------------------------------------------- |
| TP1 | Mise en place du projet Expo et écran d'accueil statique       |
| TP2 | Tâches interactives, `FlatList`, navigation en pile et onglets |
| TP3 | Base de données MySQL et requêtes SQL                          |
| TP4 | API Express et connexion de l'application                      |
| TP5 | Lieu, photo, notifications, capteur et temps réel              |
| TP6 | Authentification sécurisée et finalisation                     |
