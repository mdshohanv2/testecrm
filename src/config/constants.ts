/**
 * Application-wide constants and configuration settings
 */

// S3 Configuration
export const S3_CONFIG = {
  BUCKET_NAME: 'ecrm3-web-uploads',
  REGION: 'ap-southeast-1',
  BASE_URL: 'https://ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com',
  IMAGE_PATH: 'Production/ecrm/Images/Selfie'
};

// File Paths
export const FILE_PATHS = {
  LOCAL_IMAGES: '/images',
  CSV_FILE: '/updated_input.csv'
};

// Grid Layout Breakpoints
export const GRID_BREAKPOINTS = {
  default: 4,
  large: 3,
  medium: 2,
  small: 1,
  breakpoints: {
    default: 0,
    large: 1400,
    medium: 1100,
    small: 700
  }
};

// Image Loading
export const IMAGE_CONFIG = {
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
  LAZY_LOADING: true,
  SUPPORTED_FORMATS: ['.jpg', '.jpeg', '.png', '.gif'],
  MAX_FILE_SIZE: 5 * 1024 * 1024 // 5MB
};

// CSV Column Names
export const CSV_COLUMNS = {
  ID: 'ID',
  USER_ID: 'User ID',
  CHECK_IN_DATE: 'Check-In Date',
  CHECK_IN_PHOTO: 'Check-In Photo',
  IRRELEVANT: 'irrelevant',
  PERSON_MISMATCH: 'person_mismatch',
  SCREEN: 'screen'
};

// UI Constants
export const UI_CONFIG = {
  MODAL_BACKDROP_OPACITY: 0.8,
  ZOOM_ICON_OPACITY: 0.8,
  MIN_IMAGE_HEIGHT: '200px',
  IMAGE_PREVIEW_MAX_WIDTH: '90vw',
  IMAGE_PREVIEW_MAX_HEIGHT: '90vh'
};

// Error Messages
export const ERROR_MESSAGES = {
  IMAGE_LOAD_FAILED: 'Image failed to load',
  CSV_LOAD_FAILED: 'Failed to load CSV data',
  INVALID_FILE_FORMAT: 'Invalid file format',
  NETWORK_ERROR: 'Network connection error',
  UNKNOWN_ERROR: 'An unknown error occurred',
  // File Upload Errors
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  INVALID_CSV_FORMAT: 'Please select a valid CSV file',
  EMPTY_CSV_FILE: 'CSV file appears to be empty',
  MALFORMED_CSV_DATA: 'CSV file contains invalid data format',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
  // Conflict Resolution
  SAME_FILE_DETECTED: 'Same CSV file detected - continuing from previous session',
  CONFLICT_DETECTED: 'Different CSV file detected with existing progress'
};

// File Upload Configuration
export const FILE_UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ACCEPTED_FORMATS: ['.csv'],
  REQUIRED_COLUMNS: ['ID', 'User ID', 'Check-In Date', 'Check-In Photo'],
  UPLOAD_TIMEOUT: 30000 // 30 seconds
};

// CSV Workflow Configuration
export const CSV_WORKFLOW_CONFIG = {
  ALWAYS_SHOW_UPLOAD_FIRST: true,
  ENABLE_SMART_CONTINUATION: true,
  ENABLE_CONFLICT_RESOLUTION: true,
  HASH_ALGORITHM: 'simple', // Simple hash for content comparison
  METADATA_VERSION: '1.0'
};

// Date Formatting
export const DATE_FORMAT = {
  options: {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  } as const
};

// Feature Flags
export const FEATURES = {
  ENABLE_S3_FALLBACK: true,
  SHOW_DEBUG_INFO: process.env.NODE_ENV === 'development',
  USE_IMAGE_COMPRESSION: false,
  ENABLE_BATCH_PROCESSING: false
};
