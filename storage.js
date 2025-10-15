// Device Storage Management
// Handles connection to device storage for saving multiple files and media

/**
 * Storage configuration
 */
const STORAGE_CONFIG = {
    useIndexedDB: true, // Use IndexedDB for larger files
    useFSAPI: false, // File System Access API (Chrome only)
    maxFileSize: 100 * 1024 * 1024, // 100MB per file
    maxItems: 1000, // Maximum items to store
    dbName: 'VaultStorage',
    dbVersion: 3, // Incremented version for new tables (accounts, cloudData)
    storeName: 'media',
    batchSize: 50 // Process items in batches for better performance
};

let db = null;

/**
 * Initialize IndexedDB connection for device storage
 */
async function initializeStorage() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            console.warn('IndexedDB not supported, using localStorage fallback');
            resolve(false);
            return;
        }

        const request = indexedDB.open(STORAGE_CONFIG.dbName, STORAGE_CONFIG.dbVersion);

        request.onerror = () => {
            console.error('Failed to open IndexedDB:', request.error);
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('✅ Connected to device storage (IndexedDB)');
            resolve(true);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            const oldVersion = event.oldVersion;
            
            // Create object store for media files
            if (!database.objectStoreNames.contains(STORAGE_CONFIG.storeName)) {
                const objectStore = database.createObjectStore(STORAGE_CONFIG.storeName, { 
                    keyPath: 'id',
                    autoIncrement: true 
                });
                
                // Create indexes for efficient querying (optimized for 1000+ items)
                objectStore.createIndex('fileName', 'fileName', { unique: false });
                objectStore.createIndex('fileType', 'fileType', { unique: false });
                objectStore.createIndex('dateAdded', 'dateAdded', { unique: false });
                objectStore.createIndex('size', 'size', { unique: false });
                objectStore.createIndex('userId', 'userId', { unique: false }); // For multi-user support
                
                console.log('📦 Storage database created with optimized indexes');
            } else if (oldVersion < 2) {
                // Upgrade existing database to version 2
                const transaction = event.target.transaction;
                const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
                
                // Add new index if upgrading from version 1
                if (!objectStore.indexNames.contains('userId')) {
                    objectStore.createIndex('userId', 'userId', { unique: false });
                    console.log('📦 Storage database upgraded to version 2');
                }
            }
            
            // Create object store for user accounts (cross-device login)
            if (!database.objectStoreNames.contains('accounts')) {
                const accountsStore = database.createObjectStore('accounts', { 
                    keyPath: 'email' // Email as primary key
                });
                
                accountsStore.createIndex('uid', 'uid', { unique: true });
                accountsStore.createIndex('createdAt', 'createdAt', { unique: false });
                
                console.log('👤 Accounts database created for cross-device login');
            }
            
            // Create object store for cloud data (cross-device sync)
            if (!database.objectStoreNames.contains('cloudData')) {
                const cloudStore = database.createObjectStore('cloudData', { 
                    keyPath: 'userId' // User ID as primary key
                });
                
                cloudStore.createIndex('lastSync', 'lastSync', { unique: false });
                
                console.log('☁️ Cloud data database created for cross-device sync');
            }
        };
    });
}

/**
 * Get item count in storage
 */
async function getItemCount() {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const request = objectStore.count();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Save file to device storage (IndexedDB)
 */
async function saveToDeviceStorage(fileData) {
    if (!db) {
        await initializeStorage();
    }

    // Check if we've reached the max items limit
    const count = await getItemCount();
    if (count >= STORAGE_CONFIG.maxItems) {
        throw new Error(`Storage limit reached. Maximum ${STORAGE_CONFIG.maxItems} items allowed.`);
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);

        // Add userId if authenticated user exists
        const dataToSave = {
            ...fileData,
            userId: (typeof currentUser !== 'undefined' && currentUser) ? currentUser.uid : 'anonymous'
        };

        const request = objectStore.add(dataToSave);

        request.onsuccess = () => {
            console.log(`✅ File saved to device storage: ${fileData.fileName} (${count + 1}/${STORAGE_CONFIG.maxItems})`);
            resolve(request.result); // Returns the generated ID
        };

        request.onerror = () => {
            console.error('❌ Failed to save file:', request.error);
            reject(request.error);
        };
    });
}

/**
 * Load all files from device storage (paginated for performance)
 */
async function loadFromDeviceStorage(options = {}) {
    if (!db) {
        await initializeStorage();
    }

    const { offset = 0, limit = 1000, sortBy = 'dateAdded', sortOrder = 'desc' } = options;

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        
        // Use index for sorting if available
        let source = objectStore;
        if (objectStore.indexNames.contains(sortBy)) {
            source = objectStore.index(sortBy);
        }
        
        const direction = sortOrder === 'asc' ? 'next' : 'prev';
        const request = source.openCursor(null, direction);
        
        const results = [];
        let skipped = 0;

        request.onsuccess = (event) => {
            const cursor = event.target.result;
            
            if (cursor) {
                if (skipped < offset) {
                    skipped++;
                    cursor.continue();
                    return;
                }
                
                if (results.length < limit) {
                    results.push(cursor.value);
                    cursor.continue();
                } else {
                    // Reached limit
                    console.log(`📂 Loaded ${results.length} files from device storage (offset: ${offset})`);
                    resolve(results);
                }
            } else {
                // No more items
                console.log(`📂 Loaded ${results.length} files from device storage (all items)`);
                resolve(results);
            }
        };

        request.onerror = () => {
            console.error('❌ Failed to load files:', request.error);
            reject(request.error);
        };
    });
}

/**
 * Search files by name or type
 */
async function searchFiles(query, searchType = 'fileName') {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        
        const results = [];
        const request = objectStore.openCursor();

        request.onsuccess = (event) => {
            const cursor = event.target.result;
            
            if (cursor) {
                const file = cursor.value;
                const queryLower = query.toLowerCase();
                
                let match = false;
                if (searchType === 'fileName' && file.fileName.toLowerCase().includes(queryLower)) {
                    match = true;
                } else if (searchType === 'fileType' && file.fileType.toLowerCase().includes(queryLower)) {
                    match = true;
                }
                
                if (match) {
                    results.push(file);
                }
                
                cursor.continue();
            } else {
                console.log(`🔍 Found ${results.length} files matching "${query}"`);
                resolve(results);
            }
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Get specific file from device storage
 */
async function getFromDeviceStorage(fileId) {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const request = objectStore.get(fileId);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Save multiple files to device storage in batch
 */
async function saveMultipleToDeviceStorage(filesData) {
    if (!db) {
        await initializeStorage();
    }

    // Check if we have space for all files
    const count = await getItemCount();
    const available = STORAGE_CONFIG.maxItems - count;
    
    if (filesData.length > available) {
        throw new Error(`Not enough space. Available: ${available}, Requested: ${filesData.length}`);
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const results = [];
        let completed = 0;

        transaction.oncomplete = () => {
            console.log(`✅ Batch saved ${results.length} files to device storage`);
            resolve(results);
        };

        transaction.onerror = () => {
            console.error('❌ Batch save failed:', transaction.error);
            reject(transaction.error);
        };

        // Add userId to all files
        const userId = (typeof currentUser !== 'undefined' && currentUser) ? currentUser.uid : 'anonymous';

        filesData.forEach((fileData, index) => {
            const dataToSave = { ...fileData, userId };
            const request = objectStore.add(dataToSave);
            
            request.onsuccess = () => {
                results.push({ id: request.result, fileName: fileData.fileName, success: true });
                completed++;
            };

            request.onerror = () => {
                results.push({ fileName: fileData.fileName, success: false, error: request.error });
                completed++;
            };
        });
    });
}

/**
 * Delete file from device storage
 */
async function deleteFromDeviceStorage(fileId) {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const request = objectStore.delete(fileId);

        request.onsuccess = () => {
            console.log(`🗑️ File deleted from device storage: ID ${fileId}`);
            resolve(true);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Delete multiple files from device storage in batch
 */
async function deleteMultipleFromDeviceStorage(fileIds) {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const results = [];

        transaction.oncomplete = () => {
            console.log(`🗑️ Batch deleted ${results.filter(r => r.success).length} files from device storage`);
            resolve(results);
        };

        transaction.onerror = () => {
            console.error('❌ Batch delete failed:', transaction.error);
            reject(transaction.error);
        };

        fileIds.forEach(fileId => {
            const request = objectStore.delete(fileId);
            
            request.onsuccess = () => {
                results.push({ id: fileId, success: true });
            };

            request.onerror = () => {
                results.push({ id: fileId, success: false, error: request.error });
            };
        });
    });
}

/**
 * Get storage usage statistics (optimized for 1000+ items)
 */
async function getStorageStats() {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        
        // Use cursor for better performance with large datasets
        let totalSize = 0;
        let fileCount = 0;
        const filesByType = {};
        
        const request = objectStore.openCursor();

        request.onsuccess = (event) => {
            const cursor = event.target.result;
            
            if (cursor) {
                const file = cursor.value;
                fileCount++;
                totalSize += (file.size || 0);
                
                const type = file.fileType || 'unknown';
                const category = getFileCategory(type);
                filesByType[category] = (filesByType[category] || 0) + 1;
                
                cursor.continue();
            } else {
                // All items processed
                const stats = {
                    totalFiles: fileCount,
                    totalSize: totalSize,
                    formattedSize: formatFileSize(totalSize),
                    filesByType: filesByType,
                    maxItems: STORAGE_CONFIG.maxItems,
                    availableSlots: STORAGE_CONFIG.maxItems - fileCount,
                    percentFull: ((fileCount / STORAGE_CONFIG.maxItems) * 100).toFixed(2)
                };
                
                resolve(stats);
            }
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Get file category from MIME type
 */
function getFileCategory(mimeType) {
    if (mimeType.startsWith('image/')) return 'Images';
    if (mimeType.startsWith('video/')) return 'Videos';
    if (mimeType.startsWith('audio/')) return 'Audio';
    if (mimeType.includes('pdf')) return 'Documents';
    if (mimeType.includes('text/')) return 'Text';
    return 'Other';
}

/**
 * Request persistent storage quota (prevents automatic deletion)
 */
async function requestPersistentStorage() {
    if (navigator.storage && navigator.storage.persist) {
        const isPersisted = await navigator.storage.persist();
        console.log(`Persistent storage granted: ${isPersisted}`);
        return isPersisted;
    }
    return false;
}

/**
 * Check storage quota
 */
async function checkStorageQuota() {
    if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        const percentUsed = (estimate.usage / estimate.quota) * 100;
        
        return {
            used: estimate.usage,
            quota: estimate.quota,
            percentUsed: percentUsed.toFixed(2),
            usedFormatted: formatFileSize(estimate.usage),
            quotaFormatted: formatFileSize(estimate.quota),
            available: estimate.quota - estimate.usage,
            availableFormatted: formatFileSize(estimate.quota - estimate.usage)
        };
    }
    return null;
}

/**
 * Import multiple files from device
 */
async function importMultipleFiles() {
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '*/*'; // Accept all file types
        
        input.onchange = async (event) => {
            const files = Array.from(event.target.files);
            console.log(`📥 Importing ${files.length} files from device`);
            
            const results = [];
            for (const file of files) {
                try {
                    await processFileToStorage(file);
                    results.push({ success: true, fileName: file.name });
                } catch (error) {
                    console.error(`Failed to import ${file.name}:`, error);
                    results.push({ success: false, fileName: file.name, error: error.message });
                }
            }
            
            resolve(results);
        };
        
        input.click();
    });
}

/**
 * Process and save file to device storage
 */
async function processFileToStorage(file) {
    // Check file size
    if (file.size > STORAGE_CONFIG.maxFileSize) {
        throw new Error(`File too large. Max size: ${formatFileSize(STORAGE_CONFIG.maxFileSize)}`);
    }

    // Read file
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Encrypt file
    const encryptedData = encryptFile(uint8Array);
    
    // Prepare file data for storage
    const fileData = {
        fileName: file.name,
        fileType: file.type,
        size: file.size,
        encryptedData: Array.from(encryptedData), // Convert to array for IndexedDB
        dateAdded: new Date().toISOString(),
        originalPath: file.webkitRelativePath || `/storage/emulated/0/Download/${file.name}`,
        lastModified: file.lastModified
    };

    // Save to IndexedDB
    const fileId = await saveToDeviceStorage(fileData);
    
    // Update hiddenFiles array
    hiddenFiles.push({
        id: fileId,
        name: fileData.fileName,
        type: fileData.fileType,
        size: fileData.size,
        encryptedData: new Uint8Array(fileData.encryptedData),
        pathInfo: {
            name: fileData.fileName,
            type: fileData.fileType,
            size: fileData.size,
            lastModified: fileData.lastModified,
            originalLocation: fileData.originalPath
        },
        dateHidden: fileData.dateAdded,
        storageId: fileId // Reference to IndexedDB
    });
    
    return fileId;
}

/**
 * Load all files from device storage to app
 */
async function syncFromDeviceStorage() {
    try {
        const files = await loadFromDeviceStorage();
        
        hiddenFiles = files.map(file => ({
            id: file.id,
            name: file.fileName,
            type: file.fileType,
            size: file.size,
            encryptedData: new Uint8Array(file.encryptedData),
            pathInfo: {
                name: file.fileName,
                type: file.fileType,
                size: file.size,
                lastModified: file.lastModified,
                originalLocation: file.originalPath
            },
            dateHidden: file.dateAdded,
            storageId: file.id
        }));
        
        console.log(`✅ Synced ${hiddenFiles.length} files from device storage`);
        return hiddenFiles;
    } catch (error) {
        console.error('Failed to sync from device storage:', error);
        return [];
    }
}

/**
 * Export files to device download folder
 */
async function exportMultipleFiles(fileIds) {
    const results = [];
    
    for (const fileId of fileIds) {
        try {
            const file = hiddenFiles.find(f => f.id === fileId || f.storageId === fileId);
            if (file) {
                const decryptedData = decryptFile(file.encryptedData);
                const blob = new Blob([decryptedData], { type: file.type });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = file.name;
                a.click();
                URL.revokeObjectURL(url);
                
                results.push({ success: true, fileName: file.name });
                await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between downloads
            }
        } catch (error) {
            console.error(`Failed to export file ${fileId}:`, error);
            results.push({ success: false, fileId, error: error.message });
        }
    }
    
    return results;
}

/**
 * Clear device storage cache (with optional filters)
 */
async function clearDeviceStorageCache(options = {}) {
    if (!db) return;
    
    const { olderThan, fileType, keepRecent } = options;
    
    // If no filters, clear all
    if (!olderThan && !fileType && !keepRecent) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
            const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
            const request = objectStore.clear();
            
            request.onsuccess = () => {
                console.log('🗑️ Device storage cleared');
                hiddenFiles = [];
                resolve(true);
            };
            
            request.onerror = () => {
                reject(request.error);
            };
        });
    }
    
    // Selective deletion
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readwrite');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const request = objectStore.openCursor();
        
        const toDelete = [];
        const cutoffDate = olderThan ? new Date(Date.now() - olderThan) : null;
        
        request.onsuccess = (event) => {
            const cursor = event.target.result;
            
            if (cursor) {
                const file = cursor.value;
                let shouldDelete = false;
                
                if (cutoffDate && new Date(file.dateAdded) < cutoffDate) {
                    shouldDelete = true;
                }
                
                if (fileType && file.fileType.includes(fileType)) {
                    shouldDelete = true;
                }
                
                if (shouldDelete) {
                    toDelete.push(file.id);
                }
                
                cursor.continue();
            } else {
                // Delete collected IDs
                deleteMultipleFromDeviceStorage(toDelete)
                    .then(() => {
                        console.log(`🗑️ Cleared ${toDelete.length} files from device storage`);
                        // Update hiddenFiles array
                        hiddenFiles = hiddenFiles.filter(f => !toDelete.includes(f.id));
                        resolve(toDelete.length);
                    })
                    .catch(reject);
            }
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

/**
 * Show storage info modal (enhanced for 1000 items)
 */
async function showStorageInfo() {
    const stats = await getStorageStats();
    const quota = await checkStorageQuota();
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'storage-info-modal';
    
    let quotaInfo = '';
    if (quota) {
        quotaInfo = `
            <div style="background: #f9f9f9; border-radius: 10px; padding: 20px; margin-top: 20px;">
                <h4 style="margin-bottom: 15px;">📊 Device Storage Quota</h4>
                <div style="background: white; border-radius: 5px; padding: 15px; margin-bottom: 10px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>Used:</span>
                        <strong>${quota.usedFormatted}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>Available:</span>
                        <strong>${quota.availableFormatted}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Total:</span>
                        <strong>${quota.quotaFormatted}</strong>
                    </div>
                </div>
                <div style="background: #e0e0e0; border-radius: 10px; height: 20px; overflow: hidden;">
                    <div style="background: linear-gradient(90deg, #51cf66, #40c057); height: 100%; width: ${quota.percentUsed}%; transition: width 0.3s;"></div>
                </div>
                <p style="text-align: center; margin-top: 10px; color: #666; font-size: 0.9em;">${quota.percentUsed}% used</p>
            </div>
        `;
    }
    
    const filesByType = Object.entries(stats.filesByType)
        .map(([type, count]) => `<div style="display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #eee;"><span>${type}:</span><strong>${count}</strong></div>`)
        .join('');
    
    // Determine storage capacity color
    let capacityColor = '#51cf66'; // Green
    if (stats.percentFull > 80) capacityColor = '#ff6b6b'; // Red
    else if (stats.percentFull > 60) capacityColor = '#ffd43b'; // Yellow
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <h3 style="margin-bottom: 20px;">💾 Storage Information</h3>
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
                <div style="text-align: center;">
                    <div style="font-size: 3em; margin-bottom: 10px;">📁</div>
                    <h2 style="margin: 0;">${stats.totalFiles}</h2>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">Total Files Stored</p>
                </div>
            </div>
            
            <div style="background: #f9f9f9; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
                <h4 style="margin-bottom: 15px;">📦 Storage Capacity</h4>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>Files Stored:</span>
                    <strong style="color: ${capacityColor};">${stats.totalFiles} / ${stats.maxItems}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                    <span>Available Slots:</span>
                    <strong style="color: #667eea;">${stats.availableSlots}</strong>
                </div>
                <div style="background: #e0e0e0; border-radius: 10px; height: 25px; overflow: hidden; margin-bottom: 10px;">
                    <div style="background: linear-gradient(90deg, ${capacityColor}, ${capacityColor}); height: 100%; width: ${stats.percentFull}%; transition: width 0.3s; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 0.85em;">
                        ${stats.percentFull}%
                    </div>
                </div>
                <p style="text-align: center; color: #666; font-size: 0.9em; margin: 0;">
                    ${stats.percentFull >= 90 ? '⚠️ Nearly full!' : stats.percentFull >= 70 ? '🔵 Consider cleaning up old files' : '✅ Plenty of space available'}
                </p>
            </div>
            
            <div style="background: #f9f9f9; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
                <h4 style="margin-bottom: 15px;">📀 Data Usage</h4>
                <div style="font-size: 2em; text-align: center; margin: 20px 0; color: #667eea;">
                    <strong>${stats.formattedSize}</strong>
                </div>
                <p style="text-align: center; color: #666; font-size: 0.9em; margin: 0;">Total size of encrypted files</p>
            </div>
            
            <div style="background: #f9f9f9; border-radius: 10px; padding: 20px;">
                <h4 style="margin-bottom: 15px;">📂 Files by Category</h4>
                ${filesByType || '<p style="color: #999; text-align: center;">No files yet</p>'}
            </div>
            
            ${quotaInfo}
            
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button class="btn-action" onclick="optimizeStorage()" style="flex: 1; background: #667eea;">Optimize Storage</button>
                <button class="btn-cancel" onclick="closeStorageInfo()" style="flex: 1;">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

/**
 * Close storage info modal
 */
function closeStorageInfo() {
    const modal = document.getElementById('storage-info-modal');
    if (modal) modal.remove();
}

/**
 * Optimize storage by removing duplicates and cleaning up
 */
async function optimizeStorage() {
    if (!confirm('This will remove duplicate files and optimize storage. Continue?')) {
        return;
    }
    
    showProgressIndicator('Optimizing storage...');
    
    try {
        const files = await loadFromDeviceStorage({ limit: STORAGE_CONFIG.maxItems });
        const seen = new Map();
        const duplicates = [];
        
        // Find duplicates based on file name and size
        files.forEach(file => {
            const key = `${file.fileName}_${file.size}`;
            if (seen.has(key)) {
                duplicates.push(file.id);
            } else {
                seen.set(key, file.id);
            }
        });
        
        if (duplicates.length > 0) {
            await deleteMultipleFromDeviceStorage(duplicates);
            hideProgressIndicator();
            alert(`✅ Optimized! Removed ${duplicates.length} duplicate file(s).`);
            closeStorageInfo();
            // Refresh if vault is open
            if (typeof listHiddenFiles !== 'undefined') {
                listHiddenFiles();
            }
        } else {
            hideProgressIndicator();
            alert('✅ Storage is already optimized. No duplicates found.');
        }
    } catch (error) {
        console.error('Optimization failed:', error);
        hideProgressIndicator();
        alert('❌ Optimization failed. Please try again.');
    }
}

/**
 * Close storage info modal
 */
function closeStorageInfo() {
    const modal = document.getElementById('storage-info-modal');
    if (modal) modal.remove();
}

// Initialize storage on app load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('🚀 Initializing device storage for up to 1000 items...');
        
        await initializeStorage();
        await requestPersistentStorage();
        
        // Sync files from device storage
        await syncFromDeviceStorage();
        
        // Log storage capacity
        const count = await getItemCount();
        const stats = await getStorageStats();
        
        console.log(`📱 Device storage connected and ready`);
        console.log(`📊 Capacity: ${count}/${STORAGE_CONFIG.maxItems} items (${stats.percentFull}% full)`);
        console.log(`💾 Size: ${stats.formattedSize}`);
        
        // Warn if storage is getting full
        if (stats.percentFull >= 90) {
            console.warn('⚠️ Storage is nearly full! Consider cleaning up old files.');
        }
    } catch (error) {
        console.error('Failed to initialize device storage:', error);
    }
});

/**
 * Export files by category
 */
async function exportFilesByCategory(category) {
    const files = await loadFromDeviceStorage({ limit: STORAGE_CONFIG.maxItems });
    const filteredFiles = files.filter(file => {
        const fileCategory = getFileCategory(file.fileType);
        return fileCategory === category;
    });
    
    if (filteredFiles.length === 0) {
        alert(`No ${category} files found.`);
        return;
    }
    
    if (!confirm(`Export ${filteredFiles.length} ${category} file(s)?`)) {
        return;
    }
    
    const fileIds = filteredFiles.map(f => f.id);
    await exportMultipleFiles(fileIds);
}

/**
 * Get files by date range
 */
async function getFilesByDateRange(startDate, endDate) {
    if (!db) {
        await initializeStorage();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORAGE_CONFIG.storeName], 'readonly');
        const objectStore = transaction.objectStore(STORAGE_CONFIG.storeName);
        const index = objectStore.index('dateAdded');
        
        const range = IDBKeyRange.bound(startDate.toISOString(), endDate.toISOString());
        const request = index.getAll(range);

        request.onsuccess = () => {
            console.log(`📅 Found ${request.result.length} files in date range`);
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}
