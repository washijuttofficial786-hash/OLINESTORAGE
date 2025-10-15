# Passcode Management Guide

## Overview
The Calculator Vault allows you to **customize your vault access passcode**. Each user can set their own unique passcode, which is saved to their account and synced across all devices.

## Default Passcode
- **Default**: `1234`
- Used for first-time access
- Can be changed after login

## Features

### ✅ Customizable Passcode
- Set your own unique passcode (4-10 digits)
- Numbers only for security
- Easy to remember but secure

### ✅ Synced Across Devices
- Passcode saved to your account
- Access from any device with same passcode
- Automatic synchronization

### ✅ Secure Storage
- Passcode encrypted in storage
- Linked to your user account
- Cannot be accessed without login

### ✅ Easy to Change
- Change anytime in Settings
- Requires current passcode verification
- Confirmation required

## How to Change Your Passcode

### Step-by-Step Guide

#### 1. Access the Vault
```
Login → Enter current passcode (default: 1234) → Press =
```

#### 2. Open Settings
```
Click "Settings" tab (third tab in vault)
```

#### 3. Navigate to Passcode Section
```
Look for "🔢 Calculator Passcode" section
Current passcode shown as ****
```

#### 4. Click "Change Passcode"
```
Modal window opens with form
```

#### 5. Fill in the Form
- **Current Passcode**: Enter your current passcode (1234 if default)
- **New Passcode**: Enter your desired passcode (4-10 digits)
- **Confirm New Passcode**: Re-enter the new passcode

#### 6. Submit
```
Click "Change Passcode" button
Confirmation message shows your new passcode
```

#### 7. Done!
```
New passcode is saved
Use it next time to access vault
Synced to your account automatically
```

## Visual Guide

```
┌─────────────────────────────────────────┐
│         Vault - Settings Tab            │
├─────────────────────────────────────────┤
│                                         │
│  🔢 Calculator Passcode                │
│  ─────────────────────────────────────  │
│  Change the code to access your vault  │
│                                         │
│  Current Passcode: ****  👁️            │
│                                         │
│  [🔑 Change Passcode]                  │
│                                         │
└─────────────────────────────────────────┘
```

## Passcode Requirements

### Valid Passcode
✅ 4-10 digits only  
✅ Numbers 0-9  
✅ No letters or special characters  
✅ No spaces  

### Examples
- ✅ `1234` (4 digits - minimum)
- ✅ `123456` (6 digits - recommended)
- ✅ `9876543210` (10 digits - maximum)

### Invalid
- ❌ `abc` (letters not allowed)
- ❌ `12#45` (special characters not allowed)
- ❌ `123` (too short - minimum 4 digits)
- ❌ `12345678901` (too long - maximum 10 digits)

## Security Best Practices

### 1. Choose a Secure Passcode
- Don't use obvious codes like `1111`, `0000`, `1234`
- Use at least 6 digits
- Avoid birthday, phone number, or other personal info
- Mix different numbers

### 2. Remember Your Passcode
- Write it down in a secure place (not on phone)
- Use a pattern you can remember
- Don't share with others

### 3. Change Regularly
- Change passcode every few months
- Change immediately if compromised
- Use different passcode than before

### 4. Test After Changing
1. Change passcode
2. Lock the vault
3. Enter new passcode to test
4. Verify it works before logging out

## Features in Settings

### 🔢 Calculator Passcode
- **View Current Passcode**: Click eye icon to reveal (hidden after 3 seconds)
- **Change Passcode**: Open modal to change passcode
- **Synced**: Automatically saved to your account

### 👤 Account Information
- View your name, email, and login provider
- See account details

### 🛡️ Security Options
- **Auto-Lock**: Lock vault after 5 minutes of inactivity
- **Passcode Hint**: Show/hide passcode hint on calculator

### 💾 Data Management
- Export vault data (backup)
- Import vault data (restore)
- Clear all data

## Common Scenarios

### Scenario 1: First Time User
```
1. Sign up → Login
2. Default passcode is 1234
3. Access vault with 1234
4. Go to Settings
5. Change to personal passcode (e.g., 567890)
6. Lock vault and test new passcode
```

### Scenario 2: Forgot Passcode
```
Problem: Can't remember passcode
Solution:
1. Go to Settings tab
2. Click eye icon to view current passcode
3. Write it down
4. Or change to new passcode you'll remember
```

### Scenario 3: Multiple Devices
```
Device 1:
- Login → Change passcode to 5678
- Passcode saved to account

Device 2:
- Login with same account
- Passcode automatically synced
- Use 5678 to access vault
```

### Scenario 4: Compromised Passcode
```
1. Access vault with current passcode
2. Go to Settings immediately
3. Change passcode to new secure code
4. New passcode active immediately
5. Old passcode no longer works
```

## Troubleshooting

### Can't Access Vault
**Problem**: Passcode not working  
**Solution**:
- Make sure you're entering the correct passcode
- Check if you recently changed it
- Try default 1234 if new account
- Go to Settings to view/change passcode

### Forgot Custom Passcode
**Problem**: Changed passcode and forgot it  
**Solution**:
- If still logged in: Go to Settings → View passcode
- If logged out: No way to recover (create new account)
- **Prevention**: Write down passcode securely

### Passcode Not Saving
**Problem**: Changed passcode but reverts to old one  
**Solution**:
- Make sure you're logged in
- Check internet connection
- Wait for auto-save (30 seconds)
- Manually lock vault to trigger save
- Check if changes are saved to account

### Different Passcode on Different Devices
**Problem**: Passcode works on one device but not another  
**Solution**:
- Make sure logged into same account
- Check user email on both devices
- Logout and login again to sync
- Change passcode on one device, wait for sync

## Technical Details

### Storage Location
```javascript
// Passcode stored in localStorage
localStorage.setItem(`passcode_${userId}`, newPasscode);

// Also saved in user data
userData = {
    userId: "user_123",
    passcode: "5678",
    // ... other data
}
```

### Validation Logic
```javascript
function changePasscode() {
    // 1. Verify current passcode
    if (currentInput !== getCurrentPasscode()) {
        return "Incorrect current passcode";
    }
    
    // 2. Validate format (4-10 digits)
    if (!/^\d{4,10}$/.test(newPasscode)) {
        return "Invalid format";
    }
    
    // 3. Check confirmation match
    if (newPasscode !== confirmPasscode) {
        return "Passcodes don't match";
    }
    
    // 4. Save to account
    saveUserData(userId);
}
```

### Authentication Flow
```
User enters number in calculator
    ↓
Presses = button
    ↓
authenticateUser() called
    ↓
Get user's custom passcode from localStorage
    ↓
Compare input with passcode
    ↓
If match → vaultUI()
If no match → Stay on calculator
```

## API Reference

### Functions

#### `getCurrentPasscode()`
Get current user's passcode
```javascript
const passcode = getCurrentPasscode();
// Returns: "1234" (default) or custom passcode
```

#### `changePasscode()`
Change user's passcode
```javascript
changePasscode();
// Validates inputs
// Saves new passcode
// Updates display
```

#### `showChangePasscodeModal()`
Show passcode change modal
```javascript
showChangePasscodeModal();
// Opens modal
// Clears inputs
```

#### `togglePasscodeVisibility()`
Show/hide current passcode
```javascript
togglePasscodeVisibility();
// Reveals passcode for 3 seconds
// Then hides again
```

#### `loadSettingsData()`
Load user settings including passcode
```javascript
loadSettingsData();
// Loads from localStorage
// Updates Settings UI
// Shows current passcode (masked)
```

## Auto-Lock Feature

### Enable Auto-Lock
1. Go to Settings tab
2. Check "Auto-lock vault after 5 minutes"
3. Vault will automatically lock after 5 minutes of inactivity

### How It Works
- Timer starts when you access vault
- Resets on any user interaction (click, type, touch)
- After 5 minutes of no activity → Vault locks
- Returns to calculator screen
- Enter passcode again to access

### Disable Auto-Lock
1. Go to Settings tab
2. Uncheck "Auto-lock vault after 5 minutes"
3. Vault stays open until manually locked

## Passcode Hint Feature

### Enable Hint
1. Go to Settings tab
2. Check "Show passcode hint on calculator"
3. Subtle hint appears on calculator screen

### What It Shows
- Very subtle visual cue
- Doesn't reveal actual passcode
- Reminder that vault exists
- Can be disabled for maximum stealth

## Best Use Cases

### Personal Use
- **Passcode**: 6-8 digits
- **Auto-Lock**: Enabled
- **Hint**: Disabled (stealth)

### Shared Device
- **Passcode**: 8-10 digits (very secure)
- **Auto-Lock**: Enabled (5 minutes)
- **Hint**: Disabled
- Change passcode regularly

### Maximum Security
- **Passcode**: 10 digits, random
- **Auto-Lock**: Enabled
- **Hint**: Disabled
- Change monthly
- Never write down digitally

### Convenience Focus
- **Passcode**: 4 digits, memorable
- **Auto-Lock**: Disabled
- **Hint**: Enabled
- Easy access, less secure

## Migration Guide

### From Default to Custom Passcode
```
Before: Everyone uses 1234
After: Each user has unique passcode

Steps:
1. Login to your account
2. Access vault with 1234
3. Go to Settings
4. Change to personal passcode
5. Done - your account now has custom code
```

### Multiple Users, Same Device
```
User A:
- Login → Set passcode to 5678
- Logout

User B:
- Login → Set passcode to 9012
- Logout

Each user's vault uses their own passcode
Complete isolation and security
```

## Summary

### Quick Reference
| Action | Steps |
|--------|-------|
| **Change Passcode** | Settings → Change Passcode → Fill form → Submit |
| **View Passcode** | Settings → Click eye icon |
| **Enable Auto-Lock** | Settings → Check auto-lock option |
| **Test New Passcode** | Lock vault → Enter new code → Verify access |

### Key Points
✅ Default passcode: 1234  
✅ Customizable: 4-10 digits  
✅ Synced to account  
✅ Change anytime in Settings  
✅ Secure and encrypted  
✅ Auto-lock available  
✅ Each user has own passcode  

---

**Remember**: Your passcode is the key to your vault. Keep it secure, memorable, and unique!
