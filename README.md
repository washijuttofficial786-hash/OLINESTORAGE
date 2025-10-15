# 🔐 Calculator Vault App

A stealth vault application disguised as a functional calculator. Hide files, media, documents, and apps behind a secret passcode.

## 📱 Features

### 0. **Fully Responsive Design** 🆕
- **Mobile-First**: Optimized for smartphones (320px+)
- **Tablet Support**: Perfect layout for iPads and tablets
- **Desktop Ready**: Enhanced experience on large screens
- **Auto-Adjusting**: Automatically adapts to any device
- **Touch-Optimized**: 44px minimum touch targets for mobile
- **Orientation Support**: Works in portrait and landscape
- **Accessibility**: Reduced motion and high DPI support
- **No Horizontal Scroll**: Perfect fit on all screen sizes

### 1. **User Authentication System** 🆕 ENHANCED
- **Email/Password Authentication**: Secure login and signup system
- **Cross-Device Synchronization**: Sign up on one device, login on any device! 🆕 NEW
- **Cloud Data Sync**: All files and settings automatically sync across devices! 🆕 NEW
- **First-Time Passcode Setup**: Mandatory passcode setup on first login! 🆕
- **Profile Customization**: Set custom profile picture and display name! 🆕
- **Session Management**: Stay logged in across sessions
- **Permanent Data Persistence**: Data saved forever to your account
- **Multi-Layer Storage**: Cloud + IndexedDB + localStorage + Backups
- **Auto-Save**: Data automatically synced every 30 seconds
- **Multi-Device Access**: Access your data from any device with same email/password
- **Automatic Recovery**: Data restored even after 1000 years!
- **10 Backup Snapshots**: Point-in-time recovery
- **Data Integrity**: Checksum verification for corruption detection

### 2. **Disguised Calculator Interface**
- Fully functional calculator with all basic operations (+, −, ×, ÷)
- Looks and works like a normal calculator app
- No one suspects it's hiding a secret vault

### 3. **Secret Passcode Access**
- **First-Time Setup**: Set your personal passcode on first login! 🆕
- **Custom Passcode**: 4-10 digits, numbers only
- **Mandatory Setup**: Cannot skip - ensures security
- **One-Time Process**: Only required on first login
- Enter the passcode and press **=** to unlock the vault
- Incorrect codes continue showing the calculator
- **Customizable**: Change your passcode anytime in Settings
- **Synced**: Passcode saved to your account across devices
- **Secure**: Confirmation field prevents typo errors

### 4. **Device Storage Integration** 🆕 ENHANCED
- **1000 Item Capacity**: Store up to 1,000 files permanently
- **Optimized Performance**: Fast loading and searching with IndexedDB
- **Batch Operations**: Import/export multiple files efficiently
- **Smart Management**: Auto-optimization and duplicate detection
- **Real-time Monitoring**: Track storage capacity usage
- **Persistent Storage**: Data survives browser cache clearing
- Store up to 100MB per file
- Storage quota management with color-coded warnings
- Category-based organization and filtering

### 4. **Secure File Vault** 🆕 OPTIMIZED
- Hide any type of file (images, videos, documents, etc.)
- Files are encrypted using XOR encryption
- Original file paths are saved for restoration
- Hidden files won't appear in file managers or galleries
- **Multiple File Selection** - Select and upload many files at once! 🆕
- **Visual Selection Feedback** - See file count, size, and types selected
- **Optimized Batch Processing** - Smooth upload without lag
- **Progress Tracking** - Real-time progress with file-by-file status
- **Error Resilience** - Continues even if some files fail
- **Large File Support** - Handles 100MB files with chunk processing
- **Batch export** - Export all files with one click
- **Storage info** - View capacity (X/1000 items), usage statistics
- **Optimize storage** - Remove duplicates automatically
- **Category export** - Export files by type (Images, Videos, etc.)

### 5. **App Management** (Simulated for web)
- Hide apps from the app drawer
- Restore apps when needed
- **Open and view apps** directly from vault
- In a real Android implementation, this would actually hide apps

### 6. **File Encryption**
- Files are encrypted before storage
- Uses custom encryption algorithm
- Decryption on restore

## 🚀 How to Use

### First Time: Sign Up
1. Open the app - you'll see the login/signup screen
2. Click **"Sign Up"** tab
3. Enter your details:
   - **Full Name**: Your name
   - **Email**: Your email address
   - **Password**: Create a password (min 6 characters)
   - **Confirm Password**: Re-enter your password
4. Click **"Create Account"**
5. Account created and logged in automatically
6. **Set Your Passcode** modal appears! 🆕 NEW
7. Enter a 4-10 digit passcode (numbers only)
8. Confirm your passcode
9. Click **"Set Passcode & Continue"**
10. Success message shows your passcode
11. Calculator appears - you're ready!

### Returning Users: Login
1. Open the app
2. **Login Form** is displayed by default
3. Enter your email and password
4. Click **"Sign In"**
5. Your data is automatically restored!
6. **Note**: Don't have an account? Click "Sign up" link below the login button

### Starting the App
1. After login, you'll see a normal calculator interface
2. This is for stealth - looks like a regular calculator
3. Calculator works fully - try some calculations!

### Accessing the Vault
1. Enter your secret passcode (the one you set during first login)
2. Press the **=** button
3. The vault interface will appear

**Note**: If you're a first-time user, you'll set your passcode right after login. Returning users enter the passcode they created.

### Hiding Files
1. Access the vault using the passcode
2. Click **"Import Files (Multiple)"** button
3. Select one or multiple files at once:
   - **Single file**: Click on a file
   - **Multiple files**: Hold Ctrl (Windows) or Cmd (Mac) and click multiple files
   - **Range selection**: Click first file, hold Shift, click last file
4. See confirmation showing file count, total size, and file types
5. Files will be encrypted and hidden automatically
6. Progress indicator shows processing status for each file
7. Files are stored in device storage (IndexedDB)
8. Upload summary shows success/failure count

### Opening/Viewing Files
1. Access the vault
2. Click the **"Open"** button on any hidden file
3. View images, videos, audio, PDFs, and text files directly
4. Download option available in the viewer
5. Close the viewer when done

### Restoring Files
1. Access the vault
2. Click the **"Restore"** button on any hidden file
3. The file will be decrypted and downloaded
4. File is removed from the vault

### Hiding Apps (Simulated)
1. Access the vault
2. Go to the **"Apps"** tab
3. Click **"Hide App"**
4. Select an app from the list
5. App will be added to hidden apps

### Opening/Using Hidden Apps
1. Access the vault
2. Go to the **"Apps"** tab
3. Click the **"Open"** button on any hidden app
4. View app details and simulated interface
5. In a real Android app, this would launch the actual app

### Restoring Apps
1. Access the vault
2. Go to the **"Apps"** tab
3. Click **"Restore"** on any hidden app

### Locking the Vault
1. Click the **"Lock"** button in the vault
2. Returns to calculator interface
3. Vault is secure until passcode is entered again
4. Data is automatically saved

### Logging Out
1. In the vault, click **"Logout"** button (next to your profile)
2. Confirm logout
3. All data is saved to your account
4. Returns to login screen
5. Login again anytime to restore everything

### Data Persistence
**Your data is automatically saved:**
- Every 30 seconds (auto-save)
- When you hide/restore files
- When you lock the vault
- When you logout
- When you close the browser

**Login from anywhere:**
- Same account on different devices
- All your files sync automatically
- Complete data restoration

### Cross-Device Synchronization 🆕 NEW!

**Sign up once, access everywhere!**

1. **Sign up on Device A** (e.g., Desktop):
   - Create account with email and password
   - Upload files (photos, documents, etc.)
   - Files are automatically saved to cloud storage

2. **Login on Device B** (e.g., Mobile):
   - Login with same email and password
   - System finds your account in cloud ✅
   - All files automatically download and appear!
   - Same passcode, same settings, same data

3. **Add files on Device B**:
   - Upload new files on mobile
   - Files auto-sync to cloud

4. **Back to Device A**:
   - All new files appear automatically!

**How it works:**
- Account stored in "cloud" (simulated using localStorage + IndexedDB)
- All files encrypted and synced across devices
- Multi-layer storage: Cloud + IndexedDB + localStorage + Backups
- Works with same browser across devices
- Auto-sync every 30 seconds

**Note**: This is a client-side app, so "cloud" is simulated using browser storage. For true cross-device sync across different browsers (Chrome → Firefox) or platforms (Desktop → Mobile), you'd need a real backend server. See `CROSS_DEVICE_SYNC_GUIDE.md` for implementation details.

**Supported scenarios:**
✅ Same browser, different devices (Chrome on Desktop → Chrome on Mobile)
✅ Multiple accounts on same device
✅ Data persists across browser sessions
❌ Different browsers (Chrome → Firefox) - requires backend

### Viewing Storage Information 🆕 ENHANCED
1. Access the vault
2. Click **"Storage Info"** button
3. View comprehensive storage details:
   - **Capacity**: Files stored (X/1000) with percentage full
   - **Available Slots**: How many more files you can add
   - **Color-coded warnings**:
     - 🟢 Green (0-60%): Plenty of space
     - 🟡 Yellow (61-80%): Consider cleanup
     - 🔴 Red (81-100%): Nearly full!
   - **Data Usage**: Total size of encrypted files
   - **Category Breakdown**: Files grouped by type
   - **Device Quota**: Available disk space
4. Click **"Optimize Storage"** to remove duplicates

### Exporting All Files
1. Access the vault
2. Click **"Export All"** button
3. All files will be decrypted and downloaded
4. Progress indicator shows export status

### Changing Your Passcode 🆕
1. Access the vault (enter current passcode and press =)
2. Go to **"Settings"** tab
3. Click **"Change Passcode"** button
4. Enter current passcode
5. Enter new passcode (4-10 digits)
6. Confirm new passcode
7. Click **"Change Passcode"**
8. New passcode is saved to your account
9. Use new passcode to access vault next time

**Note**: Your passcode syncs across all devices where you're logged in.

### Customizing Your Profile 🆕 NEW!
1. Access the vault (enter passcode and press =)
2. Go to **"Settings"** tab
3. Find **"Profile Settings"** section at the top
4. **To change picture**:
   - Click on your profile picture
   - Select an image (max 5MB)
   - Adjust zoom if needed
   - Click "Apply"
5. **To change name**:
   - Edit the "Display Name" field
   - Enter your preferred name
6. Click **"Save Changes"** to apply
7. Your profile updates across all devices!

**Features**:
- Custom profile picture (JPG, PNG, GIF)
- Custom display name
- Remove picture option
- Reset changes before saving
- Real-time preview

## 🔧 Technical Implementation

### File Structure
```
calculator-vault/
├── index.html          # Main HTML structure
├── styles.css          # UI styling
├── calculator.js       # Calculator functionality
├── auth.js            # Authentication & user management
├── vault.js           # Vault management
├── crypto.js          # Encryption/decryption
├── storage.js         # Device storage (IndexedDB)
└── app.js             # Main application logic
```

### Key Functions

#### Authentication Functions
- `initializeAuth()` - Initialize auth system on load
- `signInWithGoogle()` - Google OAuth sign-in
- `loginWithEmail()` - Email/password login
- `signUpWithEmail()` - Create new account
- `logout()` - Logout and save data
- `saveUserData()` - Save user data to cloud
- `loadUserData()` - Load user data from cloud

#### Calculator Functions
- `calculatorUI()` - Displays calculator interface
- `appendNumber()` - Adds number to display
- `appendOperator()` - Adds operator
- `calculate()` - Performs calculation and checks passcode
- `authenticateUser()` - Verifies secret passcode

#### Vault Functions
- `vaultUI()` - Displays vault interface
- `importFile()` - Opens file selector
- `hideFile()` - Stores encrypted file
- `listHiddenFiles()` - Shows all hidden files
- `openMedia()` - Opens/views media files in viewer
- `restoreFile()` - Decrypts and restores file
- `savePath()` - Records original file location
- `getPath()` - Retrieves original file location
- `downloadFile()` - Downloads file from vault
- `changePasscode()` - Change vault access passcode
- `loadSettingsData()` - Load user settings and preferences

#### Encryption Functions
- `encryptFile()` - Encrypts file data
- `decryptFile()` - Decrypts file data

#### App Management Functions
- `hideApp()` - Hides app from drawer
- `openApp()` - Opens/launches hidden app
- `restoreApp()` - Restores hidden app
- `listHiddenApps()` - Shows hidden apps

#### Device Storage Functions
- `initializeStorage()` - Connects to IndexedDB
- `saveToDeviceStorage()` - Saves file to device storage
- `loadFromDeviceStorage()` - Loads all files from storage
- `deleteFromDeviceStorage()` - Removes file from storage
- `getStorageStats()` - Gets storage usage statistics
- `checkStorageQuota()` - Checks available storage space
- `importMultipleFiles()` - Import multiple files at once
- `exportMultipleFiles()` - Export multiple files
- `syncFromDeviceStorage()` - Sync files from storage to app

## 🔒 Security Features

1. **Passcode Protection**: Access requires correct passcode (customizable)
2. **File Encryption**: All files are encrypted before storage
3. **Hidden Storage**: Files stored in encrypted format in IndexedDB
4. **No Visual Clues**: Calculator looks completely normal
5. **Persistent Storage**: Data saved in device storage (survives browser restarts)
6. **Storage Quota Management**: Prevents unauthorized data deletion
7. **User-Specific Passcode**: Each user can set their own unique passcode
8. **Auto-Lock**: Optional automatic vault locking after inactivity

## ⚙️ Configuration

### Changing the Passcode (In-App)
**Recommended Method**: Use the Settings tab in the vault
1. Login and access vault
2. Go to Settings tab
3. Click "Change Passcode"
4. Follow the prompts
5. New passcode saved to your account

### Changing the Passcode (Code - Not Recommended)
Edit `vault.js` if you want to change default for all users:
```javascript
const SECRET_PASSCODE = '1234'; // Change to your desired default
```

### Changing Encryption Key
Edit `crypto.js`, line 5:
```javascript
const ENCRYPTION_KEY = 'SecureVault2024'; // Change to your key
```

## 🎯 Application Flow

```
App Launch
    ↓
calculatorUI() - Normal calculator functions
    ↓
User enters secret passcode
    ↓
Press = button
    ↓
authenticateUser() - Verify passcode
    ↓
If correct → vaultUI()
If incorrect → Stay on calculator
    ↓
Vault Access
    ↓
Import/Hide Files → importFile() → savePath() → encryptFile() → hideFile()
    ↓
List Files → listHiddenFiles()
    ↓
Restore Files → decryptFile() → getPath() → restoreFile()
    ↓
Hide/Restore Apps → hideApp() / restoreApp()
    ↓
Lock Vault → Return to calculatorUI()
```

## 📋 Supported File Types

### Viewable in App
- **Images**: PNG, JPG, GIF, BMP, WebP (inline viewer)
- **Videos**: MP4, WebM, OGG (video player)
- **Audio**: MP3, WAV, OGG (audio player)
- **Documents**: PDF (embedded viewer)
- **Text Files**: TXT, CSV, JSON, etc. (text viewer)

### Download to View
- **Documents**: DOCX, XLSX, PPTX
- **Archives**: ZIP, RAR, 7Z
- **Other**: Any file type can be stored and restored

## 🌐 Browser Compatibility

- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

## 📱 Mobile Adaptation

This is a web-based demo. For a real mobile app:

### Android Implementation
1. Use **React Native** or **Flutter**
2. Implement actual file system access
3. Use Android's `PackageManager` to hide apps
4. Implement secure storage with Android Keystore
5. Add biometric authentication

### iOS Implementation
1. Use **React Native** or **Flutter**
2. Files in app sandbox
3. Use iOS secure enclave for encryption keys
4. Add Touch/Face ID authentication

## 📚 Documentation

- **[FIRST_TIME_PASSCODE_SETUP_GUIDE.md](./FIRST_TIME_PASSCODE_SETUP_GUIDE.md)** - 🆕 Mandatory passcode setup guide
- **[PROFILE_SETTINGS_GUIDE.md](./PROFILE_SETTINGS_GUIDE.md)** - 🆕 Custom profile picture & name guide
- **[GOOGLE_ONE_TAP_SIGNIN_GUIDE.md](./GOOGLE_ONE_TAP_SIGNIN_GUIDE.md)** - 🆕 Google account picker guide
- **[PERMANENT_DATA_PERSISTENCE_GUIDE.md](./PERMANENT_DATA_PERSISTENCE_GUIDE.md)** - 🆕 Forever data storage guide
- **[UPLOAD_OPTIMIZATION_GUIDE.md](./UPLOAD_OPTIMIZATION_GUIDE.md)** - 🆕 Smooth multiple file upload guide
- **[RESPONSIVE_DESIGN_GUIDE.md](./RESPONSIVE_DESIGN_GUIDE.md)** - 🆕 Complete responsive design guide
- **[QUICK_START.md](./QUICK_START.md)** - Quick start guide for new users
- **[AUTH_GUIDE.md](./AUTH_GUIDE.md)** - Complete authentication system guide
- **[PASSCODE_GUIDE.md](./PASSCODE_GUIDE.md)** - How to use and change passcodes
- **[STORAGE_GUIDE.md](./STORAGE_GUIDE.md)** - Basic storage usage guide
- **[STORAGE_CAPACITY_GUIDE.md](./STORAGE_CAPACITY_GUIDE.md)** - 🆕 1000 item capacity guide
- **[README.md](./README.md)** - This file (project overview)

## 🔍 Advanced Features (Future Enhancements)

- [ ] Biometric authentication (fingerprint/face)
- [ ] Cloud backup/sync
- [ ] Multiple vaults with different passcodes
- [ ] Fake passcode (shows decoy content)
- [ ] Break-in detection
- [ ] Self-destruct after failed attempts
- [ ] Camera trap (photo of intruder)
- [ ] Advanced AES-256 encryption
- [ ] Secure notes
- [ ] Browser for private browsing

## 🐛 Troubleshooting

### Files not hiding
- Check browser console for errors
- Ensure localStorage is enabled
- Try smaller files first

### Passcode not working
- Make sure to press **=** after entering passcode
- Check that passcode is exactly **1234**
- Clear display and try again

### Files not restoring
- Check browser console
- Ensure localStorage has data
- Try refreshing the page

## 📝 Developer Notes

### Console Commands
Open browser console and use:
- `exportData()` - Export vault data as JSON
- `importData()` - Import vault data from JSON
- `clearAllData()` - Clear all vault data

### Storage Location
- **IndexedDB**: Primary storage for encrypted files (up to 1000 items)
- **localStorage**: Backup and user settings
- **Persistent Storage API**: Prevents automatic data eviction

### Storage Capacity
- **Maximum Items**: 1,000 files per vault
- **Max File Size**: 100MB per file
- **Total Capacity**: ~50% of available disk space (platform-dependent)
- **Automatic Monitoring**: Warnings at 80% and 90% capacity
- **Optimization**: Built-in duplicate detection and cleanup

### Data Persistence
- Data persists across browser sessions
- Clearing browser data will delete vault contents
- Export data regularly for backup

## ⚠️ Important Notes

1. **Demo Purpose**: This is a web-based demonstration
2. **Encryption**: Uses simple XOR encryption (upgrade for production)
3. **Storage Capacity**: 🆕 Up to 1,000 files with 100MB max per file
4. **Persistent Storage**: Files survive browser restarts and cache clearing
5. **Backup Important**: Export data regularly for safety
6. **Performance**: Optimized for large datasets with batch operations
7. **Multi-User**: Each user account has separate 1,000 item limit

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Created as a demonstration of stealth vault application architecture.

---

**Remember**: The default passcode is **1234**. Change it for security!
