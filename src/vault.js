// The GitHub token, encrypted with username + password and stored as a public file (vault.txt), so any device
// can sign in. Anyone can download it and guess offline: the password must be long.
const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(user, password, salt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${user.trim().toLowerCase()}\n${password}`), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600_000 }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function seal(token, user, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(user, password, salt), new TextEncoder().encode(token));
  return [salt, iv, new Uint8Array(data)].map(b64).join(".");
}

export async function unseal(sealed, user, password) {
  try {
    const [salt, iv, data] = sealed.trim().split(".").map(un64);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await key(user, password, salt), data));
  } catch {
    throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  }
}
