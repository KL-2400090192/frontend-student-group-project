
  # Student Project Management Dashboard

  This is a code bundle for Student Project Management Dashboard. The original project is available at https://www.figma.com/design/HTXNt1dcx5wavyHjKD6GEA/Student-Project-Management-Dashboard.

## Firebase Setup

This project uses Firebase for authentication and Firestore for user data.

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or select an existing one
3. Enable Authentication and Firestore Database

### 2. Configure Authentication

1. In Firebase Console, go to Authentication > Sign-in method
2. Enable Email/Password provider

### 3. Configure Firestore Database

1. In Firebase Console, go to Firestore Database
2. Create a database in test mode (you can change rules later)
3. Create a collection called `users` with documents for each user containing:
   - `name`: string
   - `role`: "student" or "teacher"
   - `linkedStudents`: array (for teachers)

### 4. Get Firebase Config

1. In Firebase Console, go to Project settings (gear icon)
2. Scroll to "Your apps" section
3. Click "Add app" > Web app
4. Copy the config object

### 5. Configure Environment Variables

1. Copy `.env` file and update the values with your Firebase config:
   ```
   VITE_FIREBASE_API_KEY=AIzaSyDVHIS1aDT-v15OFo2y4k_6wqgN7f8FsfU
   VITE_FIREBASE_AUTH_DOMAIN=fullstackproject-c8960.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=fullstackproject-c8960
   VITE_FIREBASE_STORAGE_BUCKET=fullstackproject-c8960.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=319357033798
   VITE_FIREBASE_APP_ID=1:319357033798:web:6508e46c17668861c79947
   VITE_FIREBASE_MEASUREMENT_ID=G-KDHWPWVDDM
   ```

### 6. Connect the backend to Firebase

1. Download the Firebase Admin SDK service account key from Firebase Console > Project settings > Service accounts.
2. Save it to `backend/src/main/resources/serviceAccountKey.json`.
3. The backend already uses `FirebaseConfig.java` to load the service account from the classpath.

### 7. Firebase hosting setup

The project includes `firebase.json` and `.firebaserc` configured to deploy `dist` as a single-page app.

1. Run:
   ```powershell
   firebase login
   firebase init hosting
   ```
2. Choose the existing project `fullstackproject-c8960`.
3. Set the public directory to `dist`.
4. Choose `Yes` for single-page app rewrites.

### 8. Deploy the frontend

Run:
```powershell
npm run build
firebase deploy
```

### 6. Backend Firebase Setup

For the Java backend:

1. Download the Firebase Admin SDK service account key from Firebase Console > Project settings > Service accounts
2. Place the JSON file in `backend/src/main/resources/` (e.g., `serviceAccountKey.json`)
3. Update `FirebaseConfig.java` with the correct path to the service account key

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

For the backend:
```
cd backend
mvn spring-boot:run
```
  