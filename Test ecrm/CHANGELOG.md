# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2024-05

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
