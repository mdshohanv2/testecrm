# eCRM Check-in Audit System

A React-based web application for auditing user check-in photos. This system allows auditors to review check-in photos, flag issues, and export audit results.

## Features

- Responsive grid layout for photo review
- Issue flagging (irrelevant content, person mismatch, screen captures)
- User-by-user navigation with state persistence
- Audit records are now stored in IndexedDB (using idb), not localStorage, allowing for much larger datasets and avoiding browser quota errors. Only small items like current user id are kept in localStorage.
- Local and S3 image storage support with automatic fallback
- CSV export of audit results
- Auto-save functionality for audit progress
- Floating header with sticky navigation
- Bulk operations (toggle "Mark All Irrelevant" for entire user)
- Enhanced accessibility with larger touch targets
- User position tracking (e.g., "User 3 of 150")
- Updates to check-in records are handled by unique 'id' for accuracy and data integrity.
- Before exporting to CSV, records are deduplicated by 'id' to prevent duplicate rows.
- A 'Reset App' button with double confirmation modals allows users to clear all local storage and reloading the app safely.
- Image prefetching and caching: images for the current user are loaded first, then next user, then previous user; all loaded images are cached in memory for the session and are not re-downloaded until the app is reset.
- Image cache is cleared when the Reset App button is used.

## Technical Stack

- React with TypeScript
- Material-UI (MUI) for UI components
- MUI Grid for responsive layout
- CSV for data storage
- AWS S3 for image backup storage
- LocalStorage for state persistence

## Project Structure

```
ecrm-checkin-audit/
├── src/
│   ├── components/         # React components
│   │   └── ImageReview.tsx # Main image review component
│   ├── types.ts           # TypeScript type definitions
│   ├── config/            # Configuration files
│   ├── App.tsx            # Main application component
│   └── index.tsx          # Application entry point
├── public/
│   ├── images/            # Local image storage
│   └── updated_input.csv  # Input/output CSV file
```

## Setup and Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   - Create `.env.development` with the following content:
     ```
     REACT_APP_S3_BUCKET=ecrm3-web-uploads
     REACT_APP_S3_REGION=ap-southeast-1
     REACT_APP_API_URL=http://localhost:3000
     ```
   - Ensure local `images` directory exists in `public/`
   - Place input CSV file as `updated_input.csv` in `public/`

3. Run development server:
   ```bash
   npm start
   ```

## CSV File Format

The application expects a CSV file with the following columns:
- ID: Unique identifier for each check-in
- User ID: Identifier for the user
- Check-In Date: Timestamp of the check-in
- Check-In Photo: Filename of the photo
- irrelevant: Boolean flag for irrelevant content
- person_mismatch: Boolean flag for person mismatch
- screen: Boolean flag for screen captures

## Image Storage

The application uses a dual-storage approach:
1. Primary: Local storage in `public/images/`
2. Fallback: S3 bucket at `ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com`

## State Persistence

The application maintains state across page reloads:
1. Current user selection is preserved
2. Audit progress and changes are automatically saved
3. Changes persist until explicitly overwritten by a new CSV import

## Future Improvements

Consider implementing:
1. Authentication and authorization
2. Batch processing capabilities
3. Direct S3 upload functionality
4. Image preprocessing and optimization
5. Automated issue detection using ML
6. Real-time collaboration features
7. Audit history tracking
8. Performance optimizations for large datasets
9. Accessibility improvements
10. Unit and integration tests

## Maintenance Guidelines

1. **State Management**:
   - Uses React hooks for local state
   - LocalStorage for persistence
   - Keep state updates atomic and predictable

2. **Image Handling**:
   - Implement image compression before storage
   - Add image format validation
   - Consider implementing lazy loading for large datasets

3. **Error Handling**:
   - Add comprehensive error boundaries
   - Implement retry mechanisms for failed S3 requests
   - Add detailed error logging

4. **Performance**:
   - Monitor and optimize image loading
   - Implement pagination for large datasets
   - Consider implementing virtual scrolling

5. **Security**:
   - Implement proper S3 access controls
   - Add input sanitization for CSV imports
   - Implement proper CORS policies

## Contributing

1. Follow the existing code style and commenting patterns
2. Add appropriate TypeScript types for new features
3. Update documentation for significant changes
4. Test thoroughly before submitting changes

## Support

For issues and questions, please contact the development team.
