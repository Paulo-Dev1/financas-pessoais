import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

const PASSWORD_KEY_LENGTH = 64;
const PASSWORD_HASH_VERSION = 'scrypt-v1';
const SESSION_TOKEN_BYTES = 32;

export const SESSION_COOKIE_NAME = 'session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, PASSWORD_KEY_LENGTH, {
      N: 16_384,
      r: 8,
      p: 1,
      maxmem: 32 * 1024 * 1024,
    }, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey as Buffer);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await deriveKey(password, salt);

  // Guardamos algoritmo, parâmetros, salt e chave para permitir verificação futura.
  return [PASSWORD_HASH_VERSION, salt.toString('hex'), derivedKey.toString('hex')].join('$');
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [version, saltHex, keyHex] = storedHash.split('$');
  if (version !== PASSWORD_HASH_VERSION || !saltHex || !keyHex) return false;

  try {
    const expectedKey = Buffer.from(keyHex, 'hex');
    const actualKey = await deriveKey(password, Buffer.from(saltHex, 'hex'));

    return expectedKey.length === actualKey.length && timingSafeEqual(expectedKey, actualKey);
  } catch {
    return false;
  }
}

export function createSessionToken(): string {
  return randomBytes(SESSION_TOKEN_BYTES).toString('hex');
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
