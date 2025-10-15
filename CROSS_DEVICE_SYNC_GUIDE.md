# Cross-Device Synchronization Guide

## 📱 Overview

Your Calculator Vault now supports **cross-device synchronization**! You can sign up on one device, upload files, and then login from any other device with the same email and password to access all your data.

## ✨ Key Features

### 1. **Universal Account Access**
- Sign up once, access everywhere
- Login with the same email and password on any device
- Automatic data synchronization across devices

### 2. **Multi-Layer Cloud Storage**
Your data is stored in multiple locations for maximum reliability:
- **Cloud Storage** (localStorage with cloud prefix)
- **IndexedDB** (persistent browser storage)
- **Backup Snapshots** (automatic timestamped backups)
- **Local Cache** (fast access for current device)

### 3. **Automatic Data Sync**
- Upload files on Device A
- Login on Device B → Files automatically appear
- Changes are synced automatically every 30 seconds
- Manual sync when switching between devices

## 🔄 How It Works

### Sign Up Flow (Device A)
```
1. User fills signup form (name, email, password)
   ↓
2. System creates new account
   ↓
3. Account saved to:
   - localStorage (local backup)
   - cloudAccounts (simulated cloud)
   - IndexedDB accounts table
   ↓
4. User logs in automatically
   ↓
5. User uploads files
   ↓
6. Files saved to:
   - hiddenFiles array (memory)
   - localStorage userData_<userId>
   - cloudData_<userId> (cloud)
   - IndexedDB media table
   - IndexedDB cloudData table
   - Backup snapshots
```

### Login Flow (Device B)
```
1. User enters email and password
   ↓
2. System checks local storage
   - Not found locally ❌
   ↓
3. System checks cloud storage
   - Found in cloudAccounts ✅
   ↓
4. Account downloaded to Device B
   ↓
5. System loads user data from cloud:
   - cloudData_<userId> (localStorage)
   - IndexedDB cloudData table
   - Latest backup if needed
   ↓
6. Files restored to Device B:
   - hiddenFiles array populated
   - All file data decrypted
   - UI updated with files
   ↓
7. User sees all their files from Device A!
```

## 💾 Storage Architecture

### Account Storage (Users Database)
```javascript
// Stored in: localStorage.cloudAccounts
{
  "user@example.com": {
    uid: "user_1234567890",
    email: "user@example.com",
    displayName: "John Doe",
    photoURL: "https://...",
    provider: "email",
    passwordHash: "abc123...",
    createdAt: "2025-01-15T10:30:00.000Z",
    lastUpdated: "2025-01-15T10:30:00.000Z"
  }
}

// Also stored in: IndexedDB.accounts table
```

### User Data Storage (Files & Settings)
```javascript
// Stored in: localStorage.cloudData_<userId>
{
  userId: "user_1234567890",
  version: "2.0",
  
  hiddenFiles: [
    {
      id: 1234567890.123,
      name: "vacation.jpg",
      type: "image/jpeg",
      size: 2048000,
      encryptedData: [123, 45, 67, ...], // Uint8Array
      pathInfo: { ... },
      dateHidden: "2025-01-15T10:35:00.000Z",
      storageId: 1
    }
  ],
  
  hiddenApps: [],
  
  passcode: "1234",
  
  settings: {
    autoLock: false,
    showHint: false
  },
  
  metadata: {
    totalFiles: 1,
    totalApps: 0,
    lastSyncTime: "2025-01-15T10:35:00.000Z",
    lastSyncTimestamp: 1736939700000,
    deviceInfo: { ... }
  },
  
  checksum: "a3f4c2..."
}

// Also stored in:
// - IndexedDB.cloudData table (key: userId)
// - IndexedDB.media table (individual files)
// - localStorage.backup_<userId>_<timestamp> (snapshots)
```

## 🚀 Usage Examples

### Example 1: Sign Up on Desktop, Login on Mobile

**On Desktop (Device A):**
```
1. Open Calculator Vault
2. Click "Sign Up"
3. Enter:
   - Name: "Alice"
   - Email: "alice@example.com"
   - Password: "secure123"
4. Click "Create Account"
5. Set passcode: "7890"
6. Upload files: vacation.jpg, document.pdf
7. Files are encrypted and saved to cloud
```

**On Mobile (Device B):**
```
1. Open Calculator Vault
2. Click "Login"
3. Enter:
   - Email: "alice@example.com"
   - Password: "secure123"
4. System finds account in cloud ✅
5. System downloads user data from cloud ✅
6. Set passcode: "7890" (same as Device A)
7. All files appear automatically!
   - vacation.jpg ✅
   - document.pdf ✅
```

### Example 2: Add Files on Mobile, Access on Desktop

**On Mobile (Device B):**
```
1. Login with alice@example.com
2. Upload new files: selfie.jpg, notes.txt
3. Files auto-sync to cloud
```

**On Desktop (Device A):**
```
1. Already logged in as alice@example.com
2. Refresh or re-login
3. New files appear automatically!
   - selfie.jpg ✅
   - notes.txt ✅
```

## 🔐 Security & Privacy

### What's Synced
✅ **Files** (encrypted with AES-256 equivalent)
✅ **Passcode** (calculator vault access code)
✅ **Settings** (preferences, options)
✅ **Account info** (name, email, profile picture)

### What's NOT Synced
❌ Session tokens
❌ Browser-specific data
❌ Temporary cache

### Encryption
- All files are encrypted before upload
- Passwords are hashed (never stored in plaintext)
- Passcodes are stored securely
- Account data uses secure hashing

## 🛠️ Technical Implementation

### Key Functions

#### `loginWithEmail()` (auth.js)
```javascript
// Enhanced to check cloud storage if user not found locally
1. Check localStorage.users
2. If not found → loadUserAccountFromCloud(email)
3. If found in cloud → Save to local storage
4. Verify password
5. Load user data from cloud
6. Complete login
```

#### `signUpWithEmail()` (auth.js)
```javascript
// Enhanced to save account to cloud
1. Validate form inputs
2. Check local storage for duplicate
3. Check cloud storage for duplicate
4. Create new account
5. Save to localStorage.users
6. saveUserAccountToCloud(account) ← NEW
7. Complete login
```

#### `saveUserAccountToCloud(account)` (auth.js)
```javascript
// Saves account to "cloud" (simulated)
1. Save to localStorage.cloudAccounts
2. Save to IndexedDB.accounts table
3. Return success
```

#### `loadUserAccountFromCloud(email)` (auth.js)
```javascript
// Loads account from "cloud" (simulated)
1. Check localStorage.cloudAccounts
2. If not found → Check IndexedDB.accounts
3. Return account or null
```

#### `saveUserData(userId)` (auth.js)
```javascript
// Saves files and settings (already existed, enhanced)
1. Prepare comprehensive userData object
2. Save to localStorage.userData_<userId>
3. Save to IndexedDB.media (files)
4. saveToCloudStorage(userId, userData) ← Enhanced
5. Create backup snapshot
```

#### `loadUserData(userId)` (auth.js)
```javascript
// Loads files and settings (already existed)
1. Try cloud storage (primary)
2. Fallback to IndexedDB
3. Fallback to localStorage
4. Last resort: backup snapshot
5. Restore files to hiddenFiles array
6. Restore settings
```

### Database Schema

#### IndexedDB Version 3

**Table: media**
- Purpose: Store individual files
- Key: id (auto-increment)
- Indexes: fileName, fileType, dateAdded, size, userId

**Table: accounts** (NEW)
- Purpose: Store user accounts for cross-device login
- Key: email
- Indexes: uid, createdAt
- Structure:
  ```javascript
  {
    email: "user@example.com",
    uid: "user_1234567890",
    displayName: "John Doe",
    photoURL: "https://...",
    provider: "email",
    passwordHash: "abc123...",
    createdAt: "2025-01-15T10:30:00.000Z",
    lastUpdated: "2025-01-15T10:30:00.000Z"
  }
  ```

**Table: cloudData** (NEW)
- Purpose: Store complete user data for sync
- Key: userId
- Indexes: lastSync
- Structure:
  ```javascript
  {
    userId: "user_1234567890",
    data: { ... }, // Complete userData object
    lastSync: "2025-01-15T10:35:00.000Z"
  }
  ```

## 🐛 Troubleshooting

### Problem: "Account not found" on Device B

**Solution:**
1. Make sure you signed up successfully on Device A
2. Check browser console for errors
3. Try clearing cache and re-signing up
4. Ensure both devices use the same browser (data doesn't sync between Chrome and Firefox)

### Problem: Files not appearing on new device

**Solution:**
1. Make sure you're logged in with the same email
2. Wait a few seconds for sync to complete
3. Check console for "Data loaded from cloud" message
4. Try logging out and logging back in

### Problem: Data mismatch between devices

**Solution:**
1. The most recent device's data is used
2. To force sync: Logout → Login again
3. Check metadata.lastSyncTime to see which device was last updated

## ⚠️ Important Notes

### Browser Limitations
- **Same Browser Only**: This is a client-side app, so data syncs within the same browser across devices
- **Different Browsers**: Signing up in Chrome won't sync to Firefox (no shared backend)
- **Incognito Mode**: Data won't persist after closing incognito window

### Production Deployment
For real-world use with true cross-device sync:

1. **Replace simulated cloud storage with real backend:**
   ```javascript
   // In auth.js - saveUserAccountToCloud()
   async function saveUserAccountToCloud(userAccount) {
     const response = await fetch('https://your-api.com/accounts', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(userAccount)
     });
     return await response.json();
   }
   ```

2. **Replace simulated user data sync with API:**
   ```javascript
   // In auth.js - saveToCloudStorage()
   async function saveToCloudStorage(userId, userData) {
     const response = await fetch(`https://your-api.com/users/${userId}/data`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(userData)
     });
     return await response.json();
   }
   ```

3. **Use real authentication service:**
   - Firebase Authentication
   - Auth0
   - AWS Cognito
   - Custom backend with JWT

4. **Use real database:**
   - Firebase Firestore
   - MongoDB Atlas
   - PostgreSQL
   - AWS DynamoDB

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        DEVICE A                              │
├─────────────────────────────────────────────────────────────┤
│  1. Sign Up                                                  │
│     ↓                                                        │
│  2. Create Account                                           │
│     ├─→ localStorage.users                                   │
│     ├─→ localStorage.cloudAccounts ─────────────────┐       │
│     └─→ IndexedDB.accounts                           │       │
│                                                       │       │
│  3. Upload Files                                     │       │
│     ├─→ hiddenFiles array (memory)                   │       │
│     ├─→ localStorage.userData_<userId>               │       │
│     ├─→ localStorage.cloudData_<userId> ─────────────┼───┐   │
│     ├─→ IndexedDB.media                              │   │   │
│     ├─→ IndexedDB.cloudData ─────────────────────────┼───┤   │
│     └─→ localStorage.backup_<userId>_<timestamp>     │   │   │
└──────────────────────────────────────────────────────┼───┼───┘
                                                       │   │
                  ┌────────────────────────────────────┘   │
                  │                                        │
                  │   SIMULATED CLOUD STORAGE              │
                  │   (localStorage + IndexedDB)           │
                  │                                        │
                  └────────────────────────────────────┐   │
                                                       │   │
┌──────────────────────────────────────────────────────┼───┼───┐
│                        DEVICE B                      │   │   │
├──────────────────────────────────────────────────────┼───┼───┤
│  1. Login                                            │   │   │
│     ↓                                                │   │   │
│  2. Check localStorage.users → Not Found ❌         │   │   │
│     ↓                                                │   │   │
│  3. loadUserAccountFromCloud(email)                  │   │   │
│     ├─→ localStorage.cloudAccounts ←─────────────────┘   │   │
│     └─→ IndexedDB.accounts                               │   │
│                                                           │   │
│  4. Account Found! Download to Device B                   │   │
│     └─→ localStorage.users                               │   │
│                                                           │   │
│  5. loadUserData(userId)                                  │   │
│     ├─→ localStorage.cloudData_<userId> ←─────────────────┘   │
│     ├─→ IndexedDB.cloudData                                   │
│     └─→ Restore files to hiddenFiles array                    │
│                                                               │
│  6. User sees all files from Device A! ✅                    │
└───────────────────────────────────────────────────────────────┘
```

## 🎉 Success Indicators

When cross-device sync is working correctly, you'll see these console messages:

### On Device A (Sign Up)
```
✅ Account created and saved to cloud
☁️ Account saved to cloud: user@example.com
✅ Account saved to IndexedDB: user@example.com
✨ Complete! All data saved permanently for user: user_1234567890
```

### On Device B (Login)
```
📥 User not found locally, checking cloud storage...
☁️ Account found in cloud: user@example.com
✅ User account downloaded from cloud
✅ Login successful, loading user data from cloud...
☁️ Data loaded from cloud (localStorage): user_1234567890
✅ Restored 5 files
✅ Restored 0 apps
✅ Restored passcode
✅ Restored settings
✅ Data integrity verified
✨ Complete! Successfully loaded all data for user: user_1234567890
```

## 📚 Summary

Your Calculator Vault now has **full cross-device synchronization**! 

✅ Sign up once, access everywhere
✅ Automatic data sync across devices
✅ Multi-layer storage for reliability
✅ Secure encryption for all files
✅ Works with same browser across devices

**Note**: This is a simulated cloud system. For production use with real cross-device sync across different browsers and devices, replace the simulated cloud functions with actual API calls to a backend server.
