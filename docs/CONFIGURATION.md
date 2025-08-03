# Configuration Documentation

This document provides detailed information about all configuration options available in the eCRM Check-in Audit system.

## S3 Configuration (`S3_CONFIG`)

Configuration for Amazon S3 storage integration.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `BUCKET_NAME` | string | Name of the S3 bucket for image storage | 'ecrm3-web-uploads' |
| `REGION` | string | AWS region where the bucket is located | 'ap-southeast-1' |
| `BASE_URL` | string | Base URL for S3 bucket access | 'https://ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com' |
| `IMAGE_PATH` | string | Path prefix for storing images in the bucket | 'Production/ecrm/Images/Selfie' |

## File Paths (`FILE_PATHS`)

Configuration for local file storage paths.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `LOCAL_IMAGES` | string | Local directory for storing images | '/images' |
| `CSV_FILE` | string | Fallback path for CSV data file (optional with upload feature) | '/updated_input.csv' |

**Note**: As of version 1.1.1, CSV files can be uploaded directly through the web interface. Version 1.2.0 includes navigation improvements with immediate count updates and Home button in the top toolbar. The `CSV_FILE` path serves as an optional fallback for development or automated setups.

## Grid Layout (`GRID_BREAKPOINTS`)

Configuration for responsive grid layout.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `default` | number | Number of columns at default width | 4 |
| `large` | number | Number of columns at large width | 3 |
| `medium` | number | Number of columns at medium width | 2 |
| `small` | number | Number of columns at small width | 1 |
| `breakpoints.default` | number | Default breakpoint width | 0 |
| `breakpoints.large` | number | Large breakpoint width | 1400 |
| `breakpoints.medium` | number | Medium breakpoint width | 1100 |
| `breakpoints.small` | number | Small breakpoint width | 700 |

## Image Configuration (`IMAGE_CONFIG`)

Settings for image handling and loading.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `MAX_RETRIES` | number | Maximum number of retry attempts for failed image loads | 3 |
| `RETRY_DELAY` | number | Delay between retry attempts (ms) | 1000 |
| `LAZY_LOADING` | boolean | Enable/disable lazy loading of images | true |
| `SUPPORTED_FORMATS` | string[] | List of supported image file formats | ['.jpg', '.jpeg', '.png', '.gif'] |
| `MAX_FILE_SIZE` | number | Maximum allowed file size in bytes | 5MB |

## CSV Column Configuration (`CSV_COLUMNS`)

Column names for CSV file structure.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `ID` | string | Column name for record ID | 'ID' |
| `USER_ID` | string | Column name for user ID | 'User ID' |
| `CHECK_IN_DATE` | string | Column name for check-in date | 'Check-In Date' |
| `CHECK_IN_PHOTO` | string | Column name for photo filename | 'Check-In Photo' |
| `IRRELEVANT` | string | Column name for irrelevant flag | 'irrelevant' |
| `PERSON_MISMATCH` | string | Column name for person mismatch flag | 'person_mismatch' |
| `SCREEN` | string | Column name for screen capture flag | 'screen' |

## UI Configuration (`UI_CONFIG`)

User interface styling and behavior settings.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `MODAL_BACKDROP_OPACITY` | number | Opacity of modal background | 0.8 |
| `ZOOM_ICON_OPACITY` | number | Opacity of zoom icon | 0.8 |
| `MIN_IMAGE_HEIGHT` | string | Minimum height for image containers | '200px' |
| `IMAGE_PREVIEW_MAX_WIDTH` | string | Maximum width for image preview | '90vw' |
| `IMAGE_PREVIEW_MAX_HEIGHT` | string | Maximum height for image preview | '90vh' |

## Error Messages (`ERROR_MESSAGES`)

Customizable error message texts.

| Option | Type | Description |
|--------|------|-------------|
| `IMAGE_LOAD_FAILED` | string | Message shown when image fails to load |
| `CSV_LOAD_FAILED` | string | Message shown when CSV file fails to load |
| `INVALID_FILE_FORMAT` | string | Message shown for invalid file formats |
| `NETWORK_ERROR` | string | Message shown for network connectivity issues |
| `UNKNOWN_ERROR` | string | Generic error message |

## Date Formatting (`DATE_FORMAT`)

Configuration for date display formatting.

| Option | Type | Description |
|--------|------|-------------|
| `options.year` | string | Year format ('numeric') |
| `options.month` | string | Month format ('short') |
| `options.day` | string | Day format ('numeric') |

## Feature Flags (`FEATURES`)

Toggle various application features.

| Option | Type | Description | Default |
|--------|------|-------------|---------|
| `ENABLE_S3_FALLBACK` | boolean | Enable S3 fallback for failed local images | true |
| `SHOW_DEBUG_INFO` | boolean | Show debug information in development | Based on NODE_ENV |
| `USE_IMAGE_COMPRESSION` | boolean | Enable image compression | false |
| `ENABLE_BATCH_PROCESSING` | boolean | Enable batch processing features | false |

## Data Storage

Audit records are now stored in IndexedDB (using the idb library), not localStorage. This allows for much larger datasets and avoids browser quota errors. Only small items like the current user id are kept in localStorage.

## Environment Variables

The following environment variables can be set to override default configurations:

```env
REACT_APP_S3_BUCKET=your-bucket-name
REACT_APP_S3_REGION=your-region
REACT_APP_API_URL=your-api-url
NODE_ENV=development|production
```

## Customizing Configuration

To modify these settings, edit the corresponding values in `src/config/constants.ts`. For environment-specific settings, use `.env` files:

- `.env.development` for development environment
- `.env.production` for production environment
- `.env.local` for local overrides (not committed to version control)

Example `.env` file:
```env
REACT_APP_S3_BUCKET=custom-bucket-name
REACT_APP_ENABLE_DEBUG=true
```

## Application State & Data Integrity
- Updates to check-in records are performed using the unique 'id' field.
- Deduplication by 'id' is performed before CSV export.
- The Reset App feature allows clearing all local storage and reloading the app, with double confirmation for safety.

## Image Prefetching & Caching

Images for the current user are loaded and cached first, followed by the next user, then the previous user. All loaded images are cached in memory for the session and are not re-downloaded until the app is reset. The cache is cleared when the Reset App button is used.
