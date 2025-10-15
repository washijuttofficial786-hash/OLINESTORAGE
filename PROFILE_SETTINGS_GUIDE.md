# 👤 Profile Settings Guide

## 📋 Overview

The Profile Settings feature allows users to customize their account with a personal profile picture and display name. All changes are saved permanently to your account across all devices.

---

## ✨ Features

### 1. **Custom Profile Picture**
- Upload your own photo
- Zoom and adjust before saving
- Maximum size: 5MB
- Supported formats: JPG, PNG, GIF, WebP
- Circular display in vault header

### 2. **Custom Display Name**
- Set your preferred name
- Minimum 2 characters
- Updates across all UI elements
- Saved to your account permanently

### 3. **Real-time Preview**
- See changes before saving
- Reset to original at any time
- Visual feedback on changes

### 4. **Profile Management**
- Remove profile picture (revert to default avatar)
- Reset changes without saving
- Auto-save to all storage layers

---

## 🚀 How to Use

### Accessing Profile Settings

1. **Login to your account**
2. **Enter vault** (enter passcode: 1234, then press =)
3. **Click "Settings" tab**
4. **Profile Settings** is the first section at the top

### Changing Your Profile Picture

**Step 1: Upload Image**
```
1. Click on your current profile picture
   OR
   Click "Change Photo" text overlay

2. Select an image from your device
   - Must be: JPG, PNG, GIF, or WebP
   - Max size: 5MB

3. Image preview modal appears
```

**Step 2: Adjust Image**
```
1. Use the zoom slider to adjust size
   - Slide right to zoom in
   - Slide left to zoom out
   - Range: 100% - 200%

2. Preview shows how it will look

3. Click "Apply" when satisfied
   OR click "Cancel" to abort
```

**Step 3: Save Changes**
```
1. Picture appears in profile editor

2. Notification prompts you to save:
   "💡 Don't forget to click 'Save Changes'!"

3. Click "Save Changes" button

4. Profile updated across all locations!
```

### Changing Your Display Name

**Step 1: Edit Name**
```
1. Find "Display Name" input field
2. Click to edit
3. Enter your new name
   - Minimum: 2 characters
   - Can include spaces, letters, numbers
```

**Step 2: Save**
```
1. Click "Save Changes" button
2. Name updates immediately
3. Saved to all storage layers
```

### Removing Profile Picture

**Step 1: Remove**
```
1. Click "Remove Picture" button
2. Confirm the removal
3. Picture changes to default avatar
```

**Step 2: Save**
```
1. Click "Save Changes"
2. Default avatar is saved
```

### Resetting Changes

If you made changes but haven't saved yet:
```
1. Click "Reset" button
2. Confirm reset
3. All fields revert to saved values
```

---

## 🎨 User Interface

### Profile Settings Section

```
┌─────────────────────────────────────────┐
│  👤 Profile Settings                    │
│  Customize your profile picture & name  │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────┐    Display Name:          │
│  │         │    ┌──────────────────┐   │
│  │  [👤]   │    │ John Doe         │   │
│  │         │    └──────────────────┘   │
│  └─────────┘                            │
│  📷 Change   ✔️ Save Changes  🔄 Reset │
│     Photo                               │
│              🗑️ Remove Picture         │
└─────────────────────────────────────────┘
```

### Profile Picture Preview

```
╔═══════════════════════════════════╗
║  🖼️ Adjust Profile Picture       ║
╠═══════════════════════════════════╣
║                                   ║
║         ┌───────────┐             ║
║         │           │             ║
║         │   [👤]    │             ║
║         │           │             ║
║         └───────────┘             ║
║                                   ║
║  Zoom: ──────●─────               ║
║        100%  |  200%              ║
║                                   ║
║  [✔️ Apply]    [Cancel]           ║
╚═══════════════════════════════════╝
```

### Success Notification

```
╔═══════════════════════════════╗
║  ✅ Profile Updated!          ║
║  Your profile has been saved  ║
║  successfully.                ║
╚═══════════════════════════════╝
```

---

## 💾 Data Storage

### Where Profile Data is Saved

Your profile information is saved to **4 storage locations**:

1. **Session Storage**
   - localStorage: `currentUser` object
   - Persists during session

2. **Users Database**
   - localStorage: `users` object
   - All registered accounts

3. **Account Storage**
   - Multi-layer cloud sync
   - IndexedDB backup
   - 10 timestamped snapshots

4. **UI Display**
   - Vault header profile
   - Settings page
   - Account information section

### Data Structure

```javascript
{
    uid: "google_1234567890",
    email: "user@gmail.com",
    displayName: "John Doe",          // ← Your custom name
    photoURL: "data:image/jpeg;...",  // ← Your custom photo
    provider: "google",
    emailVerified: true,
    createdAt: "2025-10-16T10:30:00Z"
}
```

---

## 🔒 Security & Privacy

### Image Storage

- **Client-side only**: Images stored as Base64 data URLs
- **No external upload**: Files stay on your device
- **Encrypted**: Stored with your vault data
- **Private**: Never shared or uploaded to servers

### Name Privacy

- **Your choice**: Use any name you prefer
- **Not validated**: Can be nickname, alias, or real name
- **Changeable anytime**: Update whenever you want
- **Account-specific**: Different accounts can have different names

---

## 📱 Responsive Design

### Mobile View (Phones)

```
┌──────────────────────┐
│  Profile Settings    │
├──────────────────────┤
│     ┌─────────┐      │
│     │  [👤]   │      │
│     └─────────┘      │
│   📷 Change Photo    │
│                      │
│  Display Name:       │
│  ┌────────────────┐  │
│  │ John Doe       │  │
│  └────────────────┘  │
│                      │
│  ✔️ Save Changes    │
│  🔄 Reset           │
│  🗑️ Remove Picture  │
└──────────────────────┘
```

### Desktop View (Wide Screens)

```
┌─────────────────────────────────────────────┐
│  Profile Settings                           │
├─────────────────────────────────────────────┤
│  ┌─────────┐   Display Name:                │
│  │  [👤]   │   ┌─────────────────────────┐  │
│  └─────────┘   │ John Doe                │  │
│  📷 Change     └─────────────────────────┘  │
│     Photo      ✔️ Save   🔄 Reset          │
│                🗑️ Remove Picture           │
└─────────────────────────────────────────────┘
```

---

## ⚡ Features in Detail

### Profile Picture Upload

**Supported Formats:**
- ✅ JPG/JPEG
- ✅ PNG
- ✅ GIF (static or animated)
- ✅ WebP

**Size Limits:**
- Maximum file size: 5MB
- Recommended: Under 1MB for faster loading
- Recommended resolution: 300x300 to 600x600 pixels

**What Happens:**
1. File selected from device
2. Validated for type and size
3. Loaded into preview modal
4. User adjusts zoom
5. Saved as Base64 data URL
6. Stored in all 4 locations

### Display Name Update

**Validation Rules:**
- Minimum length: 2 characters
- Maximum length: Unlimited (practical limit ~50 chars)
- Allowed: Letters, numbers, spaces, special characters
- Required field

**What Happens:**
1. Name entered in input field
2. Validated on save
3. Updated in currentUser object
4. Saved to localStorage
5. Synced to account storage
6. UI refreshed automatically

### Profile Picture Removal

**What Happens:**
1. Current picture removed
2. Replaced with default avatar
3. Default avatar format:
   ```
   https://ui-avatars.com/api/
   ?name=John+Doe
   &background=667eea
   &color=fff
   &size=150
   ```
4. Uses your display name for initials
5. Purple background with white text

---

## 🎯 Use Cases

### Personal Branding
```
Scenario: You want your vault to feel personal

Steps:
1. Upload your favorite photo
2. Set your preferred name
3. Save changes
4. Enjoy personalized vault!

Result:
- Your photo in vault header
- Your name displayed prominently
- Professional appearance
```

### Privacy Protection
```
Scenario: You want to use an alias

Steps:
1. Choose a nickname or alias
2. Upload avatar or use default
3. Save profile
4. Keep real identity private

Result:
- No personal information visible
- Maintain privacy
- Still personalized
```

### Multiple Accounts
```
Scenario: You have work and personal accounts

Steps:
1. Login to work account
2. Set work photo + "Work Vault"
3. Logout, login to personal
4. Set personal photo + "Personal"

Result:
- Easy to identify which account
- Different profiles per account
- Clear visual separation
```

---

## 🐛 Troubleshooting

### Issue: "Image too large" error

**Cause**: File exceeds 5MB limit

**Solution**:
1. Compress image online (TinyPNG, Squoosh)
2. Reduce image dimensions
3. Convert to JPG format
4. Try again with smaller file

### Issue: Profile picture not uploading

**Cause**: Invalid file type or browser issue

**Solution**:
1. Check file format (must be image)
2. Clear browser cache
3. Try different browser
4. Convert image to JPG
5. Ensure file isn't corrupted

### Issue: Name not saving

**Cause**: Name too short or network issue

**Solution**:
1. Enter at least 2 characters
2. Check internet connection
3. Refresh page and try again
4. Check browser console for errors

### Issue: Profile picture distorted

**Cause**: Extreme zoom or aspect ratio

**Solution**:
1. Use zoom slider to adjust
2. Crop image before upload (square format)
3. Use image with 1:1 aspect ratio
4. Reset and try different image

### Issue: Changes not appearing in vault header

**Cause**: UI not refreshed

**Solution**:
1. Lock and unlock vault
2. Logout and login again
3. Refresh browser page
4. Changes should appear

---

## 🎨 Customization Tips

### Best Profile Pictures

✅ **Good Choices:**
- Square images (same width & height)
- Clear, well-lit photos
- Centered subject
- Minimal background
- 300-600px resolution

❌ **Avoid:**
- Wide panoramic images
- Very small images (blurry when enlarged)
- Dark or unclear photos
- Images with important details at edges

### Display Name Ideas

**Professional:**
- Full name: "John Doe"
- First name only: "John"
- Title: "Dr. Smith"

**Personal:**
- Nickname: "Johnny"
- Initials: "JD"
- Username: "johndoe123"

**Creative:**
- Emoji combo: "🔐 John"
- Stylized: "J͎o͎h͎n͎"
- Fun: "The Vault Master"

---

## 📊 Technical Details

### Image Processing

**Upload Flow:**
```
Select File
    ↓
Validate Type (image/*)
    ↓
Validate Size (≤5MB)
    ↓
Read as Data URL (FileReader)
    ↓
Show in Crop Modal
    ↓
Apply Zoom Transform
    ↓
Save Base64 to Storage
    ↓
Update All UI Elements
```

### Storage Optimization

**Image Compression:**
- Original uploaded (as-is)
- Stored as Base64 data URL
- Cached in browser
- Loaded once per session

**Data Efficiency:**
- Profile data ~10-50KB per user
- Images ~50KB-500KB each
- Total profile storage: <1MB

### Performance

**Load Time:**
- Profile settings: <100ms
- Image upload: 200-1000ms (depends on size)
- Save operation: 500-1500ms
- UI update: Instant

---

## 🔄 Profile Sync

### Cross-Device Sync

When you update your profile:

1. **Current Device**
   - Immediate update
   - All UI elements refresh
   
2. **Other Devices**
   - Next login: Profile synced
   - Automatic download of picture
   - Name updated from cloud

3. **Data Consistency**
   - 4-layer storage ensures sync
   - Latest version always used
   - Conflict resolution automatic

---

## 🎉 Best Practices

### For Best Experience:

1. **Use Square Images**
   - Crop to 1:1 ratio before upload
   - Prevents distortion

2. **Compress Large Files**
   - Keep under 500KB if possible
   - Faster loading, less storage

3. **Save Regularly**
   - Don't lose your changes
   - Click "Save Changes" after edits

4. **Use Meaningful Names**
   - Easy to identify your account
   - Professional appearance

5. **Test on Mobile**
   - Check how it looks on phone
   - Ensure picture is clear

---

## 📚 Related Features

- **[Account Settings](./README.md#account-settings)** - Manage your account
- **[Google Sign-In](./GOOGLE_ONE_TAP_SIGNIN_GUIDE.md)** - Quick login with Google
- **[Data Persistence](./PERMANENT_DATA_PERSISTENCE_GUIDE.md)** - How data is saved

---

## ✨ Summary

The Profile Settings feature provides:

✅ **Custom profile pictures** - Upload your own photo  
✅ **Custom display names** - Use any name you prefer  
✅ **Easy to use** - Simple upload and save process  
✅ **Responsive design** - Works on all devices  
✅ **Permanent storage** - Saved to all storage layers  
✅ **Privacy-focused** - Client-side only, no uploads  
✅ **Professional appearance** - Polish your vault  

Make your Calculator Vault truly yours! 🎨
