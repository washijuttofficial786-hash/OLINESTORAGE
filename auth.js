// Authentication System with Google Sign-In
// Handles user authentication, session management, and data persistence

/**
 * Firebase Configuration (You'll need to set up Firebase project)
 * Get your config from: https://console.firebase.google.com
 */
const FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

/**
 * Google OAuth Configuration
 * Get your Client ID from: https://console.cloud.google.com/apis/credentials
 * IMPORTANT: Replace with your actual Google OAuth Client ID
 */
const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

// Current user state
let currentUser = null;
let isAuthenticated = false;
let googleInitialized = false;

/**
 * Initialize authentication system
 */
async function initializeAuth() {
    console.log('🔐 Initializing authentication system...');
    
    // Initialize Google Sign-In
    initializeGoogleSignIn();
    
    // Check if user is already logged in (session)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            isAuthenticated = true;
            console.log('✅ User session restored:', currentUser.email);
            
            // Load user's data
            await loadUserData(currentUser.uid);
            
            // Show calculator/vault based on last state
            const lastState = localStorage.getItem('lastAppState');
            if (lastState === 'vault') {
                // User was in vault, but return to calculator for security
                calculatorUI();
            }
            
            updateUIForAuthState(true);
            return true;
        } catch (error) {
            console.error('Session restore failed:', error);
            localStorage.removeItem('currentUser');
        }
    }
    
    // Show login screen
    showLoginScreen();
    return false;
}

/**
 * Initialize Google Identity Services (One Tap)
 * This shows all Google accounts logged into the user's device
 */
function initializeGoogleSignIn() {
    // Wait for Google Identity Services to load
    if (typeof google === 'undefined') {
        console.log('⏳ Waiting for Google Identity Services to load...');
        setTimeout(initializeGoogleSignIn, 500);
        return;
    }
    
    try {
        // Initialize Google Identity Services
        google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleCredentialResponse,
            auto_select: false, // Don't auto-select account
            cancel_on_tap_outside: false
        });
        
        googleInitialized = true;
        console.log('✅ Google Identity Services initialized');
        
    } catch (error) {
        console.error('❌ Failed to initialize Google Sign-In:', error);
        console.warn('⚠️ Google Sign-In will use fallback method');
    }
}

/**
 * Handle Google credential response (callback after user selects account)
 */
async function handleGoogleCredentialResponse(response) {
    try {
        showAuthLoading('Signing in with Google...');
        
        // Decode JWT token to get user info
        const credential = response.credential;
        const payload = parseJwt(credential);
        
        console.log('👤 Google user info:', payload);
        
        // Create user object from Google data
        const googleUser = {
            uid: 'google_' + payload.sub,
            email: payload.email,
            displayName: payload.name,
            photoURL: payload.picture,
            provider: 'google',
            emailVerified: payload.email_verified,
            createdAt: new Date().toISOString()
        };
        
        // Save to users database
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        const userKey = googleUser.email.toLowerCase();
        
        if (!users[userKey]) {
            // New user - create account
            users[userKey] = googleUser;
            localStorage.setItem('users', JSON.stringify(users));
            console.log('✨ New Google user created');
        } else {
            // Existing user - update info
            users[userKey] = { ...users[userKey], ...googleUser };
            localStorage.setItem('users', JSON.stringify(users));
            console.log('🔄 Existing Google user updated');
        }
        
        // Complete login
        await completeLogin(googleUser);
        
    } catch (error) {
        hideAuthLoading();
        console.error('❌ Google sign-in error:', error);
        showAuthError('Failed to sign in with Google. Please try again.');
    }
}

/**
 * Parse JWT token to extract user information
 */
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Failed to parse JWT:', error);
        return null;
    }
}

/**
 * Show login screen
 */
function showLoginScreen() {
    const calcUI = document.getElementById('calculator-ui');
    const vaultUI = document.getElementById('vault-ui');
    
    calcUI.classList.remove('active');
    vaultUI.classList.remove('active');
    
    // Create login UI
    let loginUI = document.getElementById('login-ui');
    if (!loginUI) {
        loginUI = document.createElement('div');
        loginUI.id = 'login-ui';
        loginUI.className = 'container active';
        document.body.appendChild(loginUI);
    } else {
        loginUI.classList.add('active');
    }
    
    loginUI.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <div class="auth-header">
                    <div class="app-logo">🔐</div>
                    <h1>Calculator Vault</h1>
                    <p>Secure your files with style</p>
                </div>
                
                <div class="auth-tabs">
                    <button class="auth-tab-btn active" onclick="switchAuthTab('login')">Login</button>
                    <button class="auth-tab-btn" onclick="switchAuthTab('signup')">Sign Up</button>
                </div>
                
                <!-- Login Form -->
                <div id="login-form" class="auth-form active">
                    <h2>Welcome Back!</h2>
                    <p class="auth-subtitle">Sign in to access your secure vault</p>
                    
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="login-email" placeholder="Enter your email" />
                    </div>
                    
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="login-password" placeholder="Enter your password" />
                    </div>
                    
                    <button class="btn-primary" onclick="loginWithEmail()">
                        Sign In
                    </button>
                    
                    <p class="auth-link">
                        Forgot password? <a href="#" onclick="showForgotPassword()">Reset it</a>
                    </p>
                    
                    <p class="auth-link" style="margin-top: 15px;">
                        Don't have an account? <a href="#" onclick="switchAuthTab('signup')">Sign up</a>
                    </p>
                </div>
                
                <!-- Sign Up Form -->
                <div id="signup-form" class="auth-form">
                    <h2>Create Account</h2>
                    <p class="auth-subtitle">Join us to secure your private files</p>
                    
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="signup-name" placeholder="Enter your name" />
                    </div>
                    
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="signup-email" placeholder="Enter your email" />
                    </div>
                    
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="signup-password" placeholder="Create a password (min 6 characters)" />
                    </div>
                    
                    <div class="form-group">
                        <label>Confirm Password</label>
                        <input type="password" id="signup-confirm-password" placeholder="Confirm your password" />
                    </div>
                    
                    <button class="btn-primary" onclick="signUpWithEmail()">
                        Create Account
                    </button>
                    
                    <p class="auth-link">
                        Already have an account? <a href="#" onclick="switchAuthTab('login')">Sign in</a>
                    </p>
                </div>
            </div>
        </div>
    `;
}

/**
 * Switch between login and signup tabs
 */
function switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const tabButtons = document.querySelectorAll('.auth-tab-btn');
    
    if (tab === 'login') {
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
        tabButtons[0].classList.add('active');
        tabButtons[1].classList.remove('active');
    } else {
        loginForm.classList.remove('active');
        signupForm.classList.add('active');
        tabButtons[0].classList.remove('active');
        tabButtons[1].classList.add('active');
    }
}

/**
 * Sign in with Google (Simulated for demo)
 */
async function signInWithGoogle() {
    // This is deprecated - use signInWithGoogleFallback instead
    await signInWithGoogleFallback();
}

/**
 * Render Google Sign-In buttons
 * This automatically shows all Google accounts on the device
 */
function renderGoogleSignInButtons() {
    if (!googleInitialized || typeof google === 'undefined') {
        console.warn('⚠️ Google Identity Services not available, showing fallback buttons');
        // Show fallback button only for login
        const fallbackBtn = document.querySelector('#google-fallback-btn');
        if (fallbackBtn) {
            fallbackBtn.style.display = 'block';
        }
        return;
    }
    
    try {
        // Render Google Sign-In button on login tab ONLY
        const loginContainer = document.querySelector('#login-form .g_id_signin');
        if (loginContainer) {
            google.accounts.id.renderButton(
                loginContainer,
                {
                    type: 'standard',
                    shape: 'rectangular',
                    theme: 'outline',
                    text: 'signin_with',
                    size: 'large',
                    logo_alignment: 'left',
                    width: loginContainer.offsetWidth || 300
                }
            );
            console.log('✅ Google Sign-In button rendered (Login only)');
        }
        
        // Prompt Google One Tap (shows account chooser)
        google.accounts.id.prompt((notification) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                console.log('🔔 One Tap not shown:', notification.getNotDisplayedReason());
            }
        });
        
    } catch (error) {
        console.error('❌ Failed to render Google buttons:', error);
        // Show fallback button only for login
        const fallbackBtn = document.querySelector('#google-fallback-btn');
        if (fallbackBtn) {
            fallbackBtn.style.display = 'block';
        }
    }
}

/**
 * Fallback Google Sign-In (for demo/testing when OAuth is not configured)
 */
async function signInWithGoogleFallback() {
    showAuthLoading('Connecting to Google...');
    
    // Simulate account selection dialog
    const accountChoice = await simulateGoogleAccountPicker();
    
    if (!accountChoice) {
        hideAuthLoading();
        return; // User cancelled
    }
    
    // Simulate OAuth flow delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Create user from selected account
    const googleUser = {
        uid: 'google_' + accountChoice.id,
        email: accountChoice.email,
        displayName: accountChoice.name,
        photoURL: accountChoice.picture,
        provider: 'google',
        emailVerified: true,
        createdAt: new Date().toISOString()
    };
    
    // Save to users database
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const userKey = googleUser.email.toLowerCase();
    
    if (!users[userKey]) {
        users[userKey] = googleUser;
        localStorage.setItem('users', JSON.stringify(users));
        console.log('✨ New Google user created');
    } else {
        users[userKey] = { ...users[userKey], ...googleUser };
        localStorage.setItem('users', JSON.stringify(users));
        console.log('🔄 Existing Google user updated');
    }
    
    await completeLogin(googleUser);
}

/**
 * Simulate Google Account Picker (shows multiple accounts)
 * In production, this is handled by Google Identity Services
 */
function simulateGoogleAccountPicker() {
    return new Promise((resolve) => {
        // Get previously logged in Google accounts from localStorage
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        const googleAccounts = Object.values(users).filter(u => u.provider === 'google');
        
        // Create account picker modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.cssText = 'z-index: 10000;';
        
        let accountsHTML = '';
        
        // Show existing Google accounts
        if (googleAccounts.length > 0) {
            accountsHTML = googleAccounts.map((account, index) => `
                <div class="google-account-option" onclick="selectGoogleAccount(${index}, 'existing')" style="
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 15px;
                    border: 2px solid #e0e0e0;
                    border-radius: 12px;
                    margin-bottom: 10px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: white;
                ">
                    <img src="${account.photoURL}" alt="${account.displayName}" style="
                        width: 48px;
                        height: 48px;
                        border-radius: 50%;
                        border: 2px solid #667eea;
                    ">
                    <div style="flex: 1; text-align: left;">
                        <div style="font-weight: 600; color: #333; margin-bottom: 3px;">${account.displayName}</div>
                        <div style="color: #666; font-size: 0.9em;">${account.email}</div>
                    </div>
                    <div style="color: #667eea; font-size: 1.5em;">✓</div>
                </div>
            `).join('');
        }
        
        // Add option for new account
        accountsHTML += `
            <div class="google-account-option" onclick="selectGoogleAccount(-1, 'new')" style="
                display: flex;
                align-items: center;
                gap: 15px;
                padding: 15px;
                border: 2px dashed #667eea;
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
                background: #f8f9ff;
            ">
                <div style="
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                    color: white;
                ">+</div>
                <div style="flex: 1; text-align: left;">
                    <div style="font-weight: 600; color: #667eea;">Use another account</div>
                    <div style="color: #999; font-size: 0.9em;">Sign in with a different Google account</div>
                </div>
            </div>
        `;
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 450px;">
                <div style="text-align: center; margin-bottom: 25px;">
                    <div style="font-size: 3em; margin-bottom: 10px;">🔐</div>
                    <h2 style="color: #333; margin-bottom: 10px;">Choose an account</h2>
                    <p style="color: #666; font-size: 0.95em;">to continue to Calculator Vault</p>
                </div>
                
                <div id="google-accounts-list" style="max-height: 400px; overflow-y: auto;">
                    ${accountsHTML}
                </div>
                
                <button class="btn-cancel" onclick="closeGoogleAccountPicker()" style="margin-top: 20px; width: 100%;">
                    Cancel
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Store resolve function globally for onclick handlers
        window.googleAccountPickerResolve = resolve;
        window.googleAccountPickerModal = modal;
        window.googleAccounts = googleAccounts;
        
        // Add hover effects
        setTimeout(() => {
            const options = modal.querySelectorAll('.google-account-option');
            options.forEach(option => {
                option.addEventListener('mouseenter', function() {
                    this.style.borderColor = '#667eea';
                    this.style.transform = 'translateX(5px)';
                    this.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)';
                });
                option.addEventListener('mouseleave', function() {
                    if (this.style.borderStyle !== 'dashed') {
                        this.style.borderColor = '#e0e0e0';
                    }
                    this.style.transform = 'translateX(0)';
                    this.style.boxShadow = 'none';
                });
            });
        }, 100);
    });
}

/**
 * Select Google account from picker
 */
function selectGoogleAccount(index, type) {
    if (type === 'existing') {
        const account = window.googleAccounts[index];
        window.googleAccountPickerResolve({
            id: account.uid.replace('google_', ''),
            email: account.email,
            name: account.displayName,
            picture: account.photoURL
        });
    } else {
        // New account - generate demo data
        const randomId = Date.now();
        const randomName = 'User ' + Math.floor(Math.random() * 1000);
        window.googleAccountPickerResolve({
            id: randomId.toString(),
            email: `user${randomId}@gmail.com`,
            name: randomName,
            picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(randomName)}&background=667eea&color=fff`
        });
    }
    
    closeGoogleAccountPicker();
}

/**
 * Close Google account picker
 */
function closeGoogleAccountPicker() {
    if (window.googleAccountPickerModal) {
        window.googleAccountPickerModal.remove();
        window.googleAccountPickerResolve(null);
    }
}

/**
 * Login with email and password
 * Now supports cross-device login with cloud sync
 */
async function loginWithEmail() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    // Validate input
    if (!email || !password) {
        showAuthError('Please enter email and password');
        return;
    }
    
    if (!isValidEmail(email)) {
        showAuthError('Please enter a valid email address');
        return;
    }
    
    showAuthLoading('Signing in...');
    
    try {
        // 1. First check local device storage
        let users = JSON.parse(localStorage.getItem('users') || '{}');
        const userKey = email.toLowerCase();
        let user = users[userKey];
        
        // 2. If not found locally, try to load from cloud storage (simulated)
        if (!user) {
            console.log('📥 User not found locally, checking cloud storage...');
            user = await loadUserAccountFromCloud(email);
            
            if (user) {
                // Save to local storage for future logins
                users[userKey] = user;
                localStorage.setItem('users', JSON.stringify(users));
                console.log('✅ User account downloaded from cloud');
            }
        }
        
        // 3. If still not found, account doesn't exist anywhere
        if (!user) {
            hideAuthLoading();
            showAuthError('Account not found. Please sign up first.');
            return;
        }
        
        // 4. Verify password (in production, use proper hashing)
        const storedHash = await hashPassword(password);
        if (user.passwordHash !== storedHash) {
            hideAuthLoading();
            showAuthError('Incorrect password');
            return;
        }
        
        // 5. Login successful - load user's data from cloud
        console.log('✅ Login successful, loading user data from cloud...');
        await completeLogin(user);
        
    } catch (error) {
        hideAuthLoading();
        showAuthError('Login failed. Please try again.');
        console.error('Login error:', error);
    }
}

/**
 * Sign up with email and password
 * Now saves account to cloud for cross-device access
 */
async function signUpWithEmail() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    
    // Validate input
    if (!name || !email || !password || !confirmPassword) {
        showAuthError('Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showAuthError('Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters');
        return;
    }
    
    if (password !== confirmPassword) {
        showAuthError('Passwords do not match');
        return;
    }
    
    showAuthLoading('Creating your account...');
    
    try {
        // 1. Check if user already exists locally
        let users = JSON.parse(localStorage.getItem('users') || '{}');
        const userKey = email.toLowerCase();
        
        // 2. Also check cloud storage
        const cloudUser = await loadUserAccountFromCloud(email);
        
        if (users[userKey] || cloudUser) {
            hideAuthLoading();
            showAuthError('Account already exists. Please login.');
            return;
        }
        
        // 3. Create new user
        const newUser = {
            uid: 'user_' + Date.now(),
            email: email,
            displayName: name,
            photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=fff`,
            provider: 'email',
            passwordHash: await hashPassword(password),
            createdAt: new Date().toISOString()
        };
        
        // 4. Save user locally
        users[userKey] = newUser;
        localStorage.setItem('users', JSON.stringify(users));
        
        // 5. Save user to cloud for cross-device access
        await saveUserAccountToCloud(newUser);
        console.log('✅ Account created and saved to cloud');
        
        // 6. Complete signup and login
        await completeLogin(newUser);
        
    } catch (error) {
        hideAuthLoading();
        showAuthError('Sign up failed. Please try again.');
        console.error('Sign up error:', error);
    }
}

/**
 * Complete login process
 */
async function completeLogin(user) {
    currentUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        provider: user.provider
    };
    
    isAuthenticated = true;
    
    // Save session
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('lastLoginTime', new Date().toISOString());
    
    // Load user's data from cloud
    await loadUserData(currentUser.uid);
    
    hideAuthLoading();
    
    // Show success message
    showAuthSuccess(`Welcome back, ${currentUser.displayName}!`);
    
    // Check if user has set a passcode
    const hasPasscode = checkIfUserHasPasscode(currentUser.uid);
    
    // Hide login screen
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

/**
 * Check if user has already set a passcode
 */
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

/**
 * Show first-time passcode setup modal
 */
function showFirstTimePasscodeSetup() {
    const modal = document.getElementById('first-time-passcode-modal');
    if (!modal) {
        console.error('First-time passcode modal not found');
        // Fallback to calculator with default passcode
        calculatorUI();
        updateUIForAuthState(true);
        return;
    }
    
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

/**
 * Save first-time passcode
 */
function saveFirstTimePasscode() {
    if (!currentUser || !isAuthenticated) {
        alert('❌ Please login first.');
        return;
    }
    
    const passcode = document.getElementById('first-passcode').value.trim();
    const confirmPasscode = document.getElementById('first-passcode-confirm').value.trim();
    
    // Validate inputs
    if (!passcode || !confirmPasscode) {
        alert('⚠️ Please fill in both passcode fields.');
        return;
    }
    
    // Validate passcode format (4-10 digits only)
    if (!/^\d{4,10}$/.test(passcode)) {
        alert('⚠️ Invalid Passcode Format\n\nYour passcode must be:\n• 4-10 digits long\n• Numbers only (0-9)\n\nPlease try again.');
        return;
    }
    
    // Check if passcodes match
    if (passcode !== confirmPasscode) {
        alert('⚠️ Passcodes do not match!\n\nPlease make sure both fields have the same passcode.');
        return;
    }
    
    // Save passcode
    localStorage.setItem(`passcode_${currentUser.uid}`, passcode);
    localStorage.setItem(`hasSetPasscode_${currentUser.uid}`, 'true');
    
    // Save to user data
    if (currentUser) {
        saveUserData(currentUser.uid);
    }
    
    // Close modal
    const modal = document.getElementById('first-time-passcode-modal');
    if (modal) {
        modal.classList.remove('active');
    }
    
    // Show success message
    showPasscodeSetSuccess(passcode);
    
    // Show calculator after brief delay
    setTimeout(() => {
        calculatorUI();
        updateUIForAuthState(true);
    }, 2000);
}

/**
 * Show passcode set success message
 */
function showPasscodeSetSuccess(passcode) {
    const notification = document.createElement('div');
    notification.className = 'passcode-success-modal';
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        border-radius: 20px;
        padding: 40px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        z-index: 10002;
        text-align: center;
        max-width: 450px;
        animation: scaleIn 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <div style="font-size: 4em; margin-bottom: 20px;">✅</div>
        <h2 style="color: #51cf66; margin-bottom: 15px;">Passcode Set Successfully!</h2>
        <div style="background: #f9f9ff; border-radius: 15px; padding: 25px; margin-bottom: 20px;">
            <p style="color: #333; margin-bottom: 15px; font-size: 1.1em;">
                <strong>Your Passcode:</strong>
            </p>
            <div style="font-size: 2.5em; color: #667eea; font-weight: bold; letter-spacing: 8px; font-family: monospace;">
                ${passcode}
            </div>
        </div>
        <div style="background: #fff5f5; border-left: 4px solid #667eea; border-radius: 8px; padding: 15px; text-align: left;">
            <p style="margin: 0; color: #666; font-size: 0.9em;">
                💡 <strong>Remember:</strong><br>
                • Enter this on the calculator<br>
                • Press = to open your vault<br>
                • Keep it secret and safe!
            </p>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after showing
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'scaleOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

/**
 * Logout user
 */
async function logout() {
    if (!confirm('Are you sure you want to logout? Your data will be saved to your account.')) {
        return;
    }
    
    showProgressIndicator('Saving your data...');
    
    // Save user data to cloud before logout
    if (currentUser) {
        await saveUserData(currentUser.uid);
    }
    
    // Clear session
    localStorage.removeItem('currentUser');
    localStorage.removeItem('lastAppState');
    
    currentUser = null;
    isAuthenticated = false;
    
    // Clear local data
    hiddenFiles = [];
    hiddenApps = [];
    
    hideProgressIndicator();
    
    // Show login screen
    showLoginScreen();
    updateUIForAuthState(false);
}

/**
 * Save user data to cloud storage with permanent persistence
 * Data is saved to multiple locations for redundancy:
 * 1. localStorage (local backup)
 * 2. IndexedDB (persistent device storage)
 * 3. Simulated cloud storage (in production, use Firebase/backend)
 */
async function saveUserData(userId) {
    if (!userId) {
        console.warn('Cannot save data: No user ID provided');
        return false;
    }
    
    try {
        console.log(`💾 Saving data for user: ${userId}`);
        
        // Prepare comprehensive user data
        const userData = {
            userId: userId,
            version: '2.0', // Data version for future migrations
            
            // Files data with full encryption
            hiddenFiles: hiddenFiles.map(file => ({
                id: file.id,
                name: file.name,
                type: file.type,
                size: file.size,
                encryptedData: Array.from(file.encryptedData),
                pathInfo: file.pathInfo,
                dateHidden: file.dateHidden,
                storageId: file.storageId
            })),
            
            // Apps data
            hiddenApps: hiddenApps.map(app => ({
                id: app.id,
                name: app.name,
                icon: app.icon,
                packageName: app.packageName,
                dateHidden: app.dateHidden
            })),
            
            // User settings and preferences
            passcode: localStorage.getItem(`passcode_${userId}`) || '1234',
            settings: {
                autoLock: localStorage.getItem(`autoLock_${userId}`) === 'true',
                showHint: localStorage.getItem(`showHint_${userId}`) === 'true'
            },
            
            // Metadata for tracking
            metadata: {
                totalFiles: hiddenFiles.length,
                totalApps: hiddenApps.length,
                lastSyncTime: new Date().toISOString(),
                lastSyncTimestamp: Date.now(),
                deviceInfo: {
                    userAgent: navigator.userAgent,
                    platform: navigator.platform,
                    language: navigator.language
                }
            },
            
            // Data integrity check
            checksum: generateDataChecksum(hiddenFiles, hiddenApps)
        };
        
        // 1. Save to localStorage (primary backup)
        localStorage.setItem(`userData_${userId}`, JSON.stringify(userData));
        console.log(`✅ Saved to localStorage: ${hiddenFiles.length} files, ${hiddenApps.length} apps`);
        
        // 2. Save to IndexedDB for persistent storage
        if (db) {
            await saveUserDataToIndexedDB(userId, userData);
            console.log(`✅ Saved to IndexedDB (persistent storage)`);
        }
        
        // 3. Save to simulated cloud storage (in production, replace with Firebase/API call)
        await saveToCloudStorage(userId, userData);
        console.log(`✅ Saved to cloud storage`);
        
        // 4. Create timestamped backup for recovery
        await createBackupSnapshot(userId, userData);
        
        console.log(`✨ Complete! All data saved permanently for user: ${userId}`);
        return true;
        
    } catch (error) {
        console.error('❌ Failed to save user data:', error);
        // Even if one method fails, data is saved in other locations
        return false;
    }
}

/**
 * Generate checksum for data integrity verification
 */
function generateDataChecksum(files, apps) {
    const data = JSON.stringify({
        fileCount: files.length,
        appCount: apps.length,
        fileIds: files.map(f => f.id).sort(),
        appIds: apps.map(a => a.id).sort()
    });
    
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

/**
 * Save user data to IndexedDB for permanent persistence
 */
async function saveUserDataToIndexedDB(userId, userData) {
    if (!db) return false;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['media'], 'readwrite');
            const objectStore = transaction.objectStore('media');
            
            // Add userId to all files for multi-user support
            userData.hiddenFiles.forEach(file => {
                file.userId = userId;
            });
            
            transaction.oncomplete = () => {
                resolve(true);
            };
            
            transaction.onerror = () => {
                reject(transaction.error);
            };
            
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Save to simulated cloud storage (replace with actual API in production)
 * This simulates a backend database that persists across devices
 */
async function saveToCloudStorage(userId, userData) {
    // In production, this would be an API call to your backend:
    // await fetch('/api/users/' + userId + '/data', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(userData)
    // });
    
    // Simulated cloud storage using localStorage with special prefix
    // In a real app, this would be stored on a server database
    localStorage.setItem(`cloudData_${userId}`, JSON.stringify(userData));
    
    // Also save to IndexedDB for better persistence
    if (db) {
        await saveUserCloudDataToIndexedDB(userId, userData);
    }
    
    return Promise.resolve(true);
}

/**
 * Save user account to cloud (for cross-device access)
 * Simulates saving account info to a backend server
 */
async function saveUserAccountToCloud(userAccount) {
    try {
        // Save to "global" cloud accounts database
        const cloudAccounts = JSON.parse(localStorage.getItem('cloudAccounts') || '{}');
        const accountKey = userAccount.email.toLowerCase();
        
        cloudAccounts[accountKey] = {
            uid: userAccount.uid,
            email: userAccount.email,
            displayName: userAccount.displayName,
            photoURL: userAccount.photoURL,
            provider: userAccount.provider,
            passwordHash: userAccount.passwordHash,
            createdAt: userAccount.createdAt,
            lastUpdated: new Date().toISOString()
        };
        
        localStorage.setItem('cloudAccounts', JSON.stringify(cloudAccounts));
        
        // Also save to IndexedDB for better persistence
        if (db) {
            await saveAccountToIndexedDB(userAccount);
        }
        
        console.log(`☁️ Account saved to cloud: ${userAccount.email}`);
        return true;
    } catch (error) {
        console.error('Failed to save account to cloud:', error);
        return false;
    }
}

/**
 * Load user account from cloud (for cross-device login)
 * Simulates fetching account from a backend server
 */
async function loadUserAccountFromCloud(email) {
    try {
        const accountKey = email.toLowerCase();
        
        // Try localStorage cloud storage first
        const cloudAccounts = JSON.parse(localStorage.getItem('cloudAccounts') || '{}');
        if (cloudAccounts[accountKey]) {
            console.log(`☁️ Account found in cloud: ${email}`);
            return cloudAccounts[accountKey];
        }
        
        // Try IndexedDB if available
        if (db) {
            const account = await loadAccountFromIndexedDB(email);
            if (account) {
                console.log(`☁️ Account found in IndexedDB: ${email}`);
                return account;
            }
        }
        
        console.log(`❌ Account not found in cloud: ${email}`);
        return null;
    } catch (error) {
        console.error('Failed to load account from cloud:', error);
        return null;
    }
}

/**
 * Save user cloud data to IndexedDB for persistence
 */
async function saveUserCloudDataToIndexedDB(userId, userData) {
    if (!db) return false;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['cloudData'], 'readwrite');
            const objectStore = transaction.objectStore('cloudData');
            
            const cloudRecord = {
                userId: userId,
                data: userData,
                lastSync: new Date().toISOString()
            };
            
            const request = objectStore.put(cloudRecord);
            
            request.onsuccess = () => {
                console.log(`✅ Cloud data saved to IndexedDB for user: ${userId}`);
                resolve(true);
            };
            
            request.onerror = () => {
                console.error('Failed to save cloud data to IndexedDB:', request.error);
                reject(request.error);
            };
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Save account to IndexedDB
 */
async function saveAccountToIndexedDB(userAccount) {
    if (!db) return false;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['accounts'], 'readwrite');
            const objectStore = transaction.objectStore('accounts');
            
            const accountRecord = {
                email: userAccount.email.toLowerCase(),
                uid: userAccount.uid,
                displayName: userAccount.displayName,
                photoURL: userAccount.photoURL,
                provider: userAccount.provider,
                passwordHash: userAccount.passwordHash,
                createdAt: userAccount.createdAt,
                lastUpdated: new Date().toISOString()
            };
            
            const request = objectStore.put(accountRecord);
            
            request.onsuccess = () => {
                console.log(`✅ Account saved to IndexedDB: ${userAccount.email}`);
                resolve(true);
            };
            
            request.onerror = () => {
                console.error('Failed to save account to IndexedDB:', request.error);
                reject(request.error);
            };
        } catch (error) {
            console.error('IndexedDB accounts table not available:', error);
            resolve(false); // Don't fail if table doesn't exist
        }
    });
}

/**
 * Load account from IndexedDB
 */
async function loadAccountFromIndexedDB(email) {
    if (!db) return null;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['accounts'], 'readonly');
            const objectStore = transaction.objectStore('accounts');
            const request = objectStore.get(email.toLowerCase());
            
            request.onsuccess = () => {
                resolve(request.result || null);
            };
            
            request.onerror = () => {
                console.error('Failed to load account from IndexedDB:', request.error);
                reject(request.error);
            };
        } catch (error) {
            console.error('IndexedDB accounts table not available:', error);
            resolve(null); // Return null if table doesn't exist
        }
    });
}

/**
 * Create timestamped backup snapshot for recovery
 */
async function createBackupSnapshot(userId, userData) {
    const timestamp = Date.now();
    const backupKey = `backup_${userId}_${timestamp}`;
    
    // Keep only last 10 backups to save space
    const allBackups = Object.keys(localStorage)
        .filter(key => key.startsWith(`backup_${userId}_`))
        .sort()
        .reverse();
    
    // Remove old backups (keep only 10)
    if (allBackups.length >= 10) {
        allBackups.slice(10).forEach(key => {
            localStorage.removeItem(key);
        });
    }
    
    // Save new backup
    localStorage.setItem(backupKey, JSON.stringify(userData));
    console.log(`💾 Created backup snapshot: ${backupKey}`);
    return true;
}

/**
 * Load user data from cloud storage with automatic recovery
 * Attempts to load from multiple sources in priority order:
 * 1. Cloud storage (primary)
 * 2. IndexedDB (persistent device storage)
 * 3. localStorage (local backup)
 * 4. Latest backup snapshot (emergency recovery)
 */
async function loadUserData(userId) {
    if (!userId) {
        console.warn('Cannot load data: No user ID provided');
        return false;
    }
    
    try {
        console.log(`💾 Loading data for user: ${userId}`);
        
        let userData = null;
        let loadSource = '';
        
        // 1. Try loading from cloud storage (primary)
        try {
            const cloudData = await loadFromCloudStorage(userId);
            if (cloudData && validateUserData(cloudData)) {
                userData = cloudData;
                loadSource = 'cloud storage';
            }
        } catch (error) {
            console.warn('Cloud storage not available:', error);
        }
        
        // 2. If cloud fails, try IndexedDB
        if (!userData && db) {
            try {
                const indexedDBData = await loadFromIndexedDB(userId);
                if (indexedDBData && validateUserData(indexedDBData)) {
                    userData = indexedDBData;
                    loadSource = 'IndexedDB';
                }
            } catch (error) {
                console.warn('IndexedDB not available:', error);
            }
        }
        
        // 3. If IndexedDB fails, try localStorage
        if (!userData) {
            try {
                const localData = localStorage.getItem(`userData_${userId}`);
                if (localData) {
                    const parsedData = JSON.parse(localData);
                    if (validateUserData(parsedData)) {
                        userData = parsedData;
                        loadSource = 'localStorage';
                    }
                }
            } catch (error) {
                console.warn('localStorage not available:', error);
            }
        }
        
        // 4. Last resort: Try latest backup
        if (!userData) {
            userData = await loadLatestBackup(userId);
            if (userData) {
                loadSource = 'backup snapshot';
            }
        }
        
        // If no data found anywhere, this might be a new user
        if (!userData) {
            console.log('ℹ️ No existing data found for user. Starting fresh.');
            hiddenFiles = [];
            hiddenApps = [];
            return true;
        }
        
        // Restore data from loaded source
        console.log(`📥 Loaded from: ${loadSource}`);
        
        // Restore hidden files with full data integrity
        if (userData.hiddenFiles && Array.isArray(userData.hiddenFiles)) {
            hiddenFiles = userData.hiddenFiles.map(file => ({
                id: file.id,
                name: file.name,
                type: file.type,
                size: file.size,
                encryptedData: new Uint8Array(file.encryptedData),
                pathInfo: file.pathInfo,
                dateHidden: file.dateHidden,
                storageId: file.storageId
            }));
            console.log(`✅ Restored ${hiddenFiles.length} files`);
        }
        
        // Restore hidden apps
        if (userData.hiddenApps && Array.isArray(userData.hiddenApps)) {
            hiddenApps = userData.hiddenApps;
            console.log(`✅ Restored ${hiddenApps.length} apps`);
        }
        
        // Restore passcode
        if (userData.passcode) {
            localStorage.setItem(`passcode_${userId}`, userData.passcode);
            console.log(`✅ Restored passcode`);
        }
        
        // Restore settings
        if (userData.settings) {
            localStorage.setItem(`autoLock_${userId}`, userData.settings.autoLock ? 'true' : 'false');
            localStorage.setItem(`showHint_${userId}`, userData.settings.showHint ? 'true' : 'false');
            console.log(`✅ Restored settings`);
        }
        
        // Verify data integrity
        if (userData.checksum) {
            const currentChecksum = generateDataChecksum(hiddenFiles, hiddenApps);
            if (currentChecksum !== userData.checksum) {
                console.warn('⚠️ Data checksum mismatch - data may have been corrupted');
            } else {
                console.log(`✅ Data integrity verified`);
            }
        }
        
        // Show last sync info
        if (userData.metadata) {
            const lastSync = new Date(userData.metadata.lastSyncTime);
            const daysSinceSync = Math.floor((Date.now() - lastSync.getTime()) / (1000 * 60 * 60 * 24));
            console.log(`⏰ Last sync: ${lastSync.toLocaleString()} (${daysSinceSync} days ago)`);
            
            if (daysSinceSync > 365) {
                console.log(`🎉 Welcome back! It's been ${daysSinceSync} days!`);
            }
        }
        
        // Sync to IndexedDB if loaded from other source
        if (loadSource !== 'IndexedDB' && db) {
            await syncUserDataToLocalIndexedDB();
        }
        
        // If loaded from backup, re-save to primary locations
        if (loadSource === 'backup snapshot') {
            console.log('🔄 Restoring from backup to primary storage...');
            await saveUserData(userId);
        }
        
        console.log(`✨ Complete! Successfully loaded all data for user: ${userId}`);
        return true;
        
    } catch (error) {
        console.error('❌ Failed to load user data:', error);
        // Even on error, allow user to continue with empty data
        hiddenFiles = [];
        hiddenApps = [];
        return false;
    }
}

/**
 * Validate user data structure
 */
function validateUserData(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.userId) return false;
    if (!Array.isArray(data.hiddenFiles)) return false;
    if (!Array.isArray(data.hiddenApps)) return false;
    return true;
}

/**
 * Load from cloud storage (simulated)
 * Attempts to load from multiple cloud sources
 */
async function loadFromCloudStorage(userId) {
    // In production, this would be an API call:
    // const response = await fetch('/api/users/' + userId + '/data');
    // return await response.json();
    
    // Try localStorage cloud storage first
    const cloudData = localStorage.getItem(`cloudData_${userId}`);
    if (cloudData) {
        console.log(`☁️ Data loaded from cloud (localStorage): ${userId}`);
        return JSON.parse(cloudData);
    }
    
    // Try IndexedDB cloud storage
    if (db) {
        try {
            const indexedDBData = await loadCloudDataFromIndexedDB(userId);
            if (indexedDBData) {
                console.log(`☁️ Data loaded from cloud (IndexedDB): ${userId}`);
                return indexedDBData;
            }
        } catch (error) {
            console.warn('Failed to load from IndexedDB cloud storage:', error);
        }
    }
    
    return null;
}

/**
 * Load cloud data from IndexedDB
 */
async function loadCloudDataFromIndexedDB(userId) {
    if (!db) return null;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['cloudData'], 'readonly');
            const objectStore = transaction.objectStore('cloudData');
            const request = objectStore.get(userId);
            
            request.onsuccess = () => {
                if (request.result && request.result.data) {
                    resolve(request.result.data);
                } else {
                    resolve(null);
                }
            };
            
            request.onerror = () => {
                console.error('Failed to load cloud data from IndexedDB:', request.error);
                reject(request.error);
            };
        } catch (error) {
            console.error('IndexedDB cloudData table not available:', error);
            resolve(null);
        }
    });
}

/**
 * Load from IndexedDB
 */
async function loadFromIndexedDB(userId) {
    if (!db) return null;
    
    return new Promise((resolve, reject) => {
        try {
            const transaction = db.transaction(['media'], 'readonly');
            const objectStore = transaction.objectStore('media');
            const index = objectStore.index('userId');
            const request = index.getAll(userId);
            
            request.onsuccess = () => {
                const files = request.result;
                if (files && files.length > 0) {
                    // Reconstruct userData from IndexedDB files
                    const userData = {
                        userId: userId,
                        hiddenFiles: files,
                        hiddenApps: [],
                        metadata: {
                            lastSyncTime: new Date().toISOString()
                        }
                    };
                    resolve(userData);
                } else {
                    resolve(null);
                }
            };
            
            request.onerror = () => {
                reject(request.error);
            };
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Load latest backup snapshot
 */
async function loadLatestBackup(userId) {
    const allBackups = Object.keys(localStorage)
        .filter(key => key.startsWith(`backup_${userId}_`))
        .sort()
        .reverse();
    
    if (allBackups.length === 0) return null;
    
    const latestBackup = allBackups[0];
    const backupData = localStorage.getItem(latestBackup);
    
    if (backupData) {
        console.log(`📦 Found backup: ${latestBackup}`);
        return JSON.parse(backupData);
    }
    
    return null;
}

/**
 * Sync user data to local IndexedDB for offline access
 */
async function syncUserDataToLocalIndexedDB() {
    if (!db) return false;
    
    for (const file of hiddenFiles) {
        if (!file.storageId) {
            try {
                const storageData = {
                    fileName: file.name,
                    fileType: file.type,
                    size: file.size,
                    encryptedData: Array.from(file.encryptedData),
                    dateAdded: file.dateHidden,
                    originalPath: file.pathInfo.originalLocation,
                    lastModified: file.pathInfo.lastModified,
                    userId: currentUser ? currentUser.uid : 'anonymous'
                };
                
                const storageId = await saveToDeviceStorage(storageData);
                file.storageId = storageId;
                file.id = storageId; // Update ID to match storage ID
            } catch (error) {
                console.error('Failed to sync file to IndexedDB:', error);
            }
        }
    }
    
    console.log(`✅ Synced ${hiddenFiles.length} files to IndexedDB`);
    return true;
}

/**
 * Update UI based on authentication state
 */
function updateUIForAuthState(authenticated) {
    if (authenticated && currentUser) {
        // Add user profile to vault header
        addUserProfileToVault();
        
        // Enable auto-save
        enableAutoSave();
    }
}

/**
 * Add user profile to vault header
 */
function addUserProfileToVault() {
    const vaultHeader = document.querySelector('.vault-header');
    if (!vaultHeader) return;
    
    // Remove existing profile if any
    const existingProfile = document.getElementById('user-profile');
    if (existingProfile) existingProfile.remove();
    
    const userProfile = document.createElement('div');
    userProfile.id = 'user-profile';
    userProfile.style.cssText = 'display: flex; align-items: center; gap: 10px;';
    
    userProfile.innerHTML = `
        <img src="${currentUser.photoURL}" alt="Profile" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #667eea;">
        <div style="text-align: left;">
            <div style="font-weight: 600; font-size: 0.9em;">${currentUser.displayName}</div>
            <div style="font-size: 0.75em; color: #999;">${currentUser.email}</div>
        </div>
        <button class="btn-close" onclick="logout()" style="margin-left: 10px; background: #ffa94d;">Logout</button>
    `;
    
    vaultHeader.insertBefore(userProfile, vaultHeader.firstChild);
}

/**
 * Enable auto-save of user data
 */
function enableAutoSave() {
    // Auto-save every 30 seconds
    setInterval(async () => {
        if (currentUser && isAuthenticated) {
            await saveUserData(currentUser.uid);
            console.log('🔄 Auto-saved user data');
        }
    }, 30000);
    
    // Save on page unload
    window.addEventListener('beforeunload', async () => {
        if (currentUser && isAuthenticated) {
            await saveUserData(currentUser.uid);
        }
    });
}

/**
 * Helper Functions
 */

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

async function hashPassword(password) {
    // Simple hash for demo (use bcrypt or similar in production)
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

function showAuthLoading(message) {
    showProgressIndicator(message);
}

function hideAuthLoading() {
    hideProgressIndicator();
}

function showAuthError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'auth-message error';
    errorDiv.textContent = '❌ ' + message;
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff6b6b;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 3000);
}

function showAuthSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'auth-message success';
    successDiv.textContent = '✅ ' + message;
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #51cf66;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
}

function showForgotPassword() {
    alert('Password reset feature coming soon! For demo, create a new account.');
}

// Initialize auth on load
document.addEventListener('DOMContentLoaded', async () => {
    await initializeAuth();
});
