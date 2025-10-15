# 🚀 Quick Reference - 1000 Item Storage

## At a Glance

| Feature | Value |
|---------|-------|
| **Maximum Files** | 1,000 items |
| **Max File Size** | 100 MB per file |
| **Storage Type** | IndexedDB (persistent) |
| **Performance** | Optimized for large datasets |
| **Data Persistence** | Survives browser restarts |

---

## 🎯 Quick Actions

### Check Storage Capacity
```javascript
const stats = await getStorageStats();
console.log(`${stats.totalFiles}/${stats.maxItems} items`);
console.log(`${stats.percentFull}% full`);
```

### View in UI
1. Open vault (enter passcode 1234, press =)
2. Click **"Storage Info"** button
3. See: Items stored, Available slots, Capacity %

### Check Before Import
```javascript
const count = await getItemCount();
const available = 1000 - count;
console.log(`Can add ${available} more files`);
```

---

## ⚠️ Warnings

| Capacity | Status | Action |
|----------|--------|--------|
| 0-60% | 🟢 Good | Continue normally |
| 61-80% | 🟡 Caution | Consider cleanup |
| 81-90% | 🟠 Warning | Clean up soon |
| 91-100% | 🔴 Critical | Delete files now |

---

## 🔧 Management Commands

### Optimize Storage
```javascript
await optimizeStorage(); // Removes duplicates
```

### Clear Old Files
```javascript
// Delete files older than 30 days
await clearDeviceStorageCache({
    olderThan: 30 * 24 * 60 * 60 * 1000
});
```

### Export by Category
```javascript
await exportFilesByCategory('Images');  // Export all images
await exportFilesByCategory('Videos');  // Export all videos
```

### Batch Delete
```javascript
const ids = [1, 2, 3, 4, 5];
await deleteMultipleFromDeviceStorage(ids);
```

---

## 📊 Statistics

### What's Tracked
- Total files stored (X/1000)
- Available slots (1000 - X)
- Capacity percentage
- Total data size
- Files by category (Images, Videos, etc.)
- Device storage quota

### Access Stats
```javascript
const stats = await getStorageStats();
// Returns: totalFiles, availableSlots, percentFull, 
//          formattedSize, filesByType, maxItems
```

---

## ⚡ Performance Tips

### ✅ DO
- Use batch operations for multiple files
- Load files with pagination (50-100 at a time)
- Optimize storage regularly
- Monitor capacity before importing

### ❌ DON'T
- Load all 1000 files at once
- Save files one-by-one in a loop
- Ignore capacity warnings
- Skip optimization

---

## 🆘 Troubleshooting

### "Storage limit reached" Error
1. Check capacity: `await getStorageStats()`
2. Delete old files: `clearDeviceStorageCache()`
3. Optimize: `await optimizeStorage()`
4. Export and delete: `await exportAllFiles()`

### Slow Performance
1. Use pagination when loading
2. Reduce batch sizes
3. Optimize storage
4. Clear old data

### Out of Disk Space
1. Check quota: `await checkStorageQuota()`
2. Export files to free space
3. Delete unnecessary files
4. Consider compression

---

## 🎓 Learn More

- **Full Guide**: [STORAGE_CAPACITY_GUIDE.md](./STORAGE_CAPACITY_GUIDE.md)
- **Basic Usage**: [STORAGE_GUIDE.md](./STORAGE_GUIDE.md)
- **Implementation**: [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)
- **Overview**: [README.md](./README.md)

---

## 💡 Pro Tips

1. **Monitor regularly**: Check capacity after importing files
2. **Optimize monthly**: Remove duplicates every 30 days
3. **Export before delete**: Always export important files first
4. **Use categories**: Organize by file type for easier management
5. **Test first**: Use test-storage-capacity.html to verify

---

**Remember**: 1000 items is a lot! Use wisely and optimize regularly. 🚀
