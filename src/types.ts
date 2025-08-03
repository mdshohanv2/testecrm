/**
 * Type definitions for the eCRM Check-in Audit system
 * These types define the core data structures used throughout the application
 */

/**
 * Represents a single check-in record with audit flags
 */
export interface CheckInData {
  /** Unique identifier for the check-in */
  id: string;
  /** User identifier */
  userId: string;
  /** Timestamp of the check-in */
  checkInDate: string;
  /** Filename of the check-in photo */
  checkInPhoto: string;
  /** Flag indicating irrelevant content */
  irrelevant: boolean;
  /** Flag indicating person mismatch */
  person_mismatch: boolean;
  /** Flag indicating screen capture */
  screen: boolean;
}

/**
 * Represents the source of an image URL
 */
export type ImageSource = 'local' | 's3';

/**
 * Configuration for image loading
 */
export interface ImageConfig {
  /** Base URL for S3 bucket */
  s3BaseUrl: string;
  /** Local images directory path */
  localImagesPath: string;
}

/**
 * State for image loading process
 */
export interface ImageLoadingState {
  /** Current URL of the image */
  url: string | null;
  /** Loading status */
  isLoading: boolean;
  /** Error message if loading failed */
  error: string | null;
  /** Source of the current image URL */
  source: ImageSource | null;
}

/**
 * Props for the ImageModal component
 */
export interface ImageModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Function to close the modal */
  onClose: () => void;
  /** URL of the image to display */
  imageUrl: string | null;
  /** Loading state of the image */
  isLoading: boolean;
}

/**
 * Represents a single check-in record in the system
 * Each record contains information about a user's check-in photo and any issues identified during audit
 */
export interface CheckInRecord {
  /** Unique identifier for the check-in record */
  id: string;

  /** ID of the user who submitted the check-in */
  user_id: string;

  /** Timestamp when the check-in was submitted */
  check_in_date: string;

  /** Name of the image file associated with this check-in */
  file_name: string;

  /** Object containing flags for various issues that may be identified during audit */
  issues?: {
    /** Flag indicating if the image is irrelevant or inappropriate */
    irrelevant?: boolean;

    /** Flag indicating if the person in the image doesn't match the user */
    person_mismatch?: boolean;

    /** Flag indicating if the image is a screenshot rather than a proper photo */
    screen?: boolean;
  };
}

/**
 * Groups check-in records by user
 * Used for organizing and displaying check-ins on a per-user basis
 */
export interface UserImages {
  /** ID of the user whose check-ins are grouped */
  userId: string;

  /** Array of check-in records belonging to this user */
  images: CheckInRecord[];
}

/**
 * CSV Metadata for tracking file information and enabling smart workflow
 */
export interface CSVMetadata {
  /** Original name of the uploaded CSV file */
  fileName: string;

  /** File size in bytes */
  fileSize: number;

  /** Number of records in the CSV */
  recordCount: number;

  /** Timestamp when file was uploaded */
  uploadTimestamp: number;

  /** Last modified timestamp from file system */
  lastModified: number;

  /** Content hash for file comparison */
  contentHash: string;
}

/**
 * User entity for optimized navigation and metadata tracking
 */
export interface User {
  /** Unique user identifier (primary key) */
  user_id: string;

  /** Display position in the user list (1-based index) */
  position: number;

  /** Total number of check-in records for this user */
  recordCount: number;

  /** First check-in date for this user */
  firstCheckInDate: string;

  /** Last check-in date for this user */
  lastCheckInDate: string;

  /** User-level audit status */
  auditStatus: 'not_started' | 'in_progress' | 'completed' | 'flagged';

  /** Number of records flagged with issues */
  flaggedRecordsCount: number;

  /** Breakdown of flagged records by issue type */
  issueBreakdown: {
    irrelevant: number;
    person_mismatch: number;
    screen: number;
  };

  /** Timestamp when user was last reviewed */
  lastReviewedAt?: number;

  /** Whether all records for this user have been reviewed */
  isCompleted: boolean;

  /** User-level notes or comments */
  notes?: string;
}
