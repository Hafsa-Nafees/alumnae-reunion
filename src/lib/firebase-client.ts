import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

const missingConfigValues = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingConfigValues.length > 0) {
  console.warn(
    `Firebase client configuration is incomplete: ${missingConfigValues.join(", ")}`,
  );
}

const firebaseApp =
  getApps().length > 0
    ? getApp()
    : initializeApp(
        missingConfigValues.length > 0
          ? {
              apiKey: "demo-key",
              authDomain: "demo.firebaseapp.com",
              projectId: "demo-project",
              appId: "demo-app-id",
            }
          : firebaseConfig,
      );

export const firebaseAuth = getAuth(firebaseApp);
