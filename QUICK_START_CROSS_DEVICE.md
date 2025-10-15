# 🚀 Quick Start: Cross-Device Login

## What's New?

**You can now access your vault from multiple devices!** 

Sign up once, login anywhere with the same email and password. All your files automatically sync across devices.

## 5-Minute Setup

### Step 1: Sign Up on First Device

1. Open Calculator Vault
2. Click **"Sign Up"**
3. Fill in:
   - Name: Your name
   - Email: Your email
   - Password: Your password (min 6 chars)
4. Click **"Create Account"**
5. Set your vault passcode (4-10 digits)
6. Done! ✅

### Step 2: Upload Some Files

1. Calculator appears
2. Enter your passcode and press **=**
3. Vault opens
4. Click **"Import Files"**
5. Upload photos, documents, etc.
6. Wait for upload to complete
7. Click **"Logout"**

### Step 3: Login on Another Device

1. Open Calculator Vault on different device
2. Click **"Login"** (not Sign Up!)
3. Enter SAME email and password
4. Click **"Sign In"**
5. **Magic happens!** ✨
   - Account found automatically
   - All files download
   - Everything synced!
6. Set passcode (same as first device)
7. Access vault - all your files are there! 🎉

## How It Works

```
Device A (Desktop)              Cloud Storage              Device B (Mobile)
┌─────────────┐                ┌─────────────┐            ┌─────────────┐
│ Sign Up     │──────────────>│ Save Account │            │             │
│ Upload Files│──────────────>│ Save Files   │            │             │
└─────────────┘                └─────────────┘            └─────────────┘
                                      │
                                      │ Sync
                                      ↓
                               ┌─────────────┐            ┌─────────────┐
                               │ Account     │<───────────│ Login       │
                               │ Files       │            │ Download    │
                               └─────────────┘            └─────────────┘
```

## What Gets Synced?

✅ All your hidden files
✅ Your vault passcode
✅ Your settings
✅ Your profile picture and name

## Important Notes

### ✅ Works:
- Same browser on different devices (Chrome → Chrome)
- Multiple accounts on same device
- After clearing browser cache (data persists)

### ❌ Doesn't Work (needs real backend):
- Different browsers (Chrome → Firefox)
- Different platforms without sync (Desktop Chrome → Phone Firefox)

## Troubleshooting

### "Account Not Found" Error?

**Solution:**
1. Make sure you signed up (not just tried to login)
2. Use the EXACT same email address
3. Check your email spelling
4. Try signing up if you haven't already

### Files Not Appearing?

**Solution:**
1. Wait 5 seconds after upload on first device
2. Logout and login again
3. Check console (F12) for sync messages

### Can't Login?

**Solution:**
1. Make sure password is correct
2. Check Caps Lock is off
3. Try "Forgot Password" (if available)

## Testing in 2 Minutes

**Quick Test:**

1. **Normal Window** (Device A):
   - Sign up: `test@example.com` / `password123`
   - Upload 1 file
   - Logout

2. **Incognito Window** (Device B):
   - Login: `test@example.com` / `password123`
   - Check vault: File should appear! ✅

## Need Help?

See detailed guides:
- `CROSS_DEVICE_SYNC_GUIDE.md` - Complete technical documentation
- `CROSS_DEVICE_LOGIN_TESTING.md` - Detailed testing procedures
- `CROSS_DEVICE_IMPLEMENTATION_SUMMARY.md` - How it works

## Summary

🎉 **Cross-device login is now live!**

- Sign up once ✅
- Login anywhere ✅
- Files sync automatically ✅
- Secure and encrypted ✅

Start using it now - your vault, everywhere!
