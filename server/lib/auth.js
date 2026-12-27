const DEFAULT_TOKEN_SECRET = 'reclaimo-pan-india-ruco-secret-key-2026-prod';
const PBKDF2_ITERATIONS = 100000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function getSecret() {
  return (
    (typeof process !== 'undefined' && process.env?.RECLAIMO_AUTH_SECRET) ||
    DEFAULT_TOKEN_SECRET
  );
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function derivePbkdf2Hex(plainText, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(plainText)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(plainText) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const derivedHex = await derivePbkdf2Hex(plainText, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${derivedHex}`;
}

export async function verifyPassword(plainText, storedHash) {
  const hashStr = String(storedHash || '');
  if (hashStr.startsWith('pbkdf2$')) {
    const parts = hashStr.split('$');
    if (parts.length !== 4) return false;
    const iterations = Number(parts[1]) || PBKDF2_ITERATIONS;
    const saltBytes = hexToBytes(parts[2]);
    const expectedBytes = hexToBytes(parts[3]);
    try {
      const derivedHex = await derivePbkdf2Hex(plainText, saltBytes, iterations);
      return timingSafeEqualBytes(hexToBytes(derivedHex), expectedBytes);
    } catch {
      return false;
    }
  }
  return false;
}

async function getHmacKey(secretText) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secretText),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function createAuthToken(payload, ttlSeconds = 60 * 60 * 24 * 7, customSecret = null) {
  const data = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = toBase64Url(encoder.encode(JSON.stringify(data)));
  const key = await getHmacKey(customSecret || getSecret());
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(encoded));
  return `${encoded}.${toBase64Url(new Uint8Array(sigBuf))}`;
}

export async function verifyAuthToken(token, customSecret = null) {
  if (!token || !String(token).includes('.')) return null;
  const [encoded, sig] = String(token).split('.');
  try {
    const key = await getHmacKey(customSecret || getSecret());
    const sigBytes = fromBase64Url(sig);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(encoded));
    if (!valid) return null;
    const payload = JSON.parse(decoder.decode(fromBase64Url(encoded)));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
