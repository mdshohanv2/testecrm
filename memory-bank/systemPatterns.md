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
- **Pattern**: Single-page application with localStorage persistence
- **Rationale**: No server dependency, immediate responsiveness, offline capability
- **Implementation**: React state backed by localStorage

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

#### 1. State Management Pattern
```typescript
// Centralized state with localStorage sync
const [records, setRecords] = useState<CheckInRecord[]>([]);
const [currentUserId, setCurrentUserId] = useState<string>('');
const [hasChanges, setHasChanges] = useState<boolean>(false);

// Automatic persistence
useEffect(() => {
  localStorage.setItem('ecrm-records', JSON.stringify(records));
  localStorage.setItem('ecrm-has-changes', hasChanges.toString());
}, [records, hasChanges]);
```

#### 2. Navigation State Pattern
```typescript
interface NavigationState {
  hasNext: boolean;
  hasPrevious: boolean;
  currentIndex: number;
  totalUsers: number;
}
```

#### 3. Error Boundary Pattern
- Graceful error handling
- Fallback UI for component failures
- Error reporting and recovery

#### 4. Optimistic Updates Pattern
- Immediate UI feedback
- Background persistence
- Rollback capability for failures

## Critical Implementation Paths

### 1. Data Loading Flow
```
CSV Upload → Parse CSV → Sort by User → Store in localStorage → Update UI
```

### 2. User Navigation Flow
```
Navigation Action → Update Current User → Filter Records → Scroll to Top → Update UI
```

### 3. Issue Flagging Flow
```
User Action → Update Record → Persist to localStorage → Update UI → Mark Changes
```

### 4. Image Loading Flow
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

### 1. Image Loading Errors
```typescript
const handleImageError = (fileName: string) => {
  if (!isUrl(fileName)) {
    // Try S3 fallback for local files
    setImageSrc(getS3Url(fileName));
  }
  // For URLs, show error state
};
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
