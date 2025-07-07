import { CheckInRecord } from '../types';
import { IMAGE_CONFIG, S3_CONFIG, DATE_FORMAT, ERROR_MESSAGES } from '../config/constants';

/**
 * Formats a date string into a localized, human-readable format
 * @param {string} dateString - ISO date string to format
 * @returns {string} Formatted date string
 * @throws {Error} If the date string is invalid
 * @example
 * formatDate('2024-05-15T10:30:00Z') // Returns 'May 15, 2024'
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', DATE_FORMAT.options);
  } catch (error) {
    throw new Error(`Invalid date format: ${dateString}`);
  }
};

/**
 * Validates an image file based on format and size constraints
 * @param {File} file - The image file to validate
 * @returns {boolean} True if the file is valid, false otherwise
 * @example
 * validateImageFile(new File([''], 'image.jpg')) // Returns true/false
 */
export const validateImageFile = (file: File): boolean => {
  const extension = `.${file.name.split('.').pop()?.toLowerCase()}`;
  const isValidFormat = IMAGE_CONFIG.SUPPORTED_FORMATS.includes(extension);
  const isValidSize = file.size <= IMAGE_CONFIG.MAX_FILE_SIZE;
  return isValidFormat && isValidSize;
};

/**
 * Constructs the S3 URL for an image based on user ID and filename
 * @param {string} userId - The ID of the user who owns the image
 * @param {string} fileName - The name of the image file
 * @returns {string} Complete S3 URL for the image
 * @example
 * getS3ImageUrl('user123', 'photo.jpg')
 * // Returns 'https://bucket.s3.region.amazonaws.com/path/user123/photo.jpg'
 */
export const getS3ImageUrl = (userId: string, fileName: string): string => {
  return `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${userId}/${fileName}`;
};

/**
 * Attempts to load an image with retry mechanism
 * @param {string} url - URL of the image to load
 * @param {number} [retries=IMAGE_CONFIG.MAX_RETRIES] - Number of retry attempts
 * @returns {Promise<HTMLImageElement>} Promise resolving to loaded image
 * @throws {Error} If image fails to load after all retries
 * @example
 * try {
 *   const img = await loadImageWithRetry('https://example.com/image.jpg');
 *   // Use loaded image
 * } catch (error) {
 *   // Handle error
 * }
 */
export const loadImageWithRetry = async (
  url: string,
  retries: number = IMAGE_CONFIG.MAX_RETRIES
): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let attempts = 0;

    const tryLoad = () => {
      attempts++;
      img.onload = () => resolve(img);
      img.onerror = () => {
        if (attempts < retries) {
          setTimeout(tryLoad, IMAGE_CONFIG.RETRY_DELAY);
        } else {
          reject(new Error(ERROR_MESSAGES.IMAGE_LOAD_FAILED));
        }
      };
      img.src = url;
    };

    tryLoad();
  });
};

/**
 * Groups check-in records by user ID
 * @param {CheckInRecord[]} records - Array of check-in records
 * @returns {Map<string, CheckInRecord[]>} Map of user IDs to their records
 * @example
 * const groupedRecords = groupRecordsByUser(records);
 * const userRecords = groupedRecords.get('user123');
 */
export const groupRecordsByUser = (records: CheckInRecord[]): Map<string, CheckInRecord[]> => {
  return records.reduce((groups, record) => {
    const userRecords = groups.get(record.user_id) || [];
    groups.set(record.user_id, [...userRecords, record]);
    return groups;
  }, new Map<string, CheckInRecord[]>());
};

/**
 * Sorts check-in records by date
 * @param {CheckInRecord[]} records - Array of check-in records to sort
 * @param {boolean} [ascending=true] - Sort in ascending order if true, descending if false
 * @returns {CheckInRecord[]} Sorted array of records
 * @example
 * const sortedRecords = sortRecordsByDate(records, false); // Sort descending
 */
export const sortRecordsByDate = (
  records: CheckInRecord[],
  ascending: boolean = true
): CheckInRecord[] => {
  return [...records].sort((a, b) => {
    const comparison = new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime();
    return ascending ? comparison : -comparison;
  });
};

/**
 * Converts check-in records to CSV format
 * @param {CheckInRecord[]} records - Array of records to convert
 * @returns {string} CSV string representation of the records
 * @example
 * const csv = recordsToCSV(records);
 * // Use csv string for download or display
 */
export const recordsToCSV = (records: CheckInRecord[]): string => {
  const headers = [
    'ID',
    'User ID',
    'Check-In Date',
    'Check-In Photo',
    'irrelevant',
    'person_mismatch',
    'screen'
  ];

  const rows = records.map(record => [
    record.id,
    record.user_id,
    record.check_in_date,
    record.file_name,
    record.issues?.irrelevant ? 'true' : 'false',
    record.issues?.person_mismatch ? 'true' : 'false',
    record.issues?.screen ? 'true' : 'false'
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
};

/**
 * Creates a downloadable blob URL for data
 * @param {string} content - Content to convert to blob
 * @param {string} type - MIME type of the content
 * @returns {string} Blob URL that can be used for downloading
 * @example
 * const url = createBlobUrl(csvContent, 'text/csv');
 * // Use url for download link
 */
export const createBlobUrl = (content: string, type: string): string => {
  const blob = new Blob([content], { type });
  return URL.createObjectURL(blob);
};

/**
 * Triggers file download from a URL
 * @param {string} url - URL of the file to download
 * @param {string} filename - Name to give the downloaded file
 * @example
 * downloadFile(blobUrl, 'export.csv');
 */
export const downloadFile = (url: string, filename: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Checks if a file exists in local storage
 * @param {string} path - Path to the file
 * @returns {Promise<boolean>} Promise resolving to true if file exists
 * @example
 * const exists = await checkFileExists('/images/photo.jpg');
 */
export const checkFileExists = async (path: string): Promise<boolean> => {
  try {
    const response = await fetch(path, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
};

/**
 * Debounces a function call
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait between calls
 * @returns {Function} Debounced function
 * @example
 * const debouncedSave = debounce(saveFunction, 1000);
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}; 