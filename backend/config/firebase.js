import { cert, initializeApp, getApps } from "firebase-admin/app";
import { readFileSync, existsSync } from "fs";

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw && raw.trim()) return JSON.parse(raw);

  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (b64 && b64.trim()) {
    return JSON.parse(Buffer.from(b64.trim(), "base64").toString("utf-8"));
  }

  const paths = [
    "/etc/secrets/serviceAccountKey.json",
    new URL("../serviceAccountKey.json", import.meta.url).pathname,
  ];
  for (const p of paths) {
    if (existsSync(p)) return JSON.parse(readFileSync(p, "utf-8"));
  }

  console.error("ALL ENV VAR NAMES:", Object.keys(process.env).sort());
  throw new Error("Firebase credentials not found");
}

const serviceAccount = loadServiceAccount();
if (serviceAccount.private_key) {
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
}

export const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert(serviceAccount) });
