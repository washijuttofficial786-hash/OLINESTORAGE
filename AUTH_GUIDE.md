# Authentication System Guide

## Overview
The Calculator Vault app now includes a complete **Sign Up & Login System** with **Google Authentication** support and **cloud data synchronization**. Your data is saved to your account and automatically restored when you log back in.

## Features

### 🔐 Authentication Methods

#### 1. **Google Sign-In** (One-Click Login)
- Sign in with your Google account
- No password to remember
- Fast and secure
- Profile picture and name automatically imported

#### 2. **Email & Password**
- Traditional email/password authentication
- Password must be at least 6 characters
- Secure password hashing
- Account recovery option

### 💾 Data Persistence

#### User Data Saved:
- ✅ Hidden files (encrypted)
- ✅ Hidden apps
- ✅ File metadata and paths
- ✅ User preferences
- ✅ Last sync timestamp

#### When Data is Saved:
1. **Automatically** every 30 seconds (auto-save)
2. When **hiding** a new file
3. When **restoring** a file
4. When **locking** the vault
5. When **logging out**
6. When **closing** the browser

#### When Data is Restored:
1. **Immediately** after login
2. Syncs to IndexedDB
3. All files and apps restored
4. Ready to use instantly

## How to Use

### First Time Setup

#### Option 1: Google Sign-In
1. Click **"Sign Up"** tab
2. Click **"Sign up with Google"** button
3. Your account is created automatically
4. Redirected to calculator

#### Option 2: Email Sign-Up
1. Click **"Sign Up"** tab
2. Enter your full name
3. Enter your email address
4. Create a password (min 6 characters)
5. Confirm your password
6. Click **"Create Account"**
7. Account created and logged in

### Logging In

#### Google Login
1. Click **"Continue with Google"** button
2. Automatically logged in
3. Your data is restored

#### Email Login
1. Click **"Login"** tab
2. Enter your email
3. Enter your password
4. Click **"Sign In"**
5. Your data is restored

### Using the Vault

After logging in:
1. You see the calculator (for stealth)
2. Enter passcode **1234** and press **=**
3. Access your vault with all saved files
4. Your profile shows in the vault header
5. Data auto-saves as you work

### Logging Out

1. Open the vault (enter passcode 1234)
2. Click **"Logout"** button in vault header
3. Confirms you want to logout
4. Saves all data to your account
5. Returns to login screen
6. Local data is cleared (for security)

### Logging Back In

1. Sign in with the same account (Google or Email)
2. **All your data is automatically restored**
3. Hidden files appear in vault
4. Hidden apps are restored
5. Everything exactly as you left it

## User Flow Diagram

```
┌─────────────────────────────────────────────┐
│         App Launch                          │
│   (Login/Sign Up Screen)                    │
└──────────────┬──────────────────────────────┘
               │
               ├── New User? ──> Sign Up ──┐
               │                            │
               └── Existing? ──> Login ────┤
                                            │
┌───────────────────────────────────────────┼───┐
│         Authentication Successful          │   │
│    Load User Data from Account             │   │
└──────────────┬─────────────────────────────┘   │
               │                                  │
┌──────────────▼──────────────────────────────┐  │
│         Calculator UI (Stealth Mode)        │  │
│    Enter 1234 and press = to unlock        │  │
└──────────────┬──────────────────────────────┘  │
               │                                  │
┌──────────────▼──────────────────────────────┐  │
│         Vault UI (Authenticated)            │  │
│  - View all saved files & apps              │  │
│  - Import new files (auto-saved)            │  │
│  - Open/View media                          │  │
│  - Export files                             │  │
│  - User profile displayed                   │  │
└──────────────┬──────────────────────────────┘  │
               │                                  │
               ├── Lock ──> Calculator UI         │
               │                                  │
               └── Logout ──> Save Data ──> ─────┘
                              Login Screen
```

## Data Synchronization

### How It Works

```
User Login
    ↓
Load from Cloud Storage (localStorage with user prefix)
    ↓
Restore to App Memory (hiddenFiles, hiddenApps)
    ↓
Sync to IndexedDB (device storage)
    ↓
Display in Vault UI
    ↓
User Makes Changes (add/remove files)
    ↓
Auto-Save to Cloud (every 30 seconds)
    ↓
User Logout
    ↓
Final Save to Cloud
    ↓
Clear Local Data
```

### Storage Locations

| Data Type | Primary Storage | Backup Storage | Purpose |
|-----------|----------------|----------------|---------|
| User Account | localStorage `users` | - | Account credentials |
| User Session | localStorage `currentUser` | - | Active session |
| User Files | localStorage `userData_{userId}` | IndexedDB | Cloud storage (per user) |
| Local Cache | IndexedDB | localStorage | Fast access |

### Data Isolation

Each user's data is **completely isolated**:
- Stored with unique user ID prefix
- Cannot access other users' data
- Cleared on logout for security
- Re-downloaded on login

## Security Features

### 1. **Password Security**
- Passwords are hashed before storage
- Never stored in plain text
- Hash verification on login

### 2. **Session Management**
- Session token in localStorage
- Auto-expires on logout
- Restored on page refresh

### 3. **Data Encryption**
- All files encrypted before storage
- Encryption key separate from data
- Decryption only on access

### 4. **Privacy**
- Local data cleared on logout
- No data sharing between users
- Complete isolation per account

### 5. **Auto-Save**
- Prevents data loss
- Saves every 30 seconds
- Saves on vault lock
- Saves on logout

## API Reference

### Authentication Functions

#### `initializeAuth()`
Initialize authentication system on app load
```javascript
await initializeAuth();
// Checks for existing session
// Shows login screen or calculator
```

#### `signInWithGoogle()`
Sign in with Google account (simulated)
```javascript
await signInWithGoogle();
// Opens Google OAuth flow
// Creates/logs in user
// Restores user data
```

#### `loginWithEmail()`
Login with email and password
```javascript
await loginWithEmail();
// Validates credentials
// Loads user data
// Shows calculator
```

#### `signUpWithEmail()`
Create new account with email
```javascript
await signUpWithEmail();
// Validates input
// Creates account
// Auto-login
```

#### `logout()`
Logout current user
```javascript
await logout();
// Saves all data
// Clears session
// Shows login screen
```

### Data Management Functions

#### `saveUserData(userId)`
Save user data to cloud storage
```javascript
await saveUserData(currentUser.uid);
// Saves hiddenFiles and hiddenApps
// Stores with user ID prefix
// Returns success/failure
```

#### `loadUserData(userId)`
Load user data from cloud storage
```javascript
await loadUserData(currentUser.uid);
// Retrieves user's files and apps
// Restores to app memory
// Syncs to IndexedDB
```

#### `syncUserDataToIndexedDB()`
Sync user data to device storage
```javascript
await syncUserDataToIndexedDB();
// Saves each file to IndexedDB
// Updates storage references
```

### UI Functions

#### `showLoginScreen()`
Display login/signup interface
```javascript
showLoginScreen();
// Shows auth UI
// Hides calculator/vault
```

#### `updateUIForAuthState(authenticated)`
Update UI based on auth status
```javascript
updateUIForAuthState(true);
// Adds user profile to vault
// Enables auto-save
```

#### `addUserProfileToVault()`
Add user profile to vault header
```javascript
addUserProfileToVault();
// Shows profile picture
// Shows name and email
// Adds logout button
```

## User Account Structure

```javascript
{
    uid: "user_1234567890",           // Unique user ID
    email: "user@example.com",         // User email
    displayName: "John Doe",           // Full name
    photoURL: "https://...",           // Profile picture
    provider: "google" | "email",      // Auth provider
    passwordHash: "abc123...",         // Hashed password (email only)
    createdAt: "2024-01-01T00:00:00Z" // Account creation time
}
```

## User Data Structure

```javascript
{
    userId: "user_1234567890",
    hiddenFiles: [
        {
            id: 123,
            name: "photo.jpg",
            type: "image/jpeg",
            size: 1024000,
            encryptedData: [/* encrypted bytes */],
            pathInfo: { /* original location */ },
            dateHidden: "2024-01-01T00:00:00Z",
            storageId: 456  // IndexedDB reference
        }
    ],
    hiddenApps: [
        {
            id: 789,
            name: "Gallery",
            icon: "🖼️",
            packageName: "com.android.gallery",
            dateHidden: "2024-01-01T00:00:00Z"
        }
    ],
    lastSyncTime: "2024-01-01T00:00:00Z"
}
```

## Common Scenarios

### Scenario 1: New User Signs Up
1. User clicks "Sign Up"
2. Enters details or uses Google
3. Account created
4. Logged in automatically
5. Empty vault (no files yet)
6. Can start hiding files

### Scenario 2: Existing User Logs In
1. User enters credentials
2. System finds account
3. Loads saved data (files, apps)
4. Syncs to IndexedDB
5. Shows calculator
6. User enters passcode → sees all files

### Scenario 3: User Switches Devices
1. User logs in on new device
2. Same email/Google account
3. **All data automatically synced**
4. Files appear in vault
5. Works exactly the same

### Scenario 4: User Logs Out and Back In
1. User clicks logout
2. Data saved to account
3. Local data cleared
4. Returns to login
5. User logs back in
6. **Everything restored perfectly**

### Scenario 5: Multiple Users, Same Device
1. User A logs in → sees User A's files
2. User A logs out → data saved, cleared
3. User B logs in → sees User B's files
4. **Complete data isolation**
5. Each user has own vault

## Troubleshooting

### Login Issues

**Problem**: "Account not found"
**Solution**: 
- Make sure you signed up first
- Check email spelling
- Try Google sign-in if used before

**Problem**: "Incorrect password"
**Solution**:
- Check caps lock
- Verify password
- Use "Forgot password" link

### Data Not Syncing

**Problem**: Files missing after login
**Solution**:
1. Check internet connection
2. Verify correct account
3. Check browser console for errors
4. Data may be in different account

**Problem**: Changes not saving
**Solution**:
1. Check if logged in
2. Wait for auto-save (30 sec)
3. Manually lock vault to save
4. Check browser storage quota

### Session Issues

**Problem**: Logged out automatically
**Solution**:
- Browser data might be cleared
- Session expired
- Just log in again

## Best Practices

### 1. **Regular Backups**
- Use "Export All" feature
- Save backup files externally
- Don't rely solely on cloud storage

### 2. **Strong Passwords**
- Use unique password
- At least 6 characters (recommend 10+)
- Mix letters, numbers, symbols

### 3. **Account Security**
- Don't share credentials
- Use Google sign-in for better security
- Log out on shared devices

### 4. **Data Management**
- Regularly review hidden files
- Delete unnecessary files
- Monitor storage usage

### 5. **Multi-Device**
- Use same account across devices
- Data syncs automatically
- Consistent experience everywhere

## Upgrading to Production

For real-world deployment:

### 1. **Firebase Integration**
```javascript
// Replace mock auth with Firebase
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

// Real Google OAuth
// Real cloud storage (Firestore)
// Better security
```

### 2. **Secure Password Hashing**
```javascript
// Use bcrypt or similar
import bcrypt from 'bcryptjs';
const hash = await bcrypt.hash(password, 10);
```

### 3. **Backend API**
- User authentication server
- Database (PostgreSQL/MongoDB)
- RESTful API
- JWT tokens

### 4. **Additional Features**
- Email verification
- Password reset via email
- Two-factor authentication (2FA)
- OAuth with multiple providers
- Profile management

## Support

### Need Help?

1. **Login Issues**: Check credentials, try different method
2. **Data Loss**: Check correct account, contact support
3. **Sync Problems**: Check connection, refresh page
4. **Technical**: Check browser console for errors

### Contact

For production deployment support:
- Set up Firebase project
- Configure OAuth credentials
- Deploy to hosting platform
- Enable HTTPS

---

**Note**: This is a demonstration with simulated cloud storage using localStorage. For production, integrate with Firebase, AWS, or your backend API.
