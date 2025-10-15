# 🔐 First-Time Passcode Setup Guide

## 📋 Overview

The First-Time Passcode Setup feature ensures that every new user sets a custom passcode immediately after their first login or signup. The calculator interface only appears once the user has set their personal passcode.

---

## ✨ Features

### 1. **Mandatory Passcode Setup**
- Appears automatically on first login/signup
- Cannot be skipped or dismissed
- User must set passcode before accessing vault

### 2. **User-Friendly Setup Flow**
- Clear instructions and visual guidance
- Real-time validation
- Confirmation field to prevent typos
- Success message with passcode reminder

### 3. **Passcode Requirements**
- 4-10 digits long (per project specification)
- Numbers only (0-9)
- Must match confirmation field

### 4. **Persistent Detection**
- Tracks if user has set custom passcode
- Remembers across sessions
- Syncs with account data

---

## 🚀 User Flow

### First-Time User Journey

```
User signs up/logs in
    ↓
Authentication successful
    ↓
Check: Has user set passcode?
    ↓
NO → Show passcode setup modal
    ↓
User enters passcode (4-10 digits)
    ↓
User confirms passcode
    ↓
Validate: Format & Match
    ↓
Save passcode to account
    ↓
Show success message with passcode
    ↓
Calculator interface appears
    ↓
User can access vault with their passcode
```

### Returning User Journey

```
User logs in
    ↓
Authentication successful
    ↓
Check: Has user set passcode?
    ↓
YES → Calculator interface appears directly
    ↓
User enters their passcode on calculator
    ↓
Press = to access vault
```

---

## 🎨 User Interface

### Passcode Setup Modal

```
╔═══════════════════════════════════════╗
║           🔐                          ║
║   Set Your Vault Passcode             ║
║   Choose a secret passcode to         ║
║   protect your vault                  ║
╠═══════════════════════════════════════╣
║                                       ║
║  💡 How it works: Enter this          ║
║  passcode on the calculator and       ║
║  press = to access your vault.        ║
║                                       ║
╠═══════════════════════════════════════╣
║  Create Your Passcode                 ║
║  ┌─────────────────────────────────┐  ║
║  │ Enter 4-10 digits               │  ║
║  └─────────────────────────────────┘  ║
║  • Must be 4-10 digits long           ║
║  • Use numbers only (0-9)             ║
║                                       ║
║  Confirm Your Passcode                ║
║  ┌─────────────────────────────────┐  ║
║  │ Re-enter passcode               │  ║
║  └─────────────────────────────────┘  ║
║                                       ║
╠═══════════════════════════════════════╣
║  ⚠️ Important: Remember this          ║
║  passcode! You'll need it to access   ║
║  your vault every time.               ║
╠═══════════════════════════════════════╣
║  [ 🔒 Set Passcode & Continue ]       ║
╚═══════════════════════════════════════╝
```

### Success Message

```
╔═══════════════════════════════════╗
║             ✅                    ║
║  Passcode Set Successfully!       ║
╠═══════════════════════════════════╣
║                                   ║
║      Your Passcode:               ║
║                                   ║
║        1  2  3  4  5              ║
║                                   ║
╠═══════════════════════════════════╣
║  💡 Remember:                     ║
║  • Enter this on the calculator   ║
║  • Press = to open your vault     ║
║  • Keep it secret and safe!       ║
╚═══════════════════════════════════╝
```

---

## 💻 Technical Implementation

### 1. Detection Logic

**Function: `checkIfUserHasPasscode(userId)`**

```javascript
function checkIfUserHasPasscode(userId) {
    const userPasscode = localStorage.getItem(`passcode_${userId}`);
    const hasSetPasscode = localStorage.getItem(`hasSetPasscode_${userId}`);
    
    // If user has explicitly set a passcode, return true
    if (hasSetPasscode === 'true') {
        return true;
    }
    
    // If no passcode record exists, this is first time
    if (!userPasscode) {
        return false;
    }
    
    // If passcode is default (1234) and not explicitly set, treat as first time
    if (userPasscode === '1234' && hasSetPasscode !== 'true') {
        return false;
    }
    
    return true;
}
```

**Storage Keys:**
- `passcode_${userId}` - The actual passcode
- `hasSetPasscode_${userId}` - Flag indicating user has set custom passcode

### 2. Modified Login Flow

**Function: `completeLogin(user)`**

```javascript
async function completeLogin(user) {
    // ... authentication code ...
    
    // Check if user has set a passcode
    const hasPasscode = checkIfUserHasPasscode(currentUser.uid);
    
    setTimeout(() => {
        const loginUI = document.getElementById('login-ui');
        if (loginUI) loginUI.classList.remove('active');
        
        if (!hasPasscode) {
            // First time user - show passcode setup
            showFirstTimePasscodeSetup();
        } else {
            // Existing user - show calculator
            calculatorUI();
            updateUIForAuthState(true);
        }
    }, 1500);
}
```

### 3. Passcode Setup Modal

**Function: `showFirstTimePasscodeSetup()`**

```javascript
function showFirstTimePasscodeSetup() {
    const modal = document.getElementById('first-time-passcode-modal');
    
    // Clear inputs
    document.getElementById('first-passcode').value = '';
    document.getElementById('first-passcode-confirm').value = '';
    
    // Show modal (non-dismissable)
    modal.classList.add('active');
    modal.style.pointerEvents = 'auto';
    
    // Focus on first input
    setTimeout(() => {
        document.getElementById('first-passcode').focus();
    }, 100);
}
```

### 4. Passcode Validation & Saving

**Function: `saveFirstTimePasscode()`**

```javascript
function saveFirstTimePasscode() {
    const passcode = document.getElementById('first-passcode').value.trim();
    const confirmPasscode = document.getElementById('first-passcode-confirm').value.trim();
    
    // Validate inputs
    if (!passcode || !confirmPasscode) {
        alert('⚠️ Please fill in both passcode fields.');
        return;
    }
    
    // Validate passcode format (4-10 digits only)
    if (!/^\d{4,10}$/.test(passcode)) {
        alert('⚠️ Invalid Passcode Format\n\nYour passcode must be:\n• 4-10 digits long\n• Numbers only (0-9)');
        return;
    }
    
    // Check if passcodes match
    if (passcode !== confirmPasscode) {
        alert('⚠️ Passcodes do not match!');
        return;
    }
    
    // Save passcode
    localStorage.setItem(`passcode_${currentUser.uid}`, passcode);
    localStorage.setItem(`hasSetPasscode_${currentUser.uid}`, 'true');
    
    // Save to user data
    saveUserData(currentUser.uid);
    
    // Show success & calculator
    showPasscodeSetSuccess(passcode);
    setTimeout(() => {
        calculatorUI();
        updateUIForAuthState(true);
    }, 2000);
}
```

---

## 🔒 Security Features

### 1. **Non-Dismissable Modal**
- Modal cannot be closed without setting passcode
- No "X" button or click-outside-to-close
- Ensures every user sets custom passcode

### 2. **Format Validation**
- Regex: `/^\d{4,10}$/`
- Only accepts 4-10 digit numbers
- Rejects letters, symbols, spaces

### 3. **Confirmation Matching**
- Requires re-entering passcode
- Prevents typo errors
- Both fields must match exactly

### 4. **Persistent Storage**
- Saved to localStorage
- Synced to account storage
- Included in backup snapshots

### 5. **Clear Visual Feedback**
- Success message shows passcode
- Displayed for 3 seconds
- Reminds user how to use it

---

## 📱 Responsive Design

### Mobile View (Portrait)

```
┌──────────────────────┐
│       🔐             │
│  Set Your Vault      │
│  Passcode            │
├──────────────────────┤
│                      │
│  💡 How it works...  │
│                      │
├──────────────────────┤
│  Create Passcode:    │
│  ┌────────────────┐  │
│  │ 4-10 digits    │  │
│  └────────────────┘  │
│                      │
│  Confirm:            │
│  ┌────────────────┐  │
│  │ Re-enter       │  │
│  └────────────────┘  │
│                      │
│  ⚠️ Remember it!     │
│                      │
│  [Set & Continue]    │
└──────────────────────┘
```

### Desktop View

```
┌─────────────────────────────────┐
│            🔐                   │
│   Set Your Vault Passcode       │
│   Choose a secret passcode to   │
│   protect your vault            │
├─────────────────────────────────┤
│  💡 How it works: Enter this    │
│  passcode on calculator...      │
├─────────────────────────────────┤
│  Create Your Passcode           │
│  ┌────────────────────────────┐ │
│  │ Enter 4-10 digits          │ │
│  └────────────────────────────┘ │
│  • Must be 4-10 digits long     │
│  • Use numbers only (0-9)       │
│                                 │
│  Confirm Your Passcode          │
│  ┌────────────────────────────┐ │
│  │ Re-enter passcode          │ │
│  └────────────────────────────┘ │
│                                 │
│  ⚠️ Important: Remember this    │
│  passcode!                      │
│                                 │
│  [🔒 Set Passcode & Continue]   │
└─────────────────────────────────┘
```

---

## 🎯 Use Cases

### Use Case 1: New User First Login

**Scenario**: Sarah signs up with Google for the first time

**Flow**:
1. Sarah clicks "Sign up with Google"
2. Selects her Google account
3. Authentication successful
4. **Passcode setup modal appears**
5. Sarah enters: 5678
6. Confirms: 5678
7. Clicks "Set Passcode & Continue"
8. Success message shows: "Your Passcode: 5678"
9. Calculator appears
10. Sarah enters 5678 and presses = to access vault

**Result**: Sarah now has a custom passcode and knows how to use it

### Use Case 2: Returning User

**Scenario**: John logs in after 2 months

**Flow**:
1. John enters email/password
2. Authentication successful
3. System checks: Has John set passcode? → Yes
4. **Calculator appears directly** (no setup modal)
5. John enters his passcode: 9876
6. Presses = to access vault

**Result**: Seamless login, no setup required

### Use Case 3: User Tries Invalid Passcode

**Scenario**: Lisa enters invalid format during setup

**Flow**:
1. Lisa enters: "abcd" (letters)
2. Confirms: "abcd"
3. Clicks "Set Passcode & Continue"
4. **Alert appears**: "Invalid Passcode Format. Must be 4-10 digits, numbers only"
5. Lisa tries again: "12345"
6. Confirms: "12345"
7. Success! ✅

**Result**: Validation ensures correct format

### Use Case 4: Passcodes Don't Match

**Scenario**: Mike makes a typo in confirmation

**Flow**:
1. Mike enters: "1234"
2. Confirms: "1235" (typo)
3. Clicks "Set Passcode & Continue"
4. **Alert appears**: "Passcodes do not match!"
5. Mike re-enters both fields correctly
6. Success! ✅

**Result**: Confirmation field prevents errors

---

## 🧪 Testing Checklist

### First-Time User Tests
- [x] New Google sign-up shows passcode modal
- [x] New email sign-up shows passcode modal
- [x] Modal cannot be dismissed without setting passcode
- [x] Modal appears after login success message
- [x] Calculator only shows after passcode is set

### Validation Tests
- [x] Rejects empty passcode
- [x] Rejects passcode with letters
- [x] Rejects passcode with symbols
- [x] Rejects passcode < 4 digits
- [x] Rejects passcode > 10 digits
- [x] Accepts valid 4-digit passcode
- [x] Accepts valid 10-digit passcode
- [x] Rejects mismatched confirmation
- [x] Accepts matching confirmation

### Returning User Tests
- [x] User with set passcode skips modal
- [x] Calculator appears directly for returning users
- [x] Custom passcode works in calculator
- [x] Passcode persists across sessions

### Storage Tests
- [x] Passcode saved to localStorage
- [x] hasSetPasscode flag saved
- [x] Passcode synced to account data
- [x] Passcode included in backups

### UI/UX Tests
- [x] Success message displays passcode
- [x] Success message auto-closes after 3s
- [x] Calculator appears after success message
- [x] Modal is centered on screen
- [x] Inputs are properly styled
- [x] Animations work smoothly
- [x] Responsive on mobile
- [x] Responsive on desktop

---

## 🐛 Troubleshooting

### Issue: Modal doesn't appear

**Cause**: Modal element not found or JavaScript error

**Solution**:
1. Check browser console for errors
2. Verify `first-time-passcode-modal` exists in HTML
3. Ensure auth.js is loaded properly
4. Clear cache and refresh

### Issue: "Set Passcode" button does nothing

**Cause**: JavaScript function not found

**Solution**:
1. Check if `saveFirstTimePasscode()` is defined
2. Look for console errors
3. Verify button onclick attribute is correct
4. Refresh page and try again

### Issue: Passcode not saving

**Cause**: localStorage blocked or error

**Solution**:
1. Check if localStorage is enabled in browser
2. Clear browser data and try again
3. Check console for storage errors
4. Try different browser

### Issue: Modal shows every time even after setting passcode

**Cause**: `hasSetPasscode` flag not being saved

**Solution**:
1. Manually set flag: `localStorage.setItem('hasSetPasscode_USERID', 'true')`
2. Check if `saveUserData()` is being called
3. Verify userId is correct
4. Clear all data and re-login

---

## 📊 Data Flow

### Storage Structure

```javascript
// localStorage keys per user
{
    "passcode_google_1234567890": "5678",           // The passcode
    "hasSetPasscode_google_1234567890": "true",     // Setup flag
    "currentUser": {...},                            // User session
    "userData_google_1234567890": {                 // Account data
        passcode: "5678",                            // Included here too
        hasSetPasscode: true,
        // ... other user data
    }
}
```

### Syncing Across Devices

**Device A (First Setup):**
1. User sets passcode: "5678"
2. Saved to localStorage
3. Synced to account storage
4. Included in cloud backup

**Device B (Login Later):**
1. User logs in
2. `loadUserData()` retrieves account data
3. Passcode "5678" loaded from cloud
4. `hasSetPasscode` flag set to true
5. Calculator appears (no setup modal)

---

## 🎨 Customization

### Change Passcode Requirements

In `saveFirstTimePasscode()` function:

```javascript
// Current: 4-10 digits
if (!/^\d{4,10}$/.test(passcode)) {
    // ...
}

// Change to 6-8 digits:
if (!/^\d{6,8}$/.test(passcode)) {
    alert('⚠️ Passcode must be 6-8 digits');
    return;
}

// Change to allow letters (alphanumeric):
if (!/^[a-zA-Z0-9]{4,10}$/.test(passcode)) {
    alert('⚠️ Passcode must be 4-10 alphanumeric characters');
    return;
}
```

### Change Success Message Duration

In `showPasscodeSetSuccess()` function:

```javascript
// Current: 3 seconds
setTimeout(() => {
    // ...
}, 3000);

// Change to 5 seconds:
setTimeout(() => {
    // ...
}, 5000);
```

### Add Skip Option (Not Recommended)

If you want to allow skipping:

```html
<!-- Add to modal -->
<button class="btn-secondary" onclick="skipPasscodeSetup()">
    Skip for Now
</button>
```

```javascript
function skipPasscodeSetup() {
    // Set default passcode
    localStorage.setItem(`passcode_${currentUser.uid}`, '1234');
    localStorage.setItem(`hasSetPasscode_${currentUser.uid}`, 'false');
    
    // Close modal and show calculator
    document.getElementById('first-time-passcode-modal').classList.remove('active');
    calculatorUI();
}
```

---

## 🔮 Future Enhancements

Potential improvements:
- [ ] Passcode strength meter
- [ ] Suggest strong passcodes
- [ ] Biometric setup option
- [ ] Recovery email for forgotten passcode
- [ ] Two-factor authentication
- [ ] Passcode hints (encrypted)
- [ ] Pattern lock option
- [ ] Face/fingerprint unlock

---

## ✨ Summary

The First-Time Passcode Setup feature ensures:

✅ **Every user sets a custom passcode** - No defaults allowed  
✅ **Seamless onboarding** - Clear, guided setup process  
✅ **Strong validation** - 4-10 digits, numbers only  
✅ **Error prevention** - Confirmation field catches typos  
✅ **One-time setup** - Only shows on first login  
✅ **Persistent tracking** - Remembers across sessions  
✅ **Professional UX** - Beautiful modal with animations  
✅ **Security-focused** - Non-dismissable until complete  

**Result**: Users have a personal, secure passcode from day one! 🔒
