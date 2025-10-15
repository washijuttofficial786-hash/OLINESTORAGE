# Storage Capacity Guide - 1000 Items Support

## Overview
The vault app now supports storing up to **1000 items** permanently using optimized IndexedDB device storage. This guide explains the enhanced storage capabilities and best practices.

---

## 🚀 Key Features

### 1. **Large Capacity Storage**
- **Maximum Items**: 1,000 files
- **Max File Size**: 100MB per file
- **Total Capacity**: Limited only by device storage (~50% of disk space)
- **Persistent Storage**: Files survive browser cache clearing

### 2. **Performance Optimizations**
- **Indexed Queries**: Fast searching and sorting with database indexes
- **Cursor-based Loading**: Efficient loading of large datasets
- **Batch Operations**: Process multiple files simultaneously
- **Lazy Loading**: Load only what you need

### 3. **Storage Management**
- **Real-time Capacity Monitoring**: Track usage percentage
- **Duplicate Detection**: Automatic optimization
- **Selective Cleanup**: Remove files by date or type
- **Category Organization**: Group files by type

---

## 📊 Storage Configuration

```javascript
const STORAGE_CONFIG = {
    useIndexedDB: true,           // Use IndexedDB for storage
    maxFileSize: 100 * 1024 * 1024, // 100MB per file
    maxItems: 1000,                // Maximum 1000 items
    dbName: 'VaultStorage',        // Database name
    dbVersion: 2,                  // Schema version
    storeName: 'media',            // Object store name
    batchSize: 50                  // Batch processing size
};
```

---

## 🔧 Core Functions

### Check Storage Capacity
```javascript
const stats = await getStorageStats();
console.log(`Files: ${stats.totalFiles}/${stats.maxItems}`);
console.log(`Available: ${stats.availableSlots} slots`);
console.log(`Capacity: ${stats.percentFull}%`);
```

### Get Item Count
```javascript
const count = await getItemCount();
console.log(`Currently storing ${count} items`);
```

### Save Files (with capacity check)
```javascript
try {
    const fileId = await saveToDeviceStorage(fileData);
    console.log('File saved:', fileId);
} catch (error) {
    if (error.message.includes('Storage limit')) {
        alert('Storage full! Please delete some files.');
    }
}
```

### Batch Save Multiple Files
```javascript
const results = await saveMultipleToDeviceStorage(filesArray);
console.log(`Saved ${results.filter(r => r.success).length} files`);
```

### Load Files with Pagination
```javascript
// Load first 100 files
const files = await loadFromDeviceStorage({
    offset: 0,
    limit: 100,
    sortBy: 'dateAdded',
    sortOrder: 'desc'
});
```

### Search Files
```javascript
// Search by file name
const results = await searchFiles('photo', 'fileName');

// Search by file type
const videos = await searchFiles('video', 'fileType');
```

### Delete Multiple Files
```javascript
const fileIds = [1, 2, 3, 4, 5];
const results = await deleteMultipleFromDeviceStorage(fileIds);
console.log(`Deleted ${results.filter(r => r.success).length} files`);
```

### Get Files by Date Range
```javascript
const startDate = new Date('2025-01-01');
const endDate = new Date('2025-12-31');
const files = await getFilesByDateRange(startDate, endDate);
```

---

## 🎯 Storage Management UI

### View Storage Information
```javascript
// Opens detailed storage info modal
await showStorageInfo();
```

**Displays:**
- Total files stored (X/1000)
- Available slots
- Capacity percentage with color coding:
  - 🟢 Green (0-60%): Plenty of space
  - 🟡 Yellow (61-80%): Consider cleanup
  - 🔴 Red (81-100%): Nearly full
- Data usage (total size)
- Files by category
- Device storage quota

### Optimize Storage
```javascript
// Removes duplicate files
await optimizeStorage();
```

### Selective Cleanup
```javascript
// Delete files older than 30 days
await clearDeviceStorageCache({
    olderThan: 30 * 24 * 60 * 60 * 1000
});

// Delete by file type
await clearDeviceStorageCache({
    fileType: 'video'
});

// Clear all
await clearDeviceStorageCache();
```

### Export by Category
```javascript
// Export all images
await exportFilesByCategory('Images');

// Export all videos
await exportFilesByCategory('Videos');
```

---

## 📋 Database Schema

### Object Store: `media`
```javascript
{
    id: 123,                    // Auto-increment primary key
    fileName: "photo.jpg",      // File name
    fileType: "image/jpeg",     // MIME type
    size: 2048576,              // Size in bytes
    encryptedData: [/* ... */], // Encrypted file data
    dateAdded: "2025-10-16T...", // ISO timestamp
    originalPath: "/path/...",  // Original location
    lastModified: 1729080000000, // Unix timestamp
    userId: "user123"           // User identifier
}
```

### Indexes (for fast queries)
- `fileName` - Search by name
- `fileType` - Filter by type
- `dateAdded` - Sort by date
- `size` - Sort by size
- `userId` - Filter by user

---

## ⚡ Performance Best Practices

### 1. **Use Batch Operations**
```javascript
// ❌ Bad: Save one by one
for (const file of files) {
    await saveToDeviceStorage(file);
}

// ✅ Good: Save in batch
await saveMultipleToDeviceStorage(files);
```

### 2. **Use Pagination for Large Lists**
```javascript
// ❌ Bad: Load all 1000 items
const allFiles = await loadFromDeviceStorage({ limit: 1000 });

// ✅ Good: Load in pages
const page1 = await loadFromDeviceStorage({ offset: 0, limit: 50 });
const page2 = await loadFromDeviceStorage({ offset: 50, limit: 50 });
```

### 3. **Use Indexes for Filtering**
```javascript
// ✅ Good: Use index-based queries
const recentFiles = await loadFromDeviceStorage({
    sortBy: 'dateAdded',
    sortOrder: 'desc',
    limit: 100
});
```

### 4. **Clean Up Regularly**
```javascript
// Run optimization monthly
setInterval(async () => {
    const stats = await getStorageStats();
    if (stats.percentFull > 80) {
        await optimizeStorage();
    }
}, 30 * 24 * 60 * 60 * 1000); // 30 days
```

---

## 📈 Capacity Monitoring

### Automatic Warnings
The system automatically logs warnings when storage reaches:
- **90%**: "Nearly full! Consider cleaning up old files."
- **80%**: "Consider cleaning up old files" (in UI)

### Check Capacity Before Import
```javascript
async function canImportFiles(fileCount) {
    const stats = await getStorageStats();
    return stats.availableSlots >= fileCount;
}

// Usage
if (await canImportFiles(10)) {
    await importMultipleFiles();
} else {
    alert('Not enough storage space!');
}
```

---

## 🔒 Data Persistence

### Request Persistent Storage
The app automatically requests persistent storage to prevent data loss:
```javascript
await requestPersistentStorage();
```

This ensures:
- Files survive browser cache clearing
- Data is not evicted under storage pressure
- Long-term storage guarantee

### Check Storage Quota
```javascript
const quota = await checkStorageQuota();
console.log(`Device allows: ${quota.quotaFormatted}`);
console.log(`You're using: ${quota.usedFormatted}`);
console.log(`Available: ${quota.availableFormatted}`);
```

---

## 🛠️ Troubleshooting

### Problem: "Storage limit reached"
**Solution:**
1. View storage info: `await showStorageInfo()`
2. Delete unnecessary files
3. Run optimization: `await optimizeStorage()`
4. Export old files and remove them

### Problem: Slow performance with many files
**Solution:**
1. Use pagination when loading files
2. Limit search results
3. Use indexed queries (by date, type, etc.)
4. Process in batches

### Problem: Out of device storage
**Solution:**
1. Check quota: `await checkStorageQuota()`
2. Export files to free space
3. Delete old files: `clearDeviceStorageCache({ olderThan: ... })`

---

## 📱 Platform Support

### IndexedDB Capacity by Platform
- **Chrome/Edge**: ~60% of disk space
- **Firefox**: ~50% of disk space  
- **Safari/iOS**: ~1GB (mobile), unlimited (desktop)
- **Android WebView**: Device-dependent

### Browser Compatibility
- ✅ Chrome 24+
- ✅ Firefox 16+
- ✅ Safari 10+
- ✅ Edge 12+
- ✅ Opera 15+

---

## 💡 Tips & Tricks

### 1. **Monitor Storage Regularly**
```javascript
// Check storage on vault unlock
vaultUI = async function() {
    const stats = await getStorageStats();
    if (stats.percentFull > 80) {
        showStorageWarning(stats);
    }
};
```

### 2. **Auto-cleanup Old Files**
```javascript
// Delete files older than 90 days automatically
async function autoCleanup() {
    const ninetyDaysAgo = 90 * 24 * 60 * 60 * 1000;
    await clearDeviceStorageCache({ olderThan: ninetyDaysAgo });
}
```

### 3. **Export Before Deleting**
```javascript
async function safeDelete(fileIds) {
    // Export first
    await exportMultipleFiles(fileIds);
    
    // Then delete
    await deleteMultipleFromDeviceStorage(fileIds);
}
```

### 4. **Category-based Management**
```javascript
// Get statistics by category
const stats = await getStorageStats();
console.log('Images:', stats.filesByType.Images);
console.log('Videos:', stats.filesByType.Videos);
console.log('Documents:', stats.filesByType.Documents);
```

---

## 🔐 Security Notes

1. **All files are encrypted** before storage using AES-256
2. **Encryption key** derived from user's password
3. **IndexedDB data** is sandboxed per domain
4. **No data transmission** - everything stays local
5. **Clear on logout** option available

---

## 📚 Related Documentation

- [STORAGE_GUIDE.md](./STORAGE_GUIDE.md) - Basic storage usage
- [QUICK_START.md](./QUICK_START.md) - Getting started
- [README.md](./README.md) - Project overview

---

## 🎉 Summary

The enhanced storage system provides:
- ✅ **1000 item capacity** with room to grow
- ✅ **Optimized performance** for large datasets
- ✅ **Smart management** with auto-cleanup and optimization
- ✅ **Real-time monitoring** of storage usage
- ✅ **Batch operations** for efficiency
- ✅ **Persistent storage** that survives cache clearing

**Your files are safe, organized, and easily accessible!** 🚀
