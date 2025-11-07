// lib/decrypt.ts
import crypto from 'crypto';

const ENCRYPTION_KEY_HEX = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;

if (!ENCRYPTION_KEY_HEX) {
  throw new Error('Missing environment variable: NEXT_PUBLIC_ENCRYPTION_KEY');
}

// Convert the hex string into a Buffer
export const ENCRYPTION_KEY = Buffer.from(ENCRYPTION_KEY_HEX, 'hex');

/**
 * Decrypts an AES-256-CBC encrypted string in the format "<iv>:<encryptedText>"
 * @param encryptedText The encrypted string to decrypt
 * @returns The decrypted plain text string
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText.includes(':')) {
    if (encryptedText) {
      console.warn('Invalid encrypted text format (missing ":"):', encryptedText);
    }
    return '';
  }

  try {
    const [ivHex, encrypted] = encryptedText.split(':');

    if (!ivHex || !encrypted) {
      console.warn('Invalid encrypted text format (missing IV or encrypted text).');
      return '';
    }

    const iv = Buffer.from(ivHex, 'hex');
    if (iv.length !== 16) {
      console.warn('Invalid IV length:', iv.length);
      return '';
    }

    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    console.error('Failed to decrypt password:', error);
    return '';
  }
}
