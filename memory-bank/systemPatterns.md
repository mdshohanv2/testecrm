# System Patterns - eCRM Check-in Audit System

## Architecture Overview

### High-Level Architecture
```
CSV Data → Data Processing → React Components → UI Rendering
    ↓
LocalStorage ← State Management → User Interactions
    ↓
Export System ← Audit Results ← Issue Flagging
```

### Key Architectural Decisions

#### 1. Client-Side Data Management
- **Pattern**: Single-page application with IndexedDB persistence
- **Rationale**: No server dependency, immediate responsiveness, offline capability
- **Implementation**: React state backed by IndexedDB

#### 2. User-First Data Sorting
- **Pattern**: Group by user ID, then chronological within user
- **Rationale**: Ensures all users accessible regardless of check-in timing
- **Implementation**:
```typescript
const sortedRecords = parsedRecords.sort((a, b) => {
  const userComparison = parseInt(a.user_id) - parseInt(b.user_id);
  if (userComparison !== 0) return userComparison;
  return new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime();
});
```

#### 3. Dual Image Loading Strategy
- **Pattern**: Primary/Fallback image source handling
- **Rationale**: Reliability across different deployment scenarios
- **Implementation**: URL detection → Local files → S3 fallback

## Component Architecture

### App.tsx - Application Controller
**Responsibilities:**
- Data lifecycle management
- User navigation logic
- State persistence
- CSV export functionality

**Key Patterns:**
- Central state management
- Single source of truth for user data
- Separation of data and presentation concerns

### ImageReview.tsx - Presentation Layer
**Responsibilities:**
- Image display and interaction
- Issue flagging UI
- User navigation interface
- Bulk operations

**Key Patterns:**
- Controlled components pattern
- Event delegation for performance
- Responsive design with Material-UI

### Design Patterns in Use

#### 1. State Management Pattern (IndexedDB)
```typescript
// Centralized state with IndexedDB sync
const [records, setRecords] = useState<CheckInRecord[]>([]);
const [currentUserId, setCurrentUserId] = useState<string>('');
const [hasChanges, setHasChanges] = useState<boolean>(false);
const [csvMetadata, setCsvMetadata] = useState<CSVMetadata | null>(null);

// Automatic persistence to IndexedDB
useEffect(() => {
  indexedDBManager.saveAllRecords(records);
  indexedDBManager.saveSetting(SETTINGS_KEYS.HAS_CHANGES, hasChanges);
}, [records, hasChanges]);

// Individual record updates for precision
const handleUpdateIssues = (id: string, issues: any) => {
  const updatedRecord = { ...record, issues };
  indexedDBManager.updateRecord(updatedRecord); // Direct DB update
};
```

#### 2. CSV Metadata Pattern (NEW)
```typescript
interface CSVMetadata {
  fileName: string;
  fileSize: number;
  recordCount: number;
  uploadTimestamp: number;
  lastModified: number;
  contentHash: string;
}

// Smart file comparison
const isSameCSV = (metadata1: CSVMetadata, metadata2: CSVMetadata): boolean => {
  return metadata1.contentHash === metadata2.contentHash &&
         metadata1.fileName === metadata2.fileName &&
         metadata1.fileSize === metadata2.fileSize;
};
```

#### 3. Navigation State Pattern
```typescript
interface NavigationState {
  hasNext: boolean;
  hasPrevious: boolean;
  currentIndex: number;
  totalUsers: number;
}
```

#### 4. Conflict Resolution Pattern (NEW)
```typescript
// Three-way conflict resolution for CSV uploads
const handleConflictResolution = {
  exportAndReplace: () => {
    handleDownloadCSV();
    loadNewCSV(pendingFile);
  },
  discardAndReplace: () => {
    loadNewCSV(pendingFile, true);
  },
  cancel: () => {
    cancelUpload();
  }
};
```

#### 5. Error Boundary Pattern
- Graceful error handling
- Fallback UI for component failures
- Error reporting and recovery

#### 6. Optimistic Updates Pattern
- Immediate UI feedback
- Background persistence
- Rollback capability for failures

## Critical Implementation Paths

### 1. Data Loading Flow (IndexedDB)
```
CSV Upload/Fetch → Parse CSV → Sort by User → Store in IndexedDB → Update UI
```

### 2. File Upload Flow (NEW)
```
File Drop/Select → Validate Format → Read File Content → Parse CSV → Integration
```

### 3. User Navigation Flow (IndexedDB Optimized)
```
Navigation Action → Update Current User → Query IndexedDB by user_id → Scroll to Top → Update UI
```

### 4. Issue Flagging Flow (IndexedDB Precision)
```
User Action → Update Record by ID → Persist to IndexedDB → Update UI → Mark Changes
```

### 5. Image Loading Flow
```
Image Request → URL Detection → Load Strategy → Error Handling → Cache Management
```

## Performance Patterns

### 1. Image Prefetching Strategy
- **Pattern**: Progressive image loading
- **Implementation**: Current user → Next user → Previous user
- **Benefits**: Smooth navigation experience

### 2. Optimized User List Generation
```typescript
const getUniqueUsers = (): string[] => {
  const uniqueUsers: string[] = [];
  let lastUserId = '';
  for (const record of records) {
    if (record.user_id !== lastUserId) {
      uniqueUsers.push(record.user_id);
      lastUserId = record.user_id;
    }
  }
  return uniqueUsers;
};
```

### 3. Bulk Operations Pattern
- Single state update for multiple records
- Optimistic UI updates
- Efficient re-rendering

## Error Handling Patterns

### 1. Image Loading Errors (Streamlined & Production-Ready)
```typescript
// Simple boolean error state
const [failedImages, setFailedImages] = useState<{ [key: string]: boolean }>({});

// Clean error handling
const handleImageError = (fileName: string) => {
  setLoadingImages(prev => ({ ...prev, [fileName]: false }));
  setFailedImages(prev => ({ ...prev, [fileName]: true }));
};

// Clean S3 fallback without complex validation
onError={async () => {
  if (!isUrl(record.file_name)) {
    // Simple S3 fallback for local files
    const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${record.user_id}/${record.file_name}`;
    const img = new Image();
    img.onload = () => {
      // Switch to S3 URL if successful
      imgElement.src = s3Url;
      handleImageLoad(record.file_name);
    };
    img.onerror = () => handleImageError(record.file_name);
    img.src = s3Url;
  } else {
    handleImageError(record.file_name);
  }
}}

// Clean error UI
{failedImages[record.file_name] ? (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
    <BrokenImageIcon sx={{ fontSize: 60, color: 'text.secondary' }} />
    <Typography color="text.secondary">Image not found</Typography>
  </Box>
) : (
  // Normal image display
)}
```

### 2. Data Persistence Errors
- Quota exceeded handling
- Graceful degradation
- User notification system

### 3. Navigation Edge Cases
- Empty datasets
- Single user scenarios
- Boundary conditions

## Security Patterns

### 1. Input Sanitization
- CSV data validation
- URL validation for image sources
- XSS prevention in user-generated content

### 2. Local Storage Management
- Structured key naming
- Data validation on retrieval
- Cleanup on app reset

## Scalability Patterns

### 1. Large Dataset Handling
- Efficient sorting algorithms
- Memory-conscious data structures
- Progressive loading strategies

### 2. Image Cache Management
- Browser session-based caching
- Memory cleanup on reset
- Fallback strategy for large datasets

## Integration Patterns

### 1. CSV Integration
- Flexible column mapping
- URL and filename support
- Export format preservation

### 2. S3 Integration
- Automatic fallback
- URL caching
- Error recovery

## Component Relationship Patterns

### Parent-Child Communication
```typescript
// Props down, callbacks up pattern
<ImageReview
  records={userRecords}
  onUpdateIssues={handleUpdateIssues}
  onNextUser={handleNextUser}
  onPreviousUser={handlePreviousUser}
/>
```

### State Lifting Pattern
- All persistent state managed in App.tsx
- Presentation components receive data via props
- Actions bubble up through callbacks

This architecture ensures maintainability, scalability, and clear separation of concerns while providing excellent user experience.
