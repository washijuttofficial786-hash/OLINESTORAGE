# Device Storage Integration Guide

## Overview
The Calculator Vault app now uses **IndexedDB** for efficient device storage, allowing you to store multiple files and media with better performance and larger capacity.

## Key Features

### 💾 IndexedDB Storage
- **Persistent Storage**: Data survives browser restarts and sessions
- **Large Capacity**: Store up to 100MB per file
- **Efficient**: Better performance than localStorage for large files
- **Indexed**: Fast searching and retrieval by file name, type, date, and size

### 📊 Storage Management
- **Real-time Statistics**: View total files, storage usage, and file breakdown
- **Quota Monitoring**: Check available storage space on your device
- **Automatic Sync**: Files automatically sync between IndexedDB and app memory

## How It Works

### Storage Architecture
```
Device Storage (IndexedDB)
    ├── Database: VaultStorage
    └── Object Store: media
        ├── Index: fileName
        ├── Index: fileType
        ├── Index: dateAdded
        └── Index: size
```

### Data Flow
```
Import Files → Encrypt → Save to IndexedDB → Update App Memory → Display in Vault
                                ↓
                        Backup to localStorage
```

### File Processing
1. **Select Files**: Choose multiple files at once
2. **Encryption**: Files are encrypted using XOR algorithm
3. **Storage**: Encrypted data saved to IndexedDB
4. **Indexing**: File metadata indexed for quick retrieval
5. **Sync**: App memory updated with file references

## Storage Limits

| Storage Type | Capacity | Persistence |
|-------------|----------|-------------|
| IndexedDB | ~50% of available disk space | Persistent |
| Per File | 100MB max | N/A |
| Total Files | Limited by storage quota | N/A |

## Usage Examples

### Import Multiple Files
```javascript
// Button click handler
await importMultipleFilesHandler();

// This triggers:
// 1. File selector (multiple files)
// 2. Progress indicator
// 3. Encrypt each file
// 4. Save to IndexedDB
// 5. Update vault display
```

### View Storage Info
```javascript
// Check storage statistics
const stats = await getStorageStats();
console.log(`Total files: ${stats.totalFiles}`);
console.log(`Total size: ${stats.formattedSize}`);

// Check device quota
const quota = await checkStorageQuota();
console.log(`Available: ${quota.availableFormatted}`);
```

### Export All Files
```javascript
// Export all files at once
await exportAllFiles();

// This:
// 1. Shows progress indicator
// 2. Decrypts each file
// 3. Downloads to device
// 4. Shows completion status
```

## Storage Statistics

The app tracks and displays:

### File Metrics
- **Total Files**: Count of hidden files
- **Total Size**: Combined size of all files
- **Files by Type**: Breakdown by category
  - Images
  - Videos
  - Audio
  - Documents
  - Text
  - Other

### Device Quota
- **Used Space**: How much storage is used
- **Available Space**: Remaining storage capacity
- **Total Quota**: Total available storage
- **Percentage Used**: Visual indicator

## Performance Benefits

### vs. localStorage
| Feature | IndexedDB | localStorage |
|---------|-----------|--------------|
| Max Size | ~50% disk space | ~5-10MB |
| Performance | Fast (async) | Slower (sync) |
| File Types | All types | Text/JSON only |
| Indexing | Yes | No |
| Transactions | Yes | No |

### Optimization
- **Asynchronous**: Non-blocking operations
- **Indexed Queries**: Fast file lookups
- **Batch Operations**: Import/export multiple files efficiently
- **Progress Tracking**: Real-time feedback for long operations

## Browser Support

| Browser | IndexedDB | Persistent Storage |
|---------|-----------|-------------------|
| Chrome | ✅ Yes | ✅ Yes |
| Firefox | ✅ Yes | ✅ Yes |
| Safari | ✅ Yes | ⚠️ Limited |
| Edge | ✅ Yes | ✅ Yes |
| Opera | ✅ Yes | ✅ Yes |

## Troubleshooting

### Storage Full
**Problem**: Can't import more files
**Solution**: 
1. Click "Storage Info" to check quota
2. Export and remove unnecessary files
3. Clear browser cache if needed

### Sync Issues
**Problem**: Files not showing after restart
**Solution**:
1. Refresh the page
2. Files auto-sync from IndexedDB
3. Check console for errors

### Performance Slow
**Problem**: Import/export taking too long
**Solution**:
1. Reduce file sizes
2. Import fewer files at once
3. Check device storage speed

## API Reference

### Core Storage Functions

#### `initializeStorage()`
Initialize connection to IndexedDB
```javascript
await initializeStorage();
// Returns: true if successful
```

#### `saveToDeviceStorage(fileData)`
Save file to device storage
```javascript
const fileId = await saveToDeviceStorage({
    fileName: 'photo.jpg',
    fileType: 'image/jpeg',
    size: 1024000,
    encryptedData: [/* array */],
    dateAdded: new Date().toISOString()
});
```

#### `loadFromDeviceStorage()`
Load all files from storage
```javascript
const files = await loadFromDeviceStorage();
// Returns: Array of file objects
```

#### `getStorageStats()`
Get storage statistics
```javascript
const stats = await getStorageStats();
// Returns: { totalFiles, totalSize, formattedSize, filesByType }
```

#### `checkStorageQuota()`
Check device storage quota
```javascript
const quota = await checkStorageQuota();
// Returns: { used, quota, percentUsed, available }
```

## Best Practices

### 1. File Size Management
- Keep files under 100MB
- Compress large videos before hiding
- Use appropriate file formats

### 2. Regular Backups
- Export important files regularly
- Use the export all feature
- Keep backups on external storage

### 3. Storage Monitoring
- Check storage info periodically
- Remove unnecessary files
- Monitor quota usage

### 4. Performance
- Import files in batches
- Avoid very large files
- Clear cache when needed

## Security Considerations

### Encryption
- All files encrypted before storage
- Encryption keys stored separately
- Decryption only on access/restore

### Data Persistence
- Request persistent storage to prevent auto-deletion
- Data survives browser restarts
- Protected by passcode access

### Privacy
- Files stored locally on device
- No cloud upload
- Complete offline functionality

## Migration Notes

### From localStorage to IndexedDB
The app automatically:
1. Uses IndexedDB as primary storage
2. Keeps localStorage as backup
3. Syncs between both storage systems
4. Handles fallback gracefully

### Legacy Support
- Works without IndexedDB (uses localStorage)
- Graceful degradation
- Automatic feature detection

## Future Enhancements

Potential improvements:
- [ ] Cloud backup integration
- [ ] AES-256 encryption
- [ ] File compression
- [ ] Multiple vaults
- [ ] Shared storage (multi-device)
- [ ] Incremental backup
- [ ] Storage optimization

## Console Commands

Useful commands for debugging:

```javascript
// Check storage connection
console.log(db); // IndexedDB instance

// Get all files
const files = await loadFromDeviceStorage();
console.log(files);

// Get storage stats
const stats = await getStorageStats();
console.log(stats);

// Get quota info
const quota = await checkStorageQuota();
console.log(quota);

// Clear all storage
await clearDeviceStorageCache();
```

## Support

For issues or questions:
1. Check browser console for errors
2. Verify IndexedDB is supported
3. Check storage quota availability
4. Clear browser data if needed

---

**Note**: This is a demonstration app. For production use, implement proper encryption (AES-256) and security measures.
