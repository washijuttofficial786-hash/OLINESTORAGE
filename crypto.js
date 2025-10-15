// Encryption and Decryption Functions
// Using simple XOR encryption for demonstration
// In production, use proper encryption libraries like Web Crypto API

const ENCRYPTION_KEY = 'SecureVault2024';

/**
 * encryptFile() - Encrypts file data
 * @param {Uint8Array} data - File data to encrypt
 * @returns {Uint8Array} - Encrypted data
 */
function encryptFile(data) {
    const key = stringToBytes(ENCRYPTION_KEY);
    const encrypted = new Uint8Array(data.length);
    
    for (let i = 0; i < data.length; i++) {
        encrypted[i] = data[i] ^ key[i % key.length];
    }
    
    return encrypted;
}

/**
 * decryptFile() - Decrypts file data
 * @param {Uint8Array} encryptedData - Encrypted file data
 * @returns {Uint8Array} - Decrypted data
 */
function decryptFile(encryptedData) {
    // XOR encryption is symmetric, so decryption is the same as encryption
    return encryptFile(encryptedData);
}

/**
 * Convert string to byte array
 */
function stringToBytes(str) {
    const bytes = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
        bytes[i] = str.charCodeAt(i);
    }
    return bytes;
}

/**
 * Convert byte array to string
 */
function bytesToString(bytes) {
    let str = '';
    for (let i = 0; i < bytes.length; i++) {
        str += String.fromCharCode(bytes[i]);
    }
    return str;
}

/**
 * Advanced encryption using Web Crypto API (for production use)
 * This is a more secure alternative to XOR encryption
 */
async function encryptFileAdvanced(data) {
    try {
        const encoder = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            encoder.encode(ENCRYPTION_KEY),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
        
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const key = await window.crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
        
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encryptedData = await window.crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            data
        );
        
        // Combine salt, iv, and encrypted data
        const combined = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
        combined.set(salt, 0);
        combined.set(iv, salt.length);
        combined.set(new Uint8Array(encryptedData), salt.length + iv.length);
        
        return combined;
    } catch (error) {
        console.error('Advanced encryption failed:', error);
        // Fallback to simple encryption
        return encryptFile(data);
    }
}

/**
 * Advanced decryption using Web Crypto API (for production use)
 */
async function decryptFileAdvanced(encryptedData) {
    try {
        const encoder = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            encoder.encode(ENCRYPTION_KEY),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );
        
        // Extract salt, iv, and encrypted data
        const salt = encryptedData.slice(0, 16);
        const iv = encryptedData.slice(16, 28);
        const data = encryptedData.slice(28);
        
        const key = await window.crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
        
        const decryptedData = await window.crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            data
        );
        
        return new Uint8Array(decryptedData);
    } catch (error) {
        console.error('Advanced decryption failed:', error);
        // Fallback to simple decryption
        return decryptFile(encryptedData);
    }
}

/**
 * Hash function for password/passcode verification
 */
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

/**
 * Generate random encryption key
 */
function generateRandomKey(length = 32) {
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
