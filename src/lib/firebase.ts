import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

let dbInstance: any = null;

export async function getFirebaseDb() {
  if (dbInstance) return dbInstance;

  try {
    const res = await fetch("/api/firebase-config");
    if (!res.ok) {
      throw new Error(`Failed to fetch Firebase config: ${res.statusText}`);
    }
    const config = await res.json();

    if (getApps().length === 0) {
      const app = initializeApp(config);
      dbInstance = getFirestore(app, config.firestoreDatabaseId);
      console.log(`🔥 Client-side Firebase initialized successfully with configuration:`, config);
    } else {
      dbInstance = getFirestore(getApp(), config.firestoreDatabaseId);
    }
    return dbInstance;
  } catch (err) {
    console.error("⚠️ Error fetching dynamic Firebase configuration. Using fallback initialization:", err);
    
    // Ultimate fallback using typical local or default project ID
    if (getApps().length === 0) {
      const app = initializeApp({ projectId: "react-example" });
      dbInstance = getFirestore(app);
    } else {
      dbInstance = getFirestore(getApp());
    }
    return dbInstance;
  }
}
