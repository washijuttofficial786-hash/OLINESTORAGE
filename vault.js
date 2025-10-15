// Vault Management and File Operations
let hiddenFiles = [];
let hiddenApps = [];

/**
 * authenticateUser() - Verifies if entered number matches secret code
 * Default passcode is 1234
 */
function authenticateUser(input) {
    // Get user's custom passcode or use default
    let SECRET_PASSCODE = '1234';
    
    if (currentUser && isAuthenticated) {
        const userPasscode = localStorage.getItem(`passcode_${currentUser.uid}`);
        if (userPasscode) {
            SECRET_PASSCODE = userPasscode;
        }
    }
    
    // Remove any decimal points and spaces
    const cleanInput = input.replace(/\./g, '').trim();
    
    if (cleanInput === SECRET_PASSCODE) {
        // Successful authentication
        vaultUI();
    }
    // If not correct, continue showing calculator (do nothing)
}

/**
 * vaultUI() - Displays hidden files, media, and apps
 */
function vaultUI() {
    // Check if user is authenticated
    if (!isAuthenticated) {
        alert('Please login first to access the vault');
        showLoginScreen();
        return;
    }
    
    const calcUI = document.getElementById('calculator-ui');
    const vaultUI = document.getElementById('vault-ui');
    const loginUI = document.getElementById('login-ui');
    
    calcUI.classList.remove('active');
    if (loginUI) loginUI.classList.remove('active');
    vaultUI.classList.add('active');
    
    // Save last state
    localStorage.setItem('lastAppState', 'vault');
    
    // Update user profile in header
    if (currentUser) {
        addUserProfileToVault();
    }
    
    // Load hidden files
    listHiddenFiles();
    listHiddenApps();
}

/**
 * lockVault() - Returns to calculator UI
 */
function lockVault() {
    // Save user data before locking
    if (currentUser && isAuthenticated) {
        saveUserData(currentUser.uid);
    }
    
    localStorage.setItem('lastAppState', 'calculator');
    calculatorUI();
}

/**
 * Switch between tabs
 */
function switchTab(tabName) {
    const filesTab = document.getElementById('files-tab');
    const appsTab = document.getElementById('apps-tab');
    const settingsTab = document.getElementById('settings-tab');
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // Hide all tabs
    filesTab.classList.remove('active');
    appsTab.classList.remove('active');
    if (settingsTab) settingsTab.classList.remove('active');
    
    // Remove active from all buttons
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    if (tabName === 'files') {
        filesTab.classList.add('active');
        tabButtons[0].classList.add('active');
    } else if (tabName === 'apps') {
        appsTab.classList.add('active');
        tabButtons[1].classList.add('active');
    } else if (tabName === 'settings') {
        if (settingsTab) {
            settingsTab.classList.add('active');
            tabButtons[2].classList.add('active');
            loadSettingsData();
        }
    }
}

/**
 * importFile() - User selects files to hide
 */
function importFile() {
    const fileInput = document.getElementById('file-input');
    fileInput.click();
}

/**
 * Handle file selection with optimized batch processing
 */
async function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    const totalFiles = files.length;
    
    if (totalFiles === 0) return;
    
    // Show file selection confirmation
    showFileSelectionConfirmation(files);
    
    // Reset input immediately to allow re-uploading same files
    event.target.value = '';
    
    // Check storage capacity before proceeding
    if (typeof getItemCount === 'function') {
        try {
            const currentCount = await getItemCount();
            const maxItems = 1000; // From STORAGE_CONFIG
            const available = maxItems - currentCount;
            
            if (totalFiles > available) {
                alert(`⚠️ Storage Capacity Warning

You're trying to upload ${totalFiles} files, but only ${available} slots are available.

Current: ${currentCount}/${maxItems}

Please delete some files first or reduce the number of files.`);
                return;
            }
        } catch (error) {
            console.warn('Could not check storage capacity:', error);
        }
    }
    
    // Show enhanced progress indicator
    showEnhancedProgressIndicator(totalFiles);
    
    let successCount = 0;
    let failCount = 0;
    const failedFiles = [];
    const batchSize = 5; // Process 5 files at a time for smooth performance
    
    try {
        // Process files in batches to prevent UI blocking
        for (let i = 0; i < files.length; i += batchSize) {
            const batch = files.slice(i, Math.min(i + batchSize, files.length));
            
            // Process batch with Promise.allSettled for error resilience
            const results = await Promise.allSettled(
                batch.map(file => processFileWithTimeout(file, 30000)) // 30s timeout per file
            );
            
            // Count results
            results.forEach((result, index) => {
                const file = batch[index];
                if (result.status === 'fulfilled') {
                    successCount++;
                    updateEnhancedProgressIndicator(successCount + failCount, totalFiles, file.name, 'success');
                } else {
                    failCount++;
                    failedFiles.push({ name: file.name, error: result.reason?.message || 'Unknown error' });
                    console.error(`Failed to process ${file.name}:`, result.reason);
                    updateEnhancedProgressIndicator(successCount + failCount, totalFiles, file.name, 'error');
                }
            });
            
            // Small delay between batches to keep UI responsive
            if (i + batchSize < files.length) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
        
        // Refresh the list once after all uploads
        await listHiddenFiles();
        
    } catch (error) {
        console.error('Batch processing error:', error);
    } finally {
        hideProgressIndicator();
    }
    
    // Show detailed summary
    showUploadSummary(successCount, failCount, failedFiles, totalFiles);
}

/**
 * Show file selection confirmation
 */
function showFileSelectionConfirmation(files) {
    const totalFiles = files.length;
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    
    // Get file type breakdown
    const typeCount = {};
    files.forEach(file => {
        const type = file.type.split('/')[0] || 'other';
        typeCount[type] = (typeCount[type] || 0) + 1;
    });
    
    const typeIcons = {
        'image': '🖼️',
        'video': '🎥',
        'audio': '🎵',
        'application': '📄',
        'text': '📝',
        'other': '📁'
    };
    
    const typeBreakdown = Object.entries(typeCount)
        .map(([type, count]) => `${typeIcons[type] || '📁'} ${count} ${type}(s)`)
        .join(', ');
    
    const notification = document.createElement('div');
    notification.className = 'file-selection-notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px 25px;
        border-radius: 15px;
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        z-index: 9999;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 15px;">
            <div style="font-size: 2.5em;">📁</div>
            <div style="flex: 1;">
                <h3 style="margin: 0 0 10px 0; font-size: 1.2em;">📊 ${totalFiles} File${totalFiles > 1 ? 's' : ''} Selected</h3>
                <div style="font-size: 0.9em; opacity: 0.95; margin-bottom: 8px;">
                    <strong>Total Size:</strong> ${formatFileSize(totalSize)}
                </div>
                <div style="font-size: 0.85em; opacity: 0.9;">
                    ${typeBreakdown}
                </div>
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.3); font-size: 0.85em; opacity: 0.95;">
                    ⏳ Starting upload...
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="background: none; border: none; color: white; cursor: pointer; font-size: 1.5em; padding: 0; opacity: 0.8; line-height: 1;">
                ×
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

/**
 * Process file with timeout protection
 */
function processFileWithTimeout(file, timeout = 30000) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error(`Timeout processing ${file.name}`));
        }, timeout);
        
        processFile(file)
            .then(result => {
                clearTimeout(timer);
                resolve(result);
            })
            .catch(error => {
                clearTimeout(timer);
                reject(error);
            });
    });
}

/**
 * Show enhanced progress indicator with detailed info
 */
function showEnhancedProgressIndicator(totalFiles) {
    let indicator = document.getElementById('progress-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'progress-indicator';
        document.body.appendChild(indicator);
    }
    
    indicator.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.95);
        color: white;
        padding: 35px 50px;
        border-radius: 20px;
        z-index: 10000;
        text-align: center;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        min-width: 350px;
        max-width: 90vw;
    `;
    
    indicator.innerHTML = `
        <div style="font-size: 3.5em; margin-bottom: 20px; animation: spin 2s linear infinite;">📤</div>
        <div style="font-size: 1.4em; font-weight: bold; margin-bottom: 10px;">Uploading Files</div>
        <div id="progress-status" style="font-size: 1.1em; margin-bottom: 15px; color: #74c0fc;">Preparing ${totalFiles} file(s)...</div>
        <div style="background: rgba(255,255,255,0.2); border-radius: 10px; height: 8px; overflow: hidden; margin-bottom: 10px;">
            <div id="progress-bar" style="background: linear-gradient(90deg, #51cf66, #40c057); height: 100%; width: 0%; transition: width 0.3s;"></div>
        </div>
        <div id="progress-percent" style="font-size: 1em; color: #a8dadc;">0%</div>
        <div id="current-file" style="font-size: 0.9em; margin-top: 15px; color: #ddd; font-style: italic; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"></div>
    `;
    
    // Add spin animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    if (!document.getElementById('progress-spin-style')) {
        style.id = 'progress-spin-style';
        document.head.appendChild(style);
    }
    
    indicator.style.display = 'block';
}

/**
 * Update enhanced progress indicator
 */
function updateEnhancedProgressIndicator(current, total, fileName, status = 'processing') {
    const progressBar = document.getElementById('progress-bar');
    const progressPercent = document.getElementById('progress-percent');
    const progressStatus = document.getElementById('progress-status');
    const currentFile = document.getElementById('current-file');
    
    if (progressBar && progressPercent && progressStatus && currentFile) {
        const percent = Math.round((current / total) * 100);
        progressBar.style.width = percent + '%';
        progressPercent.textContent = percent + '%';
        progressStatus.textContent = `Processed ${current} of ${total} files`;
        
        // Update current file with status icon
        let statusIcon = '⏳';
        let statusColor = '#74c0fc';
        if (status === 'success') {
            statusIcon = '✅';
            statusColor = '#51cf66';
        } else if (status === 'error') {
            statusIcon = '❌';
            statusColor = '#ff6b6b';
            progressBar.style.background = 'linear-gradient(90deg, #ff6b6b, #f03e3e)';
        }
        
        currentFile.innerHTML = `<span style="color: ${statusColor};">${statusIcon} ${fileName}</span>`;
    }
}

/**
 * Show upload summary modal
 */
function showUploadSummary(successCount, failCount, failedFiles, totalFiles) {
    const hasErrors = failCount > 0;
    const allSuccess = successCount === totalFiles;
    
    let icon = '✅';
    let title = 'Upload Complete!';
    let color = '#51cf66';
    
    if (hasErrors && successCount === 0) {
        icon = '❌';
        title = 'Upload Failed';
        color = '#ff6b6b';
    } else if (hasErrors) {
        icon = '⚠️';
        title = 'Upload Partially Complete';
        color = '#ffd43b';
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'upload-summary-modal';
    modal.style.cssText = 'z-index: 10001;';
    
    let failedFilesHtml = '';
    if (hasErrors) {
        failedFilesHtml = `
            <div style="background: #fff5f5; border-left: 4px solid #ff6b6b; border-radius: 8px; padding: 15px; margin-top: 20px; max-height: 200px; overflow-y: auto;">
                <h4 style="color: #ff6b6b; margin-bottom: 10px;">❌ Failed Files (${failCount}):</h4>
                ${failedFiles.map(f => `
                    <div style="padding: 8px; background: white; border-radius: 5px; margin-bottom: 5px; font-size: 0.9em;">
                        <strong>${f.name}</strong><br>
                        <span style="color: #999; font-size: 0.85em;">${f.error}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div style="text-align: center; margin-bottom: 25px;">
                <div style="font-size: 4em; margin-bottom: 15px;">${icon}</div>
                <h2 style="color: ${color}; margin-bottom: 10px;">${title}</h2>
            </div>
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px; padding: 25px; margin-bottom: 20px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; text-align: center;">
                    <div>
                        <div style="font-size: 2.5em; font-weight: bold;">${successCount}</div>
                        <div style="opacity: 0.9; font-size: 0.9em;">Successful</div>
                    </div>
                    <div>
                        <div style="font-size: 2.5em; font-weight: bold;">${failCount}</div>
                        <div style="opacity: 0.9; font-size: 0.9em;">Failed</div>
                    </div>
                </div>
                <div style="text-align: center; margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.3);">
                    <div style="font-size: 1.8em; font-weight: bold;">${totalFiles}</div>
                    <div style="opacity: 0.9; font-size: 0.9em;">Total Files Processed</div>
                </div>
            </div>
            
            ${failedFilesHtml}
            
            <button class="btn-primary" onclick="closeUploadSummary()" style="margin-top: 20px;">
                ${allSuccess ? '🎉 Great!' : hasErrors && successCount === 0 ? '😔 Okay' : '👍 Got it'}
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Auto-close after 5 seconds if all successful
    if (allSuccess) {
        setTimeout(() => {
            closeUploadSummary();
        }, 5000);
    }
}

/**
 * Close upload summary modal
 */
function closeUploadSummary() {
    const modal = document.getElementById('upload-summary-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Process and hide a file with optimized performance
 */
async function processFile(file) {
    // Validate file
    if (!file || !file.name) {
        throw new Error('Invalid file object');
    }
    
    // Check file size (100MB limit from storage config)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
        throw new Error(`File too large. Maximum size: ${formatFileSize(maxSize)}`);
    }
    
    // Check for empty files
    if (file.size === 0) {
        throw new Error('File is empty');
    }
    
    try {
        // Read file content with chunk processing for large files
        let arrayBuffer;
        
        if (file.size > 10 * 1024 * 1024) { // Files > 10MB
            // Process in chunks to avoid memory issues
            arrayBuffer = await readFileInChunks(file);
        } else {
            // Small files can be read directly
            arrayBuffer = await file.arrayBuffer();
        }
        
        const uint8Array = new Uint8Array(arrayBuffer);
        
        // savePath() - Record original location
        const originalPath = savePath(file);
        
        // encryptFile() - Encrypt the file
        const encryptedData = encryptFile(uint8Array);
        
        // Clear original data to free memory
        arrayBuffer = null;
        
        // hideFile() - Move to secure directory and hide
        await hideFile(file, encryptedData, originalPath);
        
        console.log(`✅ File "${file.name}" (${formatFileSize(file.size)}) hidden successfully!`);
        return true;
    } catch (error) {
        console.error(`Error processing file "${file.name}":`, error);
        throw new Error(`Failed to process ${file.name}: ${error.message}`);
    }
}

/**
 * Read large files in chunks to prevent memory overflow
 */
async function readFileInChunks(file) {
    const chunkSize = 1024 * 1024; // 1MB chunks
    const chunks = [];
    let offset = 0;
    
    while (offset < file.size) {
        const chunk = file.slice(offset, offset + chunkSize);
        const buffer = await chunk.arrayBuffer();
        chunks.push(new Uint8Array(buffer));
        offset += chunkSize;
    }
    
    // Combine chunks into single array buffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let position = 0;
    
    for (const chunk of chunks) {
        result.set(chunk, position);
        position += chunk.length;
    }
    
    return result.buffer;
}

/**
 * savePath() - Records original location of file
 */
function savePath(file) {
    // In a web environment, we simulate the path
    // In a real mobile app, this would store the actual file path
    return {
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified,
        originalLocation: `/storage/emulated/0/Download/${file.name}` // Simulated path
    };
}

/**
 * hideFile() - Stores encrypted file in secure directory with optimized storage
 */
async function hideFile(file, encryptedData, pathInfo) {
    const hiddenFile = {
        id: Date.now() + Math.random(),
        name: pathInfo.name,
        type: pathInfo.type,
        size: pathInfo.size,
        encryptedData: encryptedData,
        pathInfo: pathInfo,
        dateHidden: new Date().toISOString()
    };
    
    // If device storage is available, save there
    if (db) {
        try {
            const storageData = {
                fileName: hiddenFile.name,
                fileType: hiddenFile.type,
                size: hiddenFile.size,
                encryptedData: Array.from(encryptedData),
                dateAdded: hiddenFile.dateHidden,
                originalPath: pathInfo.originalLocation,
                lastModified: pathInfo.lastModified
            };
            
            const storageId = await saveToDeviceStorage(storageData);
            hiddenFile.id = storageId;
            hiddenFile.storageId = storageId;
        } catch (error) {
            // If storage is full or fails, throw error to prevent data loss
            if (error.message.includes('Storage limit')) {
                throw error; // Propagate storage limit error
            }
            console.error('Failed to save to device storage:', error);
            throw new Error(`Storage failed: ${error.message}`);
        }
    }
    
    hiddenFiles.push(hiddenFile);
    
    // Debounced save to localStorage (batch saves)
    debouncedSaveToStorage();
    
    // Debounced auto-save to user account (batch saves)
    if (currentUser && isAuthenticated) {
        debouncedSaveUserData();
    }
}

// Debounce timers for batch operations
let saveToStorageTimer = null;
let saveUserDataTimer = null;

/**
 * Debounced save to localStorage - batches multiple saves
 */
function debouncedSaveToStorage() {
    if (saveToStorageTimer) {
        clearTimeout(saveToStorageTimer);
    }
    
    saveToStorageTimer = setTimeout(() => {
        saveToStorage();
        saveToStorageTimer = null;
        console.log('💾 Batched save to localStorage complete');
    }, 500); // Wait 500ms after last file before saving
}

/**
 * Debounced save to user account - batches multiple saves with permanent persistence
 */
function debouncedSaveUserData() {
    if (saveUserDataTimer) {
        clearTimeout(saveUserDataTimer);
    }
    
    saveUserDataTimer = setTimeout(async () => {
        if (currentUser && isAuthenticated) {
            await saveUserData(currentUser.uid);
            console.log(`✨ Data permanently saved to account: ${currentUser.email}`);
        }
        saveUserDataTimer = null;
    }, 1000); // Wait 1s after last file before saving to account
}

/**
 * listHiddenFiles() - Loads all items currently hidden
 */
async function listHiddenFiles() {
    // Try to sync from device storage first
    if (db) {
        try {
            await syncFromDeviceStorage();
        } catch (error) {
            console.error('Failed to sync from device storage:', error);
            loadFromStorage();
        }
    } else {
        loadFromStorage();
    }
    
    const fileList = document.getElementById('file-list');
    fileList.innerHTML = '';
    
    if (hiddenFiles.length === 0) {
        fileList.innerHTML = '<p class="empty-message">No hidden files yet</p>';
        return;
    }
    
    hiddenFiles.forEach(file => {
        const fileItem = createFileItem(file);
        fileList.appendChild(fileItem);
    });
}

/**
 * Create file item element with delete option
 */
function createFileItem(file) {
    const item = document.createElement('div');
    item.className = 'vault-item';
    
    const icon = getFileIcon(file.type);
    const size = formatFileSize(file.size);
    
    item.innerHTML = `
        <div class="vault-item-icon">${icon}</div>
        <div class="vault-item-name">${file.name}</div>
        <div class="vault-item-size">${size}</div>
        <button class="btn-restore" onclick="openMedia('${file.id}')" style="background: #667eea; margin-bottom: 5px;">Open</button>
        <button class="btn-restore" onclick="restoreFileById('${file.id}')" style="margin-bottom: 5px;">Restore</button>
        <button class="btn-restore" onclick="deleteFilePermanently('${file.id}')" style="background: #ff6b6b;">Delete</button>
    `;
    
    return item;
}

/**
 * Get file icon based on type
 */
function getFileIcon(type) {
    if (type.startsWith('image/')) return '🖼️';
    if (type.startsWith('video/')) return '🎥';
    if (type.startsWith('audio/')) return '🎵';
    if (type.includes('pdf')) return '📄';
    if (type.includes('document') || type.includes('word')) return '📝';
    if (type.includes('spreadsheet') || type.includes('excel')) return '📊';
    if (type.includes('zip') || type.includes('rar')) return '📦';
    return '📁';
}

/**
 * Format file size
 */
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

/**
 * Restore file by ID
 */
function restoreFileById(fileId) {
    const file = hiddenFiles.find(f => f.id == fileId);
    if (file) {
        restoreFileFunc(file);
    }
}

/**
 * restoreFile() - Decrypts and restores file to original location
 */
async function restoreFileFunc(file) {
    try {
        // decryptFile() - Decrypt the file
        const decryptedData = decryptFile(file.encryptedData);
        
        // getPath() - Fetch original location
        const originalPath = getPath(file);
        
        // Create blob and download
        const blob = new Blob([decryptedData], { type: file.type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
        
        // Remove from device storage if exists
        if (file.storageId && db) {
            try {
                await deleteFromDeviceStorage(file.storageId);
            } catch (error) {
                console.error('Failed to delete from device storage:', error);
            }
        }
        
        // Remove from hidden files
        hiddenFiles = hiddenFiles.filter(f => f.id !== file.id);
        saveToStorage();
        
        // Save to user account
        if (currentUser && isAuthenticated) {
            await saveUserData(currentUser.uid);
        }
        
        listHiddenFiles();
        
        alert(`File "${file.name}" has been restored!`);
    } catch (error) {
        console.error('Error restoring file:', error);
        alert('Failed to restore file. Please try again.');
    }
}

/**
 * getPath() - Fetches original location of hidden file
 */
function getPath(file) {
    return file.pathInfo.originalLocation;
}

/**
 * Delete file permanently from all storage locations
 */
async function deleteFilePermanently(fileId) {
    const file = hiddenFiles.find(f => f.id == fileId);
    
    if (!file) {
        alert('File not found!');
        return;
    }
    
    // Show confirmation dialog with file details
    const confirmMessage = `⚠️ PERMANENT DELETE

Are you sure you want to permanently delete this file?

File: ${file.name}
Size: ${formatFileSize(file.size)}
Type: ${file.type}

This action CANNOT be undone!
The file will be removed from:
• Your account (cloud storage)
• Device storage (IndexedDB)
• Local storage
• All backups

Click OK to delete permanently, or Cancel to keep the file.`;
    
    if (!confirm(confirmMessage)) {
        return; // User cancelled
    }
    
    // Second confirmation for safety
    const finalConfirm = confirm(`⚠️ FINAL CONFIRMATION

This is your last chance!

Delete "${file.name}" permanently?

Click OK to delete forever, or Cancel to abort.`);
    
    if (!finalConfirm) {
        return; // User cancelled
    }
    
    showProgressIndicator(`Permanently deleting "${file.name}"...`);
    
    try {
        let deleteResults = {
            memory: false,
            localStorage: false,
            indexedDB: false,
            account: false
        };
        
        // 1. Remove from IndexedDB (device storage)
        if (file.storageId && db) {
            try {
                await deleteFromDeviceStorage(file.storageId);
                deleteResults.indexedDB = true;
                console.log('✅ Deleted from IndexedDB');
            } catch (error) {
                console.error('❌ Failed to delete from IndexedDB:', error);
            }
        }
        
        // 2. Remove from memory (hiddenFiles array)
        const originalLength = hiddenFiles.length;
        hiddenFiles = hiddenFiles.filter(f => f.id !== file.id);
        deleteResults.memory = hiddenFiles.length < originalLength;
        console.log('✅ Deleted from memory');
        
        // 3. Remove from localStorage (local backup)
        try {
            saveToStorage();
            deleteResults.localStorage = true;
            console.log('✅ Deleted from localStorage');
        } catch (error) {
            console.error('❌ Failed to delete from localStorage:', error);
        }
        
        // 4. Remove from user account (cloud storage + backups)
        if (currentUser && isAuthenticated) {
            try {
                await saveUserData(currentUser.uid);
                deleteResults.account = true;
                console.log('✅ Deleted from account storage');
            } catch (error) {
                console.error('❌ Failed to delete from account:', error);
            }
        }
        
        // Refresh the file list
        await listHiddenFiles();
        
        hideProgressIndicator();
        
        // Show detailed deletion summary
        showDeletionSummary(file, deleteResults);
        
    } catch (error) {
        hideProgressIndicator();
        console.error('Error during permanent deletion:', error);
        alert(`❌ Failed to delete file completely.

Error: ${error.message}

The file may still exist in some locations. Please try again.`);
    }
}

/**
 * Show deletion summary modal
 */
function showDeletionSummary(file, deleteResults) {
    const allDeleted = Object.values(deleteResults).every(v => v === true);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'deletion-summary-modal';
    modal.style.cssText = 'z-index: 10001;';
    
    const icon = allDeleted ? '✅' : '⚠️';
    const title = allDeleted ? 'File Deleted Permanently' : 'Partial Deletion';
    const color = allDeleted ? '#51cf66' : '#ffd43b';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div style="text-align: center; margin-bottom: 25px;">
                <div style="font-size: 4em; margin-bottom: 15px;">${icon}</div>
                <h2 style="color: ${color}; margin-bottom: 10px;">${title}</h2>
            </div>
            
            <div style="background: #f9f9f9; border-radius: 15px; padding: 20px; margin-bottom: 20px;">
                <h3 style="margin-bottom: 15px; color: #333;">📄 Deleted File</h3>
                <div style="background: white; padding: 15px; border-radius: 10px;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                        <span style="font-size: 2em;">${getFileIcon(file.type)}</span>
                        <div>
                            <div style="font-weight: bold; color: #333;">${file.name}</div>
                            <div style="color: #999; font-size: 0.9em;">${formatFileSize(file.size)}</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="background: #f9f9f9; border-radius: 15px; padding: 20px;">
                <h3 style="margin-bottom: 15px; color: #333;">📋 Deletion Status</h3>
                <div style="background: white; padding: 15px; border-radius: 10px;">
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span>💾 Memory</span>
                        <strong style="color: ${deleteResults.memory ? '#51cf66' : '#ff6b6b'};">
                            ${deleteResults.memory ? '✅ Deleted' : '❌ Failed'}
                        </strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span>💾 localStorage</span>
                        <strong style="color: ${deleteResults.localStorage ? '#51cf66' : '#ff6b6b'};">
                            ${deleteResults.localStorage ? '✅ Deleted' : '❌ Failed'}
                        </strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0;">
                        <span>📊 IndexedDB</span>
                        <strong style="color: ${deleteResults.indexedDB ? '#51cf66' : '#ff6b6b'};">
                            ${deleteResults.indexedDB ? '✅ Deleted' : '❌ Failed'}
                        </strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 8px 0;">
                        <span>☁️ Account Storage</span>
                        <strong style="color: ${deleteResults.account ? '#51cf66' : '#ff6b6b'};">
                            ${deleteResults.account ? '✅ Deleted' : '❌ Failed'}
                        </strong>
                    </div>
                </div>
            </div>
            
            ${!allDeleted ? `
                <div style="background: #fff5f5; border-left: 4px solid #ff6b6b; border-radius: 8px; padding: 15px; margin-top: 20px;">
                    <p style="color: #ff6b6b; margin: 0; font-size: 0.9em;">
                        ⚠️ Warning: File was not completely deleted from all locations. 
                        Some data may still exist. Please try deleting again.
                    </p>
                </div>
            ` : `
                <div style="background: #f0fff4; border-left: 4px solid #51cf66; border-radius: 8px; padding: 15px; margin-top: 20px;">
                    <p style="color: #51cf66; margin: 0; font-size: 0.9em;">
                        ✅ Success! "${file.name}" has been permanently deleted from all storage locations.
                        This action cannot be undone.
                    </p>
                </div>
            `}
            
            <button class="btn-primary" onclick="closeDeletionSummary()" style="margin-top: 20px;">
                ${allDeleted ? '✅ Done' : '🔄 Retry Later'}
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Auto-close after 5 seconds if fully deleted
    if (allDeleted) {
        setTimeout(() => {
            closeDeletionSummary();
        }, 5000);
    }
}

/**
 * Close deletion summary modal
 */
function closeDeletionSummary() {
    const modal = document.getElementById('deletion-summary-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Save data to localStorage
 */
function saveToStorage() {
    try {
        // Convert Uint8Array to regular array for JSON serialization
        const filesToSave = hiddenFiles.map(file => ({
            ...file,
            encryptedData: Array.from(file.encryptedData)
        }));
        
        localStorage.setItem('hiddenFiles', JSON.stringify(filesToSave));
        localStorage.setItem('hiddenApps', JSON.stringify(hiddenApps));
    } catch (error) {
        console.error('Error saving to storage:', error);
    }
}

/**
 * Load data from localStorage
 */
function loadFromStorage() {
    try {
        const filesData = localStorage.getItem('hiddenFiles');
        const appsData = localStorage.getItem('hiddenApps');
        
        if (filesData) {
            const parsedFiles = JSON.parse(filesData);
            // Convert arrays back to Uint8Array
            hiddenFiles = parsedFiles.map(file => ({
                ...file,
                encryptedData: new Uint8Array(file.encryptedData)
            }));
        }
        
        if (appsData) {
            hiddenApps = JSON.parse(appsData);
        }
    } catch (error) {
        console.error('Error loading from storage:', error);
    }
}

// App Management Functions

/**
 * List hidden apps
 */
function listHiddenApps() {
    loadFromStorage();
    
    const appList = document.getElementById('app-list');
    appList.innerHTML = '';
    
    if (hiddenApps.length === 0) {
        appList.innerHTML = '<p class="empty-message">No hidden apps yet</p>';
        return;
    }
    
    hiddenApps.forEach(app => {
        const appItem = createAppVaultItem(app);
        appList.appendChild(appItem);
    });
}

/**
 * Create app vault item with delete option
 */
function createAppVaultItem(app) {
    const item = document.createElement('div');
    item.className = 'vault-item';
    
    item.innerHTML = `
        <div class="vault-item-icon">${app.icon}</div>
        <div class="vault-item-name">${app.name}</div>
        <button class="btn-restore" onclick="openApp('${app.id}')" style="background: #667eea; margin-bottom: 5px;">Open</button>
        <button class="btn-restore" onclick="restoreAppById('${app.id}')" style="margin-bottom: 5px;">Restore</button>
        <button class="btn-restore" onclick="deleteAppPermanently('${app.id}')" style="background: #ff6b6b;">Delete</button>
    `;
    
    return item;
}

/**
 * Show app selector modal
 */
function showAppSelector() {
    const modal = document.getElementById('app-selector-modal');
    const appsGrid = document.getElementById('available-apps');
    
    // Simulated available apps (in real Android app, this would list installed apps)
    const availableApps = [
        { name: 'Gallery', icon: '🖼️', packageName: 'com.android.gallery' },
        { name: 'Messages', icon: '💬', packageName: 'com.android.messages' },
        { name: 'Calendar', icon: '📅', packageName: 'com.android.calendar' },
        { name: 'Camera', icon: '📷', packageName: 'com.android.camera' },
        { name: 'Music', icon: '🎵', packageName: 'com.android.music' },
        { name: 'Videos', icon: '🎬', packageName: 'com.android.videos' },
        { name: 'Email', icon: '📧', packageName: 'com.android.email' },
        { name: 'Browser', icon: '🌐', packageName: 'com.android.browser' }
    ];
    
    appsGrid.innerHTML = '';
    
    availableApps.forEach(app => {
        const appItem = document.createElement('div');
        appItem.className = 'app-item';
        appItem.innerHTML = `
            <div class="app-item-icon">${app.icon}</div>
            <div class="app-item-name">${app.name}</div>
        `;
        appItem.onclick = () => hideAppFunc(app);
        appsGrid.appendChild(appItem);
    });
    
    modal.classList.add('active');
}

/**
 * Close app selector
 */
function closeAppSelector() {
    const modal = document.getElementById('app-selector-modal');
    modal.classList.remove('active');
}

/**
 * hideApp() - Hides app from app drawer (Android only)
 */
function hideAppFunc(app) {
    const hiddenApp = {
        id: Date.now() + Math.random(),
        name: app.name,
        icon: app.icon,
        packageName: app.packageName,
        dateHidden: new Date().toISOString()
    };
    
    hiddenApps.push(hiddenApp);
    saveToStorage();
    listHiddenApps();
    closeAppSelector();
    
    alert(`App "${app.name}" has been hidden!`);
}

/**
 * Restore app by ID
 */
function restoreAppById(appId) {
    const app = hiddenApps.find(a => a.id == appId);
    if (app) {
        restoreAppFunc(app);
    }
}

/**
 * restoreApp() - Makes app visible/usable again
 */
function restoreAppFunc(app) {
    hiddenApps = hiddenApps.filter(a => a.id !== app.id);
    saveToStorage();
    listHiddenApps();
    
    alert(`App "${app.name}" has been restored!`);
}

/**
 * Delete app permanently from all storage locations
 */
async function deleteAppPermanently(appId) {
    const app = hiddenApps.find(a => a.id == appId);
    
    if (!app) {
        alert('App not found!');
        return;
    }
    
    // Show confirmation dialog
    const confirmMessage = `⚠️ PERMANENT DELETE

Are you sure you want to permanently delete this app?

App: ${app.name} ${app.icon}
Package: ${app.packageName}

This action CANNOT be undone!
The app will be removed from all storage.

Click OK to delete permanently, or Cancel to keep the app.`;
    
    if (!confirm(confirmMessage)) {
        return;
    }
    
    showProgressIndicator(`Deleting "${app.name}"...`);
    
    try {
        // Remove from hiddenApps array
        hiddenApps = hiddenApps.filter(a => a.id !== app.id);
        
        // Save to localStorage
        saveToStorage();
        
        // Save to account
        if (currentUser && isAuthenticated) {
            await saveUserData(currentUser.uid);
        }
        
        // Refresh list
        listHiddenApps();
        
        hideProgressIndicator();
        
        // Show success message
        showAuthSuccess(`App "${app.name}" deleted permanently!`);
        
    } catch (error) {
        hideProgressIndicator();
        console.error('Error deleting app:', error);
        alert(`❌ Failed to delete app: ${error.message}`);
    }
}

/**
 * openMedia() - Opens/views media file in a modal viewer
 */
function openMedia(fileId) {
    const file = hiddenFiles.find(f => f.id == fileId);
    if (!file) {
        alert('File not found!');
        return;
    }
    
    try {
        // Decrypt the file
        const decryptedData = decryptFile(file.encryptedData);
        
        // Create blob from decrypted data
        const blob = new Blob([decryptedData], { type: file.type });
        const url = URL.createObjectURL(blob);
        
        // Create modal for viewing
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'media-viewer-modal';
        
        let content = '';
        
        // Determine content type and create appropriate viewer
        if (file.type.startsWith('image/')) {
            content = `<img src="${url}" style="max-width: 100%; max-height: 70vh; border-radius: 10px;" alt="${file.name}">`;
        } else if (file.type.startsWith('video/')) {
            content = `<video controls style="max-width: 100%; max-height: 70vh; border-radius: 10px;">
                <source src="${url}" type="${file.type}">
                Your browser does not support the video tag.
            </video>`;
        } else if (file.type.startsWith('audio/')) {
            content = `
                <div style="text-align: center; padding: 40px;">
                    <div style="font-size: 4em; margin-bottom: 20px;">🎵</div>
                    <h3 style="margin-bottom: 20px;">${file.name}</h3>
                    <audio controls style="width: 100%;">
                        <source src="${url}" type="${file.type}">
                        Your browser does not support the audio tag.
                    </audio>
                </div>`;
        } else if (file.type === 'application/pdf') {
            content = `<iframe src="${url}" style="width: 100%; height: 70vh; border: none; border-radius: 10px;"></iframe>`;
        } else if (file.type.includes('text/') || file.name.endsWith('.txt')) {
            // For text files, read and display content
            const reader = new FileReader();
            reader.onload = function(e) {
                const textContent = e.target.result;
                document.getElementById('media-content').innerHTML = `
                    <div style="text-align: left; padding: 20px; background: #f9f9f9; border-radius: 10px; max-height: 60vh; overflow-y: auto;">
                        <pre style="white-space: pre-wrap; word-wrap: break-word; font-family: monospace;">${textContent}</pre>
                    </div>`;
            };
            reader.readAsText(blob);
            content = '<div id="media-content">Loading...</div>';
        } else {
            content = `
                <div style="text-align: center; padding: 40px;">
                    <div style="font-size: 4em; margin-bottom: 20px;">${getFileIcon(file.type)}</div>
                    <h3 style="margin-bottom: 10px;">${file.name}</h3>
                    <p style="color: #666; margin-bottom: 20px;">Preview not available for this file type</p>
                    <button class="btn-action" onclick="downloadFile('${file.id}')">Download to View</button>
                </div>`;
        }
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 900px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h3 style="margin: 0;">${file.name}</h3>
                    <button class="btn-close" onclick="closeMediaViewer()" style="background: #ff6b6b;">Close</button>
                </div>
                <div style="text-align: center;">
                    ${content}
                </div>
                <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
                    <button class="btn-action" onclick="downloadFile('${file.id}')" style="background: #51cf66;">
                        📥 Download
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto-cleanup URL when modal is closed
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                URL.revokeObjectURL(url);
                closeMediaViewer();
            }
        });
        
    } catch (error) {
        console.error('Error opening media:', error);
        alert('Failed to open file. Please try again.');
    }
}

/**
 * closeMediaViewer() - Closes the media viewer modal
 */
function closeMediaViewer() {
    const modal = document.getElementById('media-viewer-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * downloadFile() - Downloads a file from the vault
 */
function downloadFile(fileId) {
    const file = hiddenFiles.find(f => f.id == fileId);
    if (file) {
        try {
            const decryptedData = decryptFile(file.encryptedData);
            const blob = new Blob([decryptedData], { type: file.type });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            a.click();
            URL.revokeObjectURL(url);
            alert(`Downloaded: ${file.name}`);
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download file.');
        }
    }
}

/**
 * openApp() - Opens/launches a hidden app
 */
function openApp(appId) {
    const app = hiddenApps.find(a => a.id == appId);
    if (!app) {
        alert('App not found!');
        return;
    }
    
    // Create modal showing app interface simulation
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'app-viewer-modal';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin: 0;">${app.icon} ${app.name}</h3>
                <button class="btn-close" onclick="closeAppViewer()" style="background: #ff6b6b;">Close</button>
            </div>
            <div style="background: #f9f9f9; border-radius: 10px; padding: 40px; text-align: center; min-height: 300px;">
                <div style="font-size: 5em; margin-bottom: 20px;">${app.icon}</div>
                <h2 style="color: #333; margin-bottom: 10px;">${app.name}</h2>
                <p style="color: #666; margin-bottom: 30px;">App is running in secure mode</p>
                
                <div style="background: white; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
                    <p style="color: #999; font-size: 0.9em;">📱 Package: ${app.packageName}</p>
                    <p style="color: #999; font-size: 0.9em;">🔒 Hidden since: ${new Date(app.dateHidden).toLocaleDateString()}</p>
                </div>
                
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 10px; padding: 15px; margin-top: 20px;">
                    <p style="margin: 0; font-size: 0.9em;">ℹ️ In a real Android app, this would launch the actual application. For web demo, this simulates the app interface.</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeAppViewer();
        }
    });
}

/**
 * closeAppViewer() - Closes the app viewer modal
 */
function closeAppViewer() {
    const modal = document.getElementById('app-viewer-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Import multiple files handler
 */
async function importMultipleFilesHandler() {
    const input = document.getElementById('file-input');
    input.click();
}

/**
 * Export all files
 */
async function exportAllFiles() {
    if (hiddenFiles.length === 0) {
        alert('No files to export!');
        return;
    }
    
    if (!confirm(`Export all ${hiddenFiles.length} files to downloads?`)) {
        return;
    }
    
    showProgressIndicator('Exporting files...');
    
    const fileIds = hiddenFiles.map(f => f.id);
    const results = await exportMultipleFiles(fileIds);
    
    hideProgressIndicator();
    
    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;
    
    alert(`✅ Exported: ${successCount} file(s)\n${failCount > 0 ? `❌ Failed: ${failCount} file(s)` : ''}`);
}

/**
 * Show progress indicator
 */
function showProgressIndicator(message) {
    let indicator = document.getElementById('progress-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'progress-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 30px 50px;
            border-radius: 15px;
            z-index: 10000;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        `;
        document.body.appendChild(indicator);
    }
    
    indicator.innerHTML = `
        <div style="font-size: 3em; margin-bottom: 15px;">⏳</div>
        <div style="font-size: 1.2em;">${message}</div>
    `;
    indicator.style.display = 'block';
}

/**
 * Update progress indicator
 */
function updateProgressIndicator(message) {
    const indicator = document.getElementById('progress-indicator');
    if (indicator) {
        const messageDiv = indicator.querySelector('div:last-child');
        if (messageDiv) {
            messageDiv.textContent = message;
        }
    }
}

/**
 * Hide progress indicator
 */
function hideProgressIndicator() {
    const indicator = document.getElementById('progress-indicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

// Settings Functions

/**
 * Load settings data
 */
function loadSettingsData() {
    if (!currentUser) return;
    
    // Load profile settings
    loadProfileSettings();
    
    // Load user info
    document.getElementById('user-name').textContent = currentUser.displayName || 'N/A';
    document.getElementById('user-email').textContent = currentUser.email || 'N/A';
    document.getElementById('user-provider').textContent = currentUser.provider === 'google' ? 'Google' : 'Email/Password';
    
    // Load settings
    const autoLock = localStorage.getItem(`autoLock_${currentUser.uid}`) === 'true';
    const showHint = localStorage.getItem(`showHint_${currentUser.uid}`) === 'true';
    
    document.getElementById('auto-lock').checked = autoLock;
    document.getElementById('show-passcode-hint').checked = showHint;
    
    // Update passcode display
    updatePasscodeDisplay();
}

/**
 * Update passcode display
 */
function updatePasscodeDisplay() {
    const display = document.getElementById('current-passcode-display');
    if (!display) return;
    
    const passcode = getCurrentPasscode();
    display.textContent = '****';
    display.dataset.passcode = passcode;
}

// ============================================
// PROFILE MANAGEMENT FUNCTIONS
// ============================================

/**
 * Load profile settings (picture and name)
 */
function loadProfileSettings() {
    if (!currentUser) return;
    
    // Load profile picture
    const profilePicPreview = document.getElementById('profile-picture-preview');
    if (profilePicPreview) {
        profilePicPreview.src = currentUser.photoURL || 'https://ui-avatars.com/api/?name=' + 
            encodeURIComponent(currentUser.displayName || 'User') + '&background=667eea&color=fff&size=150';
    }
    
    // Load profile name
    const profileNameInput = document.getElementById('profile-name-input');
    if (profileNameInput) {
        profileNameInput.value = currentUser.displayName || '';
    }
}

/**
 * Handle profile picture file selection
 */
let tempProfilePicture = null;

function handleProfilePictureChange(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('⚠️ Please select an image file (JPG, PNG, GIF, etc.)');
        return;
    }
    
    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
        alert('⚠️ Image too large!\n\nMaximum size: 5MB\nYour file: ' + (file.size / 1024 / 1024).toFixed(2) + 'MB\n\nPlease choose a smaller image.');
        return;
    }
    
    // Read the file
    const reader = new FileReader();
    reader.onload = function(e) {
        tempProfilePicture = e.target.result;
        
        // Show crop modal
        showCropModal(e.target.result);
    };
    reader.readAsDataURL(file);
}

/**
 * Show image crop modal
 */
function showCropModal(imageData) {
    const modal = document.getElementById('profile-crop-modal');
    const previewImage = document.getElementById('crop-preview-image');
    const zoomSlider = document.getElementById('zoom-slider');
    
    previewImage.src = imageData;
    zoomSlider.value = 100;
    modal.classList.add('active');
}

/**
 * Update crop zoom
 */
function updateCropZoom(value) {
    const previewImage = document.getElementById('crop-preview-image');
    const scale = value / 100;
    previewImage.style.transform = `scale(${scale})`;
}

/**
 * Apply crop and save profile picture
 */
function applyCropAndSave() {
    if (!tempProfilePicture) return;
    
    // Update preview
    const profilePicPreview = document.getElementById('profile-picture-preview');
    profilePicPreview.src = tempProfilePicture;
    
    // Close modal
    closeCropModal();
    
    // Show save prompt
    showProfileSavePrompt();
}

/**
 * Close crop modal
 */
function closeCropModal() {
    const modal = document.getElementById('profile-crop-modal');
    modal.classList.remove('active');
    tempProfilePicture = null;
}

/**
 * Show profile save prompt
 */
function showProfileSavePrompt() {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: #667eea;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: 600;
    `;
    notification.textContent = '💡 Don\'t forget to click "Save Changes" to apply your new photo!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * Save profile changes
 */
async function saveProfileChanges() {
    if (!currentUser || !isAuthenticated) {
        alert('❌ You must be logged in to save profile changes.');
        return;
    }
    
    showProgressIndicator('Saving profile changes...');
    
    try {
        // Get new values
        const newName = document.getElementById('profile-name-input').value.trim();
        const newPhotoURL = document.getElementById('profile-picture-preview').src;
        
        // Validate name
        if (!newName || newName.length < 2) {
            hideProgressIndicator();
            alert('⚠️ Please enter a valid name (at least 2 characters)');
            return;
        }
        
        // Update current user object
        currentUser.displayName = newName;
        currentUser.photoURL = newPhotoURL;
        
        // Save to session
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Update users database
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        const userKey = currentUser.email.toLowerCase();
        
        if (users[userKey]) {
            users[userKey].displayName = newName;
            users[userKey].photoURL = newPhotoURL;
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        // Save to account storage
        await saveUserData(currentUser.uid);
        
        // Update UI
        updateUserProfileInVault();
        
        // Reload account info in settings
        document.getElementById('user-name').textContent = newName;
        
        hideProgressIndicator();
        
        // Show success message
        showSuccessNotification('✅ Profile Updated!', `Your profile has been saved successfully.`);
        
        // Clear temp picture
        tempProfilePicture = null;
        
    } catch (error) {
        hideProgressIndicator();
        console.error('Error saving profile:', error);
        alert('❌ Failed to save profile changes. Please try again.');
    }
}

/**
 * Reset profile changes
 */
function resetProfileChanges() {
    if (!confirm('Reset profile changes?\n\nThis will restore your current saved profile information.')) {
        return;
    }
    
    loadProfileSettings();
    tempProfilePicture = null;
    
    showSuccessNotification('🔄 Reset Complete', 'Profile information restored to saved values.');
}

/**
 * Remove profile picture
 */
function removeProfilePicture() {
    if (!confirm('Remove profile picture?\n\nThis will set your profile picture to the default avatar.')) {
        return;
    }
    
    // Set to default avatar
    const defaultAvatar = 'https://ui-avatars.com/api/?name=' + 
        encodeURIComponent(currentUser.displayName || 'User') + 
        '&background=667eea&color=fff&size=150';
    
    document.getElementById('profile-picture-preview').src = defaultAvatar;
    tempProfilePicture = null;
    
    showProfileSavePrompt();
}

/**
 * Update user profile display in vault header
 */
function updateUserProfileInVault() {
    const userProfile = document.getElementById('user-profile');
    if (userProfile && currentUser) {
        userProfile.innerHTML = `
            <img src="${currentUser.photoURL}" alt="${currentUser.displayName}" 
                 style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; border: 2px solid #667eea; object-fit: cover;" />
            <span style="font-weight: 600; color: #333;">${currentUser.displayName}</span>
            <button onclick="logout()" style="margin-left: 15px; padding: 6px 12px; background: #ff6b6b; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9em;">
                Logout
            </button>
        `;
    }
}

/**
 * Show success notification
 */
function showSuccessNotification(title, message) {
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.style.cssText = `
        position: fixed;
        top: 30px;
        right: 30px;
        background: white;
        border-left: 4px solid #51cf66;
        border-radius: 10px;
        padding: 20px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        max-width: 350px;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 12px;">
            <div style="font-size: 2em;">✅</div>
            <div style="flex: 1;">
                <h4 style="margin: 0 0 8px 0; color: #333; font-size: 1.1em;">${title}</h4>
                <p style="margin: 0; color: #666; font-size: 0.95em;">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="background: none; border: none; color: #999; cursor: pointer; font-size: 1.2em; padding: 0; line-height: 1;">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ============================================
// END PROFILE MANAGEMENT FUNCTIONS
// ============================================

/**
 * Update passcode display
 */

/**
 * Get current user's passcode
 */
function getCurrentPasscode() {
    if (!currentUser) return '1234';
    return localStorage.getItem(`passcode_${currentUser.uid}`) || '1234';
}

/**
 * Toggle passcode visibility
 */
function togglePasscodeVisibility() {
    const display = document.getElementById('current-passcode-display');
    if (!display) return;
    
    const passcode = getCurrentPasscode();
    
    if (display.textContent === '****') {
        display.textContent = passcode;
        setTimeout(() => {
            display.textContent = '****';
        }, 3000); // Hide after 3 seconds
    } else {
        display.textContent = '****';
    }
}

/**
 * Show change passcode modal
 */
function showChangePasscodeModal() {
    const modal = document.getElementById('change-passcode-modal');
    if (!modal) return;
    
    // Clear inputs
    document.getElementById('current-passcode').value = '';
    document.getElementById('new-passcode').value = '';
    document.getElementById('confirm-passcode').value = '';
    
    modal.classList.add('active');
}

/**
 * Close change passcode modal
 */
function closeChangePasscodeModal() {
    const modal = document.getElementById('change-passcode-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Change passcode
 */
function changePasscode() {
    if (!currentUser || !isAuthenticated) {
        alert('Please login to change passcode');
        return;
    }
    
    const currentInput = document.getElementById('current-passcode').value;
    const newPasscode = document.getElementById('new-passcode').value;
    const confirmPasscode = document.getElementById('confirm-passcode').value;
    
    // Validate inputs
    if (!currentInput || !newPasscode || !confirmPasscode) {
        alert('Please fill in all fields');
        return;
    }
    
    // Verify current passcode
    const currentPasscode = getCurrentPasscode();
    if (currentInput !== currentPasscode) {
        alert('Current passcode is incorrect');
        return;
    }
    
    // Validate new passcode
    if (!/^\d{4,10}$/.test(newPasscode)) {
        alert('New passcode must be 4-10 digits (numbers only)');
        return;
    }
    
    // Check if passcodes match
    if (newPasscode !== confirmPasscode) {
        alert('New passcodes do not match');
        return;
    }
    
    // Check if new passcode is different
    if (newPasscode === currentPasscode) {
        alert('New passcode must be different from current passcode');
        return;
    }
    
    // Save new passcode
    localStorage.setItem(`passcode_${currentUser.uid}`, newPasscode);
    
    // Save to user data
    if (currentUser) {
        saveUserData(currentUser.uid);
    }
    
    // Update display
    updatePasscodeDisplay();
    
    // Close modal
    closeChangePasscodeModal();
    
    // Show success message
    alert(`✅ Passcode changed successfully!

Your new passcode is: ${newPasscode}

Please remember it to access your vault.`);
}

/**
 * Toggle auto-lock setting
 */
function toggleAutoLock(enabled) {
    if (!currentUser) return;
    
    localStorage.setItem(`autoLock_${currentUser.uid}`, enabled.toString());
    
    if (enabled) {
        alert('Auto-lock enabled. Vault will lock after 5 minutes of inactivity.');
        startAutoLockTimer();
    } else {
        alert('Auto-lock disabled.');
        stopAutoLockTimer();
    }
}

/**
 * Toggle passcode hint setting
 */
function togglePasscodeHint(enabled) {
    if (!currentUser) return;
    
    localStorage.setItem(`showHint_${currentUser.uid}`, enabled.toString());
    
    if (enabled) {
        alert('Passcode hint will be shown on calculator screen.');
    } else {
        alert('Passcode hint hidden.');
    }
}

let autoLockTimer = null;

/**
 * Start auto-lock timer
 */
function startAutoLockTimer() {
    stopAutoLockTimer();
    
    autoLockTimer = setTimeout(() => {
        if (isAuthenticated) {
            lockVault();
            alert('Vault locked due to inactivity.');
        }
    }, 5 * 60 * 1000); // 5 minutes
}

/**
 * Stop auto-lock timer
 */
function stopAutoLockTimer() {
    if (autoLockTimer) {
        clearTimeout(autoLockTimer);
        autoLockTimer = null;
    }
}

/**
 * Reset auto-lock timer on user activity
 */
function resetAutoLockTimer() {
    if (!currentUser) return;
    
    const autoLockEnabled = localStorage.getItem(`autoLock_${currentUser.uid}`) === 'true';
    
    if (autoLockEnabled && isAuthenticated) {
        startAutoLockTimer();
    }
}

/**
 * Manually trigger full save of all data to account
 * Use this for critical save operations
 */
async function manualSaveAllData() {
    if (!currentUser || !isAuthenticated) {
        console.warn('Cannot save: User not authenticated');
        return false;
    }
    
    showProgressIndicator('Saving all data to your account...');
    
    try {
        // Clear any pending debounced saves
        if (saveToStorageTimer) {
            clearTimeout(saveToStorageTimer);
            saveToStorageTimer = null;
        }
        if (saveUserDataTimer) {
            clearTimeout(saveUserDataTimer);
            saveUserDataTimer = null;
        }
        
        // Immediate save to all locations
        saveToStorage(); // localStorage
        await saveUserData(currentUser.uid); // Account data
        
        hideProgressIndicator();
        
        showAuthSuccess(`All data saved permanently to ${currentUser.email}`);
        console.log(`✨ Manual save complete: ${hiddenFiles.length} files, ${hiddenApps.length} apps`);
        
        return true;
    } catch (error) {
        hideProgressIndicator();
        console.error('Manual save failed:', error);
        showAuthError('Failed to save data. Please try again.');
        return false;
    }
}

// Reset timer on user activity
if (typeof document !== 'undefined') {
    ['click', 'keypress', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetAutoLockTimer);
    });
}
