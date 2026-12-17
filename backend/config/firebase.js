import { cert, initializeApp, getApps } from "firebase-admin/app";
import { readFileSync, existsSync } from "fs";

function loadServiceAccount() {
  // A) Env variable with raw JSON
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw && raw.trim()) {
    return JSON.parse(raw);
  }

  // B) Env variable with base64 of the JSON
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (b64 && b64.trim()) {
    return JSON.parse(Buffer.from(b64.trim(), "base64").toString("utf-8"));
  }

  // C) Render Secret File, or the local file
  const paths = [
    "/etc/secrets/serviceAccountKey.json",
    new URL("../serviceAccountKey.json", import.meta.url).pathname,
  ];
  for (const p of paths) {
    if (existsSync(p)) return JSON.parse(readFileSync(p, "utf-8"));
  }

  // Debug: names only, never values
  console.error("ALL ENV VAR NAMES:", Object.keys(process.env).sort());
  console.error(
    "Secret file exists:",
    existsSync("/etc/secrets/serviceAccountKey.json")
  );
  throw new Error("Firebase credentials not found");
}

const serviceAccount = loadServiceAccount();

if (serviceAccount.private_key) {
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
}

export const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert(serviceAccount) });
