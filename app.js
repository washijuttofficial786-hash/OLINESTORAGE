// Main Application Logic
// This file coordinates the overall application flow

/**
 * Application Flow:
 * 1. App Launch → calculatorUI() loads with normal calculator functions
 * 2. User enters secret passcode → authenticateUser() verifies
 * 3. If correct → vaultUI() displays hidden files/apps
 * 4. User can hide/restore files and apps
 * 5. Exit vault → return to calculatorUI()
 */

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Calculator Vault App Initialized');
    console.log('Please login to access your vault');
    
    // Auth system will initialize and show login or calculator
    // Don't auto-show calculator anymore - wait for auth
    
    // Add keyboard support
    addKeyboardSupport();
});

/**
 * Add keyboard support for calculator
 */
function addKeyboardSupport() {
    document.addEventListener('keydown', (event) => {
        const calcUI = document.getElementById('calculator-ui');
        
        // Only handle keys when calculator is visible
        if (!calcUI.classList.contains('active')) {
            return;
        }
        
        const key = event.key;
        
        // Numbers
        if (key >= '0' && key <= '9') {
            appendNumber(key);
            event.preventDefault();
        }
        
        // Operators
        if (key === '+' || key === '-' || key === '*' || key === '/') {
            appendOperator(key);
            event.preventDefault();
        }
        
        // Decimal point
        if (key === '.') {
            appendNumber('.');
            event.preventDefault();
        }
        
        // Equals or Enter
        if (key === '=' || key === 'Enter') {
            calculate();
            event.preventDefault();
        }
        
        // Clear
        if (key === 'c' || key === 'C' || key === 'Escape') {
            clearDisplay();
            event.preventDefault();
        }
        
        // Backspace
        if (key === 'Backspace') {
            deleteChar();
            event.preventDefault();
        }
    });
}

/**
 * Show welcome message
 */
function showWelcomeMessage() {
    // Don't show welcome if user is authenticated
    if (isAuthenticated) return;
    
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 9999;
        max-width: 300px;
        animation: slideIn 0.3s ease-out;
    `;
    
    message.innerHTML = `
        <h3 style="margin: 0 0 10px 0; color: #667eea;">🔒 Calculator Vault</h3>
        <p style="margin: 0; color: #666; font-size: 14px;">
            <strong>New!</strong> Sign up or login to save your data to the cloud. Access from any device!
        </p>
        <button onclick="this.parentElement.remove()" style="
            margin-top: 15px;
            padding: 8px 15px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            width: 100%;
        ">Got it!</button>
    `;
    
    document.body.appendChild(message);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (message.parentElement) {
            message.remove();
        }
    }, 10000);
}

// Add animation for welcome message
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

// Show welcome message after a brief delay
setTimeout(showWelcomeMessage, 1000);

/**
 * Export data (for backup)
 */
function exportData() {
    const data = {
        hiddenFiles: hiddenFiles.map(file => ({
            ...file,
            encryptedData: Array.from(file.encryptedData)
        })),
        hiddenApps: hiddenApps,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `vault_backup_${Date.now()}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
}

/**
 * Import data (for restore)
 */
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Restore files
                if (data.hiddenFiles) {
                    hiddenFiles = data.hiddenFiles.map(file => ({
                        ...file,
                        encryptedData: new Uint8Array(file.encryptedData)
                    }));
                }
                
                // Restore apps
                if (data.hiddenApps) {
                    hiddenApps = data.hiddenApps;
                }
                
                saveToStorage();
                listHiddenFiles();
                listHiddenApps();
                
                alert('Data imported successfully!');
            } catch (error) {
                console.error('Import error:', error);
                alert('Failed to import data. Invalid file format.');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

/**
 * Clear all vault data (with confirmation)
 */
function clearAllData() {
    if (confirm('Are you sure you want to delete all hidden files and apps? This cannot be undone!')) {
        if (confirm('This will permanently delete all data. Are you absolutely sure?')) {
            hiddenFiles = [];
            hiddenApps = [];
            saveToStorage();
            listHiddenFiles();
            listHiddenApps();
            alert('All vault data has been cleared.');
        }
    }
}

// Console commands for debugging (remove in production)
console.log('%c Calculator Vault App ', 'background: #667eea; color: white; font-size: 20px; padding: 10px;');
console.log('%c Authentication Required ', 'background: #51cf66; color: white; font-size: 14px; padding: 5px;');
console.log('%c Available Commands: ', 'background: #333; color: white; font-size: 12px; padding: 5px;');
console.log('  exportData() - Export vault data');
console.log('  importData() - Import vault data');
console.log('  clearAllData() - Clear all vault data');
console.log('  logout() - Logout current user');
