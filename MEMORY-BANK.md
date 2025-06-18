# Memory Bank - eCRM Check-in Audit System

## Project Overview

The eCRM Check-in Audit System is a React TypeScript application designed for auditing user check-in photos. It allows auditors to review check-in photos, flag issues, and export audit results with a focus on user experience and efficiency.

**Current Version**: 1.1.0
**Last Updated**: May 2024
**Status**: Production Ready

## Architecture Decisions & Key Changes

### 1. Data Management & State Persistence

#### **LocalStorage Implementation**
- **Purpose**: Maintain audit progress across browser sessions
- **Keys Used**:
  - `ecrm-current-user`: Current user ID
  - `ecrm-records`: All check-in records with audit flags
  - `ecrm-has-changes`: Boolean flag for unsaved changes
- **Benefits**: No data loss on page refresh, seamless user experience

#### **Data Sorting Strategy**
- **Before**: Chronological sorting across all users
- **After**: User-first sorting, then chronological within each user
- **Implementation**:
  ```typescript
  const sortedRecords = parsedRecords.sort((a, b) => {
    const userComparison = parseInt(a.user_id) - parseInt(b.user_id);
    if (userComparison !== 0) return userComparison;
    return new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime();
  });
  ```
- **Benefits**: Better organization, easier user navigation, logical data flow

### 2. User Navigation System

#### **Problem Solved**
- Original navigation was based on chronological order
- Users who didn't check in early were missed in navigation
- Inconsistent user access

#### **Solution Implemented**
- **Unique User List**: Extract all unique user IDs and sort numerically
- **Optimized Algorithm**:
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
- **Navigation State**: Tracks current position (e.g., "User 3 of 150")
- **Benefits**: All users accessible, predictable navigation, clear position indicators

### 3. UI/UX Improvements

#### **Floating Header**
- **Implementation**: Material-UI AppBar with `position="sticky"`
- **Features**:
  - Always visible navigation controls
  - User position tracking
  - Bulk operations button
- **Styling**: White background buttons with proper hover states

#### **Bulk Operations**
- **Feature**: Toggle "Mark All Irrelevant" button
- **Logic**:
  ```typescript
  const handleMarkAllIrrelevant = () => {
    const allIrrelevant = records.every(record => record.issues?.irrelevant);
    const newIrrelevantState = !allIrrelevant;
    records.forEach(record => {
      onUpdateIssues(record.file_name, {
        ...record.issues,
        irrelevant: newIrrelevantState
      });
    });
  };
  ```
- **Visual Feedback**: Button changes color and text based on state
- **Benefits**: Time-saving for auditors, flexible toggle functionality

#### **Enhanced Accessibility**
- **Button Sizing**: Increased to 48px minimum height
- **Touch Targets**: Larger buttons for better mobile/touch interaction
- **Visual States**: Clear hover and disabled states

### 4. Image Loading & Fallback System

#### **Dual Storage Strategy**
- **Primary**: Local storage in `public/images/`
- **Fallback**: S3 bucket at `ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com`
- **Implementation**: Automatic fallback when local images fail to load

#### **Loading States**
- **Spinner**: Shows during image loading
- **Error Handling**: Graceful fallback to S3
- **Caching**: S3 URLs cached to prevent repeated requests

### 5. Component Architecture

#### **App.tsx - Main Application**
- **Responsibilities**:
  - Data loading and persistence
  - User navigation logic
  - CSV export functionality
  - State management
- **Key Functions**:
  - `loadData()`: CSV parsing and localStorage management
  - `handleUpdateIssues()`: Issue flagging
  - `handleDownloadCSV()`: Export with preserved changes
  - `getUniqueUsers()`: Optimized user list generation

#### **ImageReview.tsx - Main Component**
- **Responsibilities**:
  - Image display and interaction
  - Issue flagging UI
  - Modal zoom functionality
  - Bulk operations
- **Key Features**:
  - Responsive grid layout
  - Image zoom with S3 fallback
  - Issue flagging buttons
  - Floating header with navigation

### 6. Type System

#### **Core Types**
```typescript
interface CheckInRecord {
  id: string;
  user_id: string;
  check_in_date: string;
  file_name: string;
  issues?: {
    irrelevant?: boolean;
    person_mismatch?: boolean;
    screen?: boolean;
  };
}
```

#### **Navigation State**
```typescript
interface NavigationState {
  hasNext: boolean;
  hasPrevious: boolean;
  currentIndex: number;
  totalUsers: number;
}
```

### 7. Configuration Management

#### **Constants File** (`src/config/constants.ts`)
- **S3 Configuration**: Bucket, region, base URL
- **UI Constants**: Grid breakpoints, modal settings
- **Feature Flags**: Development vs production settings
- **Error Messages**: Centralized error handling

#### **Environment Variables**
- `REACT_APP_S3_BUCKET`: S3 bucket name
- `REACT_APP_S3_REGION`: AWS region
- `REACT_APP_API_URL`: API endpoint

### 8. Performance Optimizations

#### **Image Loading**
- **Lazy Loading**: Images load as needed
- **Caching**: S3 URLs cached to prevent repeated requests
- **Error Recovery**: Automatic fallback mechanisms

#### **Data Processing**
- **Optimized Sorting**: User-first approach reduces complexity
- **Efficient Navigation**: Direct user list access
- **State Persistence**: Minimal localStorage operations

### 9. Code Quality & Maintenance

#### **Documentation**
- **JSDoc Comments**: Comprehensive function documentation
- **Type Definitions**: Full TypeScript coverage
- **README.md**: Updated with all features
- **CHANGELOG.md**: Version history and changes

#### **Code Standards**
- **ESLint**: No warnings or errors
- **TypeScript**: Strict mode enabled
- **Consistent Styling**: Material-UI design system
- **Error Handling**: Comprehensive error boundaries

### 10. Recent Major Changes (Version 1.1.0)

#### **Added Features**
1. **Floating Header**: Sticky navigation with user position tracking
2. **Bulk Operations**: Toggle "Mark All Irrelevant" functionality
3. **Enhanced Navigation**: No users missed regardless of check-in dates
4. **Improved Accessibility**: Larger touch targets and better UX

#### **Changed Features**
1. **Data Sorting**: User-first, then chronological within users
2. **Button Styling**: White backgrounds with proper hover states
3. **Navigation Logic**: Optimized user list generation

#### **Fixed Issues**
1. **User Navigation**: Users without early check-ins no longer missed
2. **Code Quality**: Removed unused variables and functions
3. **Button Sizing**: Improved accessibility with larger touch targets

## Development Guidelines

### **Adding New Features**
1. **Type Safety**: Always add TypeScript types for new data structures
2. **Documentation**: Update JSDoc comments for new functions
3. **Testing**: Test with various user scenarios
4. **Performance**: Consider impact on large datasets

### **State Management**
- **Local State**: Use React hooks for component-specific state
- **Persistent State**: Use localStorage for cross-session data
- **Updates**: Keep state updates atomic and predictable

### **Image Handling**
- **Fallback Strategy**: Always implement S3 fallback for missing images
- **Loading States**: Show appropriate loading indicators
- **Error Handling**: Graceful degradation for failed loads

### **Navigation**
- **User-First**: Always consider user experience in navigation
- **Position Tracking**: Maintain clear position indicators
- **Bulk Operations**: Consider efficiency for large datasets

## Known Limitations & Future Improvements

### **Current Limitations**
1. **No Authentication**: No user login system
2. **No Real-time Updates**: Changes not synchronized across sessions
3. **Limited Image Formats**: Only supports common image formats
4. **No Batch Export**: Can only export all data at once

### **Planned Improvements**
1. **Authentication System**: User login and role-based access
2. **Real-time Collaboration**: Multiple auditors working simultaneously
3. **Advanced Filtering**: Filter by date ranges, issue types
4. **Performance Optimization**: Virtual scrolling for large datasets
5. **Automated Detection**: ML-based issue detection
6. **Audit History**: Track changes and modifications

## File Structure Reference

```
ecrm-checkin-audit/
├── src/
│   ├── components/
│   │   ├── ImageReview.tsx    # Main image review component
│   │   └── ErrorBoundary.tsx  # Error handling component
│   ├── config/
│   │   └── constants.ts       # Application constants
│   ├── utils/
│   │   └── functions.ts       # Utility functions
│   ├── types.ts              # TypeScript type definitions
│   ├── App.tsx               # Main application component
│   └── index.tsx             # Application entry point
├── public/
│   ├── images/               # Local image storage
│   └── updated_input.csv     # Input/output CSV file
├── README.md                 # Project documentation
├── CHANGELOG.md             # Version history
├── CONTRIBUTING.md          # Development guidelines
└── MEMORY-BANK.md           # This file
```

## Quick Start for New Developers

1. **Install Dependencies**: `npm install`
2. **Start Development**: `npm start`
3. **Key Files to Review**:
   - `src/App.tsx`: Main application logic
   - `src/components/ImageReview.tsx`: UI component
   - `src/types.ts`: Type definitions
   - `src/config/constants.ts`: Configuration

4. **Understanding the Flow**:
   - Data loads from CSV → Sorted by user → Stored in localStorage
   - Navigation uses unique user list → Filtered records displayed
   - Changes saved automatically → CSV export preserves all changes

## Support & Maintenance

- **Code Style**: Follow existing patterns and Material-UI guidelines
- **Documentation**: Update this memory bank for significant changes
- **Testing**: Test navigation, bulk operations, and data persistence
- **Performance**: Monitor image loading and large dataset handling

---

**Last Updated**: May 2024
**Maintained By**: Development Team
**Version**: 1.1.0
