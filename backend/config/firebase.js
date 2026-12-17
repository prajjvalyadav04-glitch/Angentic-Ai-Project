import { cert, initializeApp, getApps } from "firebase-admin/app";
import { readFileSync, existsSync } from "fs";

function clean(v) {
  return (v || "").trim().replace(/^["']|["']$/g, "");
}

function loadServiceAccount() {
  // Option 1: three short variables (easiest on Render)
  const projectId = clean(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = clean(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = clean(process.env.FIREBASE_PRIVATE_KEY);
  if (projectId && clientEmail && privateKey) {
    return { project_id: projectId, client_email: clientEmail, private_key: privateKey };
  }

  // Option 2: whole JSON in one variable
  const raw = clean(process.env.FIREBASE_SERVICE_ACCOUNT);
  if (raw) return JSON.parse(raw);

  // Option 3: base64 of the JSON
  const b64 = clean(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64);
  if (b64) return JSON.parse(Buffer.from(b64, "base64").toString("utf-8"));

  // Option 4: file (Render Secret File or local file)
  const paths = [
    "/etc/secrets/serviceAccountKey.json",
    new URL("../serviceAccountKey.json", import.meta.url).pathname,
  ];
  for (const p of paths) {
    if (existsSync(p)) return JSON.parse(readFileSync(p, "utf-8"));
  }

  console.error(
    "Firebase variables seen by the app:",
    Object.keys(process.env).filter((k) => k.toUpperCase().includes("FIRE"))
  );
  throw new Error(
    "Firebase credentials not found. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY."
  );
}

const serviceAccount = loadServiceAccount();
serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");

export const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert(serviceAccount) });

