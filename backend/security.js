import crypto from "node:crypto";

function requiredSecret(name, fallback) {
  const value = process.env[name] || fallback;
  if (process.env.NODE_ENV === "production" && (!process.env[name] || value === fallback)) {
    throw new Error(`${name} must be configured in production.`);
  }
  return value;
}

const DATA_KEY = crypto.createHash("sha256")
  .update(requiredSecret("DATA_ENCRYPTION_KEY", "development-only-change-me"))
  .digest();

const TOKEN_SECRET = requiredSecret("AUTH_TOKEN_SECRET", "development-only-auth-token-secret");

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, hash] = String(storedHash || "").split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function createAccessToken(user) {
  const payload = encode({ sub: String(user.id), shopId: String(user.shop_id), role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12 });
  const signature = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyAccessToken(token) {
  const [payload, signature] = String(token || "").split(".");
  if (!payload || !signature) return null;
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  if (expected.length !== signature.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded.exp > Math.floor(Date.now() / 1000) ? decoded : null;
  } catch { return null; }
}

export function encrypt(value) {
  if (!value) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", DATA_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}

export function decrypt(value) {
  if (!value) return null;
  const buffer = Buffer.from(value);
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const ciphertext = buffer.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", DATA_KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
