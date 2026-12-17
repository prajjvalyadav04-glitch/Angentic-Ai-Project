import { cert, initializeApp, getApps } from "firebase-admin/app";
import { readFileSync, existsSync } from "fs";

let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
 
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else if (existsSync(new URL("../serviceAccountKey.json", import.meta.url))) {

  serviceAccount = JSON.parse(
    readFileSync(new URL("../serviceAccountKey.json", import.meta.url), "utf-8")
  );
} else {
  throw new Error("Firebase credentials missing: set FIREBASE_SERVICE_ACCOUNT");
}

export const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert(serviceAccount) });
