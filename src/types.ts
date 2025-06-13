/**
 * Type definitions for the eCRM Check-in Audit system
 * These types define the core data structures used throughout the application
 */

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