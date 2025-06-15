# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
