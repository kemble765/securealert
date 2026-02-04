import { Notification } from './types';

// Robust ID generator
export const generateId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Safe scramble for previewing text
export const safeScramble = (text: string): string => {
  try {
    // Simple masking since we can't easily rely on btoa for raw unicode without transforms
    return "Encrypted_Content_" + text.substring(0, 3) + "***"; 
  } catch (e) {
    return "EncryptedContent_XxXx";
  }
};

/**
 * NEW: High-efficiency, URL-Safe Encoding
 * 1. Uses TextEncoder to handle Unicode (Chinese) as raw bytes (1 char = 3 bytes) instead of %XX (1 char = 9 bytes)
 * 2. Converts to standard Base64
 * 3. Replaces non-URL-safe chars (+, /, =) with safe ones (-, _, ) to prevent WeChat link breaking
 */
export const encodeNotification = (data: Omit<Notification, 'viewCount'>): string => {
  try {
    const jsonStr = JSON.stringify(data);
    const bytes = new TextEncoder().encode(jsonStr);
    
    // Convert Uint8Array to binary string
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    
    // Base64 encode
    const base64 = btoa(binary);
    
    // Make URL Safe: 
    // + -> -
    // / -> _
    // remove =
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    console.error("Encoding failed", e);
    return "";
  }
};

export const decodeNotification = (hash: string): Notification | null => {
  try {
    // Restore Base64 standard characters
    let base64 = hash.replace(/-/g, '+').replace(/_/g, '/');
    
    // Add padding back if needed
    while (base64.length % 4) {
      base64 += '=';
    }

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    
    const jsonStr = new TextDecoder().decode(bytes);
    const data = JSON.parse(jsonStr);
    
    if (!data.id || !data.content || !data.expiryDate) return null;
    return {
        ...data,
        viewCount: 0
    };
  } catch (e) {
    console.error("Decoding failed", e);
    return null;
  }
};
