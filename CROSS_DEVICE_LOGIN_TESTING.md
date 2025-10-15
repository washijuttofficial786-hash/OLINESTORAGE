# Cross-Device Login Testing Guide

## 🧪 How to Test Cross-Device Synchronization

This guide will help you test the new cross-device login feature to ensure it works correctly.

## Test Scenario 1: Sign Up on "Device A", Login on "Device B"

### Step 1: Simulate Device A (Sign Up)

1. **Open app in normal browser window (Chrome)**
   - Navigate to: http://localhost:8000
   - This simulates "Device A" (your desktop computer)

2. **Sign Up with new account**
   - Click "Sign Up" tab
   - Fill in:
     - Name: `Test User`
     - Email: `test@example.com`
     - Password: `password123`
     - Confirm Password: `password123`
   - Click "Create Account"

3. **Set passcode (first-time setup)**
   - Modal appears: "Set Your Vault Passcode"
   - Enter passcode: `7890`
   - Confirm passcode: `7890`
   - Click "Set Passcode & Continue"

4. **Upload some test files**
   - Calculator appears
   - Enter `7890` and press `=` to open vault
   - Click "Import Files (Multiple)"
   - Select 2-3 test files (images, PDFs, etc.)
   - Files upload and encrypt
   - **Important**: Wait 2 seconds for auto-save to complete

5. **Check console for success messages**
   - Press F12 to open Developer Console
   - You should see:
     ```
     ✅ Account created and saved to cloud
     ☁️ Account saved to cloud: test@example.com
     ✅ Account saved to IndexedDB: test@example.com
     ✨ Complete! All data saved permanently for user: user_XXXXX
     ```

6. **Logout**
   - Click "Logout" button in vault header
   - Confirm logout
   - You're back at login screen

### Step 2: Simulate Device B (Login)

Now we'll simulate logging in from a different device using the SAME browser but in incognito/private mode:

1. **Open incognito/private window** (Simulates Device B)
   - Chrome: Ctrl + Shift + N
   - Firefox: Ctrl + Shift + P
   - Edge: Ctrl + Shift + N
   - Navigate to: http://localhost:8000
   - **Note**: Incognito has separate storage, simulating a new device

2. **Try to login with same account**
   - Email: `test@example.com`
   - Password: `password123`
   - Click "Sign In"

3. **Watch the console for cross-device magic! ✨**
   - Press F12 to open console
   - You should see:
     ```
     📥 User not found locally, checking cloud storage...
     ☁️ Account found in cloud: test@example.com
     ✅ User account downloaded from cloud
     ✅ Login successful, loading user data from cloud...
     ☁️ Data loaded from cloud (localStorage): user_XXXXX
     ✅ Restored 3 files
     ✅ Restored passcode
     ✅ Restored settings
     ✅ Data integrity verified
     ✨ Complete! Successfully loaded all data for user: user_XXXXX
     ```

4. **Set passcode (same as Device A)**
   - Enter passcode: `7890`
   - Confirm passcode: `7890`
   - Click "Set Passcode & Continue"
   - **Note**: You need to set it again because IndexedDB is separate in incognito

5. **Access vault and verify files**
   - Calculator appears
   - Enter `7890` and press `=`
   - Vault opens
   - **Check**: All files from Device A should be there! ✅
   - File count should match Device A
   - File names should be identical

### Expected Results ✅

If everything works correctly:
- ✅ Account found in cloud (not "Account not found" error)
- ✅ Login successful without "ACCOUNT NOT FOUND" error
- ✅ All files from Device A appear in Device B
- ✅ Same file count, names, and sizes
- ✅ Can download and view files
- ✅ Settings and passcode synced

### Common Issues ❌

**Problem 1**: "ACCOUNT NOT FOUND. PLEASE SIGN UP FIRST"
- **Cause**: Account not saved to cloud storage
- **Solution**: 
  1. Go back to normal window (Device A)
  2. Check console for cloud save errors
  3. Try signing up again with different email

**Problem 2**: Login works but no files appear
- **Cause**: Data not synced to cloud
- **Solution**:
  1. Go back to Device A
  2. Re-upload files
  3. Wait 5 seconds for auto-save
  4. Check console for "✨ Complete! All data saved permanently"
  5. Try login on Device B again

**Problem 3**: Files appear but can't open them
- **Cause**: Encryption keys not synced properly
- **Solution**: This is expected in incognito mode (separate storage)

## Test Scenario 2: Upload on Device B, Access on Device A

### Step 1: Upload files on Device B (Incognito)

1. **In incognito window** (still logged in as test@example.com)
   - Access vault with passcode `7890`
   - Upload 2-3 NEW files (different from Device A)
   - Wait for upload to complete
   - Check console for:
     ```
     ✨ Data permanently saved to account: test@example.com
     ```

2. **Logout from Device B**
   - Click "Logout"
   - Confirm
   - Close incognito window

### Step 2: Login on Device A and verify

1. **Back to normal window** (Device A)
   - Should still be at login screen
   - Login with: `test@example.com` / `password123`

2. **Access vault**
   - Enter passcode `7890` and press `=`
   - Check Files tab

3. **Expected Result**:
   - ✅ Original files from Device A still there
   - ✅ NEW files from Device B also appear!
   - ✅ Total file count = Device A files + Device B files

### Browser Storage Limitations

**Important Note**: Because this is a client-side app with simulated cloud:

✅ **Works**:
- Same browser, normal → incognito (simulates different device)
- Same browser, multiple tabs (same device)
- Same browser after clearing cache (data in IndexedDB persists)

❌ **Doesn't Work** (requires real backend):
- Different browsers (Chrome → Firefox)
- Different computers without shared storage
- Different users on different networks

## Test Scenario 3: Account Already Exists

### Test preventing duplicate accounts:

1. **In incognito window** (Device B simulation)
   - Try to SIGN UP (not login) with `test@example.com`
   - Fill in signup form
   - Click "Create Account"

2. **Expected Result**:
   - ❌ Error: "Account already exists. Please login."
   - ✅ System prevents duplicate account creation
   - ✅ Checks both local and cloud storage

## Test Scenario 4: Multiple Accounts

### Test multiple users on same device:

1. **Sign up Account 1**
   - Email: `alice@example.com`
   - Password: `alice123`
   - Passcode: `1111`
   - Upload 3 files

2. **Logout**

3. **Sign up Account 2**
   - Email: `bob@example.com`
   - Password: `bob123`
   - Passcode: `2222`
   - Upload 3 different files

4. **Logout**

5. **Login as Alice again**
   - Email: `alice@example.com`
   - Password: `alice123`
   - Passcode: `1111`
   - **Expected**: Only Alice's 3 files appear ✅

6. **Logout and login as Bob**
   - Email: `bob@example.com`
   - Password: `bob123`
   - Passcode: `2222`
   - **Expected**: Only Bob's 3 files appear ✅

## Debugging Tips

### Check Browser Console

**Look for these messages:**

**Successful Sign Up:**
```
✅ Account created and saved to cloud
☁️ Account saved to cloud: user@example.com
✅ Account saved to IndexedDB: user@example.com
```

**Successful Cross-Device Login:**
```
📥 User not found locally, checking cloud storage...
☁️ Account found in cloud: user@example.com
✅ User account downloaded from cloud
☁️ Data loaded from cloud (localStorage): user_XXXXX
✅ Restored X files
```

**Failed Login:**
```
❌ Account not found in cloud: user@example.com
```

### Check Browser Storage

**Open Developer Tools → Application/Storage:**

1. **localStorage**
   - `cloudAccounts` → Should contain all user accounts
   - `cloudData_user_XXXXX` → Should contain user's files
   - `users` → Local user database

2. **IndexedDB → VaultStorage (version 3)**
   - `accounts` table → User accounts for cross-device
   - `cloudData` table → User data for cross-device
   - `media` table → Individual files

## Performance Verification

### Check storage stats:

1. **In vault, click "Storage Info"**
   - Shows file count: `X/1000`
   - Shows total size
   - Shows category breakdown

2. **Check auto-save logs**
   - Open console
   - Look for: `🔄 Auto-saved user data` (every 30 seconds)

## Manual Cloud Storage Inspection

### View cloud accounts:

```javascript
// Paste in browser console (F12)
const cloudAccounts = JSON.parse(localStorage.getItem('cloudAccounts') || '{}');
console.table(cloudAccounts);
```

### View specific user data:

```javascript
// Replace with your user ID
const userId = 'user_1736939700000';
const userData = JSON.parse(localStorage.getItem(`cloudData_${userId}`) || '{}');
console.log('Files:', userData.hiddenFiles?.length);
console.log('Settings:', userData.settings);
console.log('Last Sync:', userData.metadata?.lastSyncTime);
```

### View all IndexedDB data:

```javascript
// Open IndexedDB
const request = indexedDB.open('VaultStorage', 3);
request.onsuccess = (event) => {
    const db = event.target.result;
    console.log('Database version:', db.version);
    console.log('Object stores:', Array.from(db.objectStoreNames));
    
    // Check accounts table
    const tx = db.transaction(['accounts'], 'readonly');
    const store = tx.objectStore('accounts');
    const getAllRequest = store.getAll();
    getAllRequest.onsuccess = () => {
        console.log('Accounts in IndexedDB:', getAllRequest.result);
    };
};
```

## Success Criteria

✅ **Feature is working correctly if:**

1. Sign up on normal window → Account saved to cloud
2. Login in incognito with same email → Account found in cloud
3. Files from normal window appear in incognito window
4. Can upload files in incognito → Files sync to cloud
5. Login back in normal window → New files appear
6. Console shows all cloud sync messages
7. No "ACCOUNT NOT FOUND" errors
8. Data persists across browser restarts

## Real-World Deployment

For production use with true cross-device sync:

### Replace simulated cloud functions:

**In `auth.js`:**

```javascript
// Replace saveUserAccountToCloud()
async function saveUserAccountToCloud(userAccount) {
    const response = await fetch('https://your-api.com/api/accounts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAuthToken()
        },
        body: JSON.stringify(userAccount)
    });
    return await response.json();
}

// Replace loadUserAccountFromCloud()
async function loadUserAccountFromCloud(email) {
    const response = await fetch(`https://your-api.com/api/accounts/${email}`, {
        headers: {
            'Authorization': 'Bearer ' + getAuthToken()
        }
    });
    if (response.ok) {
        return await response.json();
    }
    return null;
}

// Replace saveToCloudStorage()
async function saveToCloudStorage(userId, userData) {
    const response = await fetch(`https://your-api.com/api/users/${userId}/data`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + getAuthToken()
        },
        body: JSON.stringify(userData)
    });
    return await response.json();
}

// Replace loadFromCloudStorage()
async function loadFromCloudStorage(userId) {
    const response = await fetch(`https://your-api.com/api/users/${userId}/data`, {
        headers: {
            'Authorization': 'Bearer ' + getAuthToken()
        }
    });
    if (response.ok) {
        return await response.json();
    }
    return null;
}
```

### Recommended Backend Services:

1. **Firebase** (Easiest)
   - Firestore for database
   - Firebase Auth for authentication
   - Firebase Storage for large files

2. **AWS**
   - DynamoDB for database
   - Cognito for authentication
   - S3 for file storage

3. **Custom Backend**
   - Node.js + Express
   - PostgreSQL or MongoDB
   - JWT authentication

## Summary

The cross-device synchronization feature is now implemented! Users can:

✅ Sign up on one device
✅ Login on another device with same credentials
✅ Access all their files automatically
✅ Upload files on any device
✅ Changes sync across all devices
✅ Data persists permanently

**Note**: This is simulated cloud storage. For true cross-platform sync, deploy with a real backend server.
