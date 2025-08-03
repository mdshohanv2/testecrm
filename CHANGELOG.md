# Changelog

All notable changes to the eCRM Check-in Audit System will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2025-05-XX

### Added
- **IndexedDB Migration**: Complete migration from localStorage to IndexedDB for better performance and scalability
  - Professional database schema with proper indexes for efficient querying
  - Records store with 'id' keyPath for unique identification and user_id index for user-based queries
  - CSV metadata store for file tracking and settings store for app configuration
  - Users store with optimized navigation and metadata tracking
  - Individual record updates using record ID for precision and performance
  - Async operations for non-blocking UI interactions
  - Support for larger datasets beyond localStorage limitations
- **Navigation Improvements**: Enhanced user experience and workflow optimization
  - Home button added to top floating toolbar beside User ID and count for quick access
  - Reset App button moved from audit page to upload page for logical grouping
  - Fixed navigation count bug - CSV uploads now immediately show correct user counts ("1 of 5")
  - Seamless CSV upload to audit transitions without requiring refresh or workarounds
- **Enhanced User Navigation**: Optimized user-based queries using IndexedDB indexes
- **Better Data Integrity**: Individual record updates ensure precise data modifications
- **Improved Performance**: Efficient user filtering and pagination with database indexes
- **Streamlined Error Handling**: Clean "Image not found" displays with broken image icons instead of confusing technical errors

### Changed
- Data persistence moved from localStorage (5MB limit) to IndexedDB (much larger capacity)
- User navigation now uses optimized database queries instead of in-memory filtering
- Record updates now target individual records by ID for better precision
- All data operations are now asynchronous for better performance
- CSV upload flow enhanced to properly synchronize React state with IndexedDB users table
- Image error handling simplified from complex validation to clean boolean states
- Toolbar layout improved with Home button positioned beside user information

### Fixed
- **Navigation Count Bug**: CSV uploads now immediately display correct user counts and active navigation buttons
- **React Key Warning**: Changed component keys from potentially duplicate filenames to unique record IDs
- **Image Error Handling**: Removed confusing HTML error messages, replaced with simple "Image not found" displays
- **CSV Upload State Synchronization**: Users state now properly loaded from IndexedDB after upload

### Technical
- Created comprehensive IndexedDB utility with proper error handling
- Implemented database schema with four object stores: records, csvMetadata, settings, users
- Added users table generation for optimized navigation and metadata tracking
- Enhanced CSV upload sequence to include users state synchronization
- Simplified image error handling logic and removed retry functionality
- Added indexes on user_id and check_in_date for efficient querying
- Maintained backward compatibility with existing data structures
- Zero data migration required - fresh start with IndexedDB

## [1.1.1] - 2024-12-XX

### Added
- **CSV File Upload System**: Professional drag-and-drop interface for uploading CSV files
  - Drag-and-drop upload area with visual feedback and hover effects
  - Traditional file picker alternative for all user preferences
  - Real-time file validation and error handling
  - Loading states with progress indicators
  - Auto-integration with existing data processing flow
  - "Upload New CSV" button in main interface for easy data replacement
  - Automatic image cache clearing when new CSV is loaded
- **Enhanced CSV Upload Workflow (NEW)**: Intelligent file management system
  - Always-first upload interface shows upload screen first, even with existing data
  - "Previous Session Found" card with file info and progress indicators
  - Smart CSV continuation automatically detects same files and preserves progress
  - Professional conflict resolution dialog for new CSV vs existing progress
  - Three-option conflict resolution: export & replace, discard & replace, or cancel
  - CSV metadata tracking with file hashing for reliable file comparison
  - Enhanced session management with visual status indicators
- Enhanced user experience with no manual file placement required
- Comprehensive error messages for malformed CSV files
- Visual status indicators for upload success/failure
- Data loss prevention with multiple safeguards

### Changed
- Updated setup process - CSV files now uploaded through UI instead of manual placement
- Installation instructions simplified - no longer requires manual CSV file setup
- Project structure documentation updated to reflect optional CSV file
- Upload workflow now always starts with upload interface for better UX
- Session continuity improved with intelligent file detection

### Technical
- Added CSV metadata tracking and content hashing system
- Enhanced state management for upload workflow and conflict resolution
- Improved file comparison logic for smart continuation
- Added conflict resolution dialog with professional UX
- Updated Memory Bank documentation with new workflow details
- Enhanced error boundary handling for file operations
- Improved user onboarding workflow with session awareness

## [1.1.0] - 2024-05-XX

### Added
- Floating header with sticky navigation
- Toggle "Mark All Irrelevant" button for bulk operations
- Improved user navigation (no users missed regardless of check-in dates)
- User position indicator (e.g., "User 3 of 150")
- Enhanced button styling with white backgrounds
- Larger issue flagging buttons for better accessibility

### Changed
- Improved data sorting: users first, then chronologically within each user
- Optimized user navigation to use unique user list instead of chronological order
- Enhanced button accessibility with larger touch targets
- Updated header styling with floating behavior

### Fixed
- User navigation issue where users without early check-ins were missed
- Unused variable warning in CSV parsing
- Button sizing for better user interaction

## [1.0.0] - 2024-05

### Added
- Responsive grid layout using Material-UI Grid system
- State persistence using localStorage
- Auto-save functionality for audit progress
- S3 fallback for missing local images
- Image loading state management
- Comprehensive documentation
- Type definitions with JSDoc comments

### Changed
- Replaced react-masonry-css with MUI Grid
- Modified CSV export to preserve changes
- Updated button text from "Download Updated CSV" to "Export to CSV"
- Improved image loading error handling
- Enhanced modal zoom view with S3 fallback

### Removed
- react-masonry-css dependency
- Manual state reset after CSV export

### Fixed
- Image loading issues in modal zoom view
- State persistence across page reloads
- S3 fallback implementation
- Grid layout responsiveness

## [Unreleased]

### Planned
- Authentication and authorization
- Batch processing capabilities
- Direct S3 upload functionality
- Image preprocessing and optimization
- Automated issue detection using ML
- Real-time collaboration features
- Audit history tracking
- Performance optimizations for large datasets
- Accessibility improvements
- Unit and integration tests
