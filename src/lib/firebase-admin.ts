import "server-only";

import {
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let firebaseAdminApp: App | null = null;
let adminAuthInstance: Auth | null = null;
let adminFirestoreInstance: Firestore | null = null;

function initializeAdminServices() {
  if (adminAuthInstance && adminFirestoreInstance && firebaseAdminApp) {
    return {
      adminAuth: adminAuthInstance,
      adminFirestore: adminFirestoreInstance,
    };
  }

  if (getApps().length > 0) {
    firebaseAdminApp = getApp();
  } else {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (serviceAccount) {
      firebaseAdminApp = initializeApp({
        credential: cert(JSON.parse(serviceAccount)),
      });
    } else {
      firebaseAdminApp = initializeApp({
        credential: applicationDefault(),
      });
    }
  }

  adminAuthInstance = getAuth(firebaseAdminApp);
  adminFirestoreInstance = getFirestore(firebaseAdminApp);

  return {
    adminAuth: adminAuthInstance,
    adminFirestore: adminFirestoreInstance,
  };
}

export function getAdminAuth() {
  return initializeAdminServices().adminAuth;
}

export function getAdminFirestore() {
  return initializeAdminServices().adminFirestore;
}
