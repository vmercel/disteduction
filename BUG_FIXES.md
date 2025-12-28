# Bug Fixes Log

## 2025-12-25: Courses Tab Not Loading

### Issue
User reported: "courses tab does not load"

### Root Causes Identified
1. **Navigation route mismatch** - Course cards were navigating to old route path
2. **Missing error handling** - No visible error messages when course loading fails
3. **No loading indicators** - Users couldn't see when data was being fetched

### Fixes Applied

#### 1. Fixed Navigation Route (courses.tsx:51)
**Before:**
```typescript
router.push(`/(teacher)/course-detail?id=${item.id}`)
```

**After:**
```typescript
router.push(`/(teacher)/course/${item.id}`)
```

**Reason:** The route structure changed from `course-detail` to `course/[courseId]/index` but the navigation wasn't updated.

#### 2. Added Comprehensive Error Handling (courses.tsx:100-111)
```typescript
if (error) {
  return (
    <Screen style={styles.container}>
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.danger[500]} />
        <Text style={styles.errorTitle}>Error Loading Courses</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Text style={styles.errorDebug}>User ID: {user?.id || 'Not authenticated'}</Text>
      </View>
    </Screen>
  );
}
```

**Benefits:**
- Users see clear error messages instead of blank screens
- Debug info helps identify authentication issues
- Error state is visually distinct

#### 3. Enhanced Loading State (courses.tsx:89-98)
```typescript
if (loading) {
  return (
    <Screen style={styles.container}>
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        <Text style={styles.loadingText}>Loading courses...</Text>
      </View>
    </Screen>
  );
}
```

**Benefits:**
- Users see clear feedback during data fetching
- Prevents confusion about whether app is frozen

#### 4. Added Debug Logging (courses.tsx:21-27)
```typescript
useEffect(() => {
  console.log('[CoursesScreen] Mounted');
  console.log('[CoursesScreen] User:', user?.id);
  console.log('[CoursesScreen] Loading:', loading);
  console.log('[CoursesScreen] Courses count:', courses?.length);
  console.log('[CoursesScreen] Error:', error);
}, [user, loading, courses, error]);
```

**Benefits:**
- Easy debugging via console logs
- Track component state changes
- Identify authentication issues

### Files Modified
- `app/(teacher)/courses.tsx` - Navigation fix, error handling, loading state, debug logs
- Added error container styles
- Added loading text styles
- Added debug info styles

### Testing Recommendations
1. Test with authenticated teacher account
2. Test with no network connection (should show error)
3. Test with empty courses list (should show "No courses yet")
4. Test course card navigation (should go to course detail)
5. Check console logs for state tracking

### Previous Related Fixes

#### Bottom Navigation Tabs (2025-12-25)
**Issue:** Too many tabs showing (nested routes appearing as tabs)

**Fix:** Explicitly hid all nested routes in `_layout.tsx`:
```typescript
<Tabs.Screen name="course/[courseId]/index" options={{ href: null }} />
<Tabs.Screen name="course/[courseId]/analytics" options={{ href: null }} />
<Tabs.Screen name="exam/create" options={{ href: null }} />
<Tabs.Screen name="exam/[examId]/submissions" options={{ href: null }} />
<Tabs.Screen name="exam/[examId]/grade/[submissionId]" options={{ href: null }} />
```

#### Toast Function Signature (2025-12-25)
**Issue:** "Cannot read property 'bg' of undefined" in Toast component

**Fix:** Changed `showToast` signature from `(type, message)` to `(message, type)` to match actual usage across the app.

#### Theme Configuration (2025-12-25)
**Issue:** Missing color definitions causing runtime errors

**Fix:** Added complete semantic color objects (danger, warning, success, info) with full 50-900 scales and surface colors.

### Known Issues
- Server startup blocked by Node.js type stripping for expo-modules-core
- Backend not running (courses will load from Supabase directly, not from local API)
