/**
 * IndexedDB Utility for eCRM Check-in Audit System
 *
 * Provides a clean interface for storing and retrieving audit data using IndexedDB.
 * Replaces localStorage for better performance and larger storage capacity.
 *
 * Data Structure:
 * - records: CheckInRecord[] - All audit records
 * - users: User[] - User metadata and navigation optimization
 * - csvMetadata: CSVMetadata - File metadata and tracking
 * - settings: App settings and current state
 */

import { CheckInRecord, CSVMetadata, User } from '../types';

const DB_NAME = 'eCRM_CheckIn_Audit';
const DB_VERSION = 2;

// Object store names
const STORES = {
  RECORDS: 'records',
  USERS: 'users',
  CSV_METADATA: 'csvMetadata',
  SETTINGS: 'settings'
} as const;

// Settings keys
export const SETTINGS_KEYS = {
  CURRENT_USER: 'currentUser',
  HAS_CHANGES: 'hasChanges',
  UPLOAD_TIMESTAMP: 'uploadTimestamp'
} as const;

interface SettingsStore {
  key: string;
  value: any;
}

interface CSVMetadataStore {
  id: string;
  metadata: CSVMetadata;
}

class IndexedDBManager {
  private db: IDBDatabase | null = null;

  /**
   * Initialize the IndexedDB connection
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('IndexedDB failed to open:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create records store - use 'id' as keyPath for unique identification
        if (!db.objectStoreNames.contains(STORES.RECORDS)) {
          const recordsStore = db.createObjectStore(STORES.RECORDS, { keyPath: 'id' });
          recordsStore.createIndex('user_id', 'user_id', { unique: false });
          recordsStore.createIndex('check_in_date', 'check_in_date', { unique: false });
        }

        // Create users store - optimized navigation and metadata
        if (!db.objectStoreNames.contains(STORES.USERS)) {
          const usersStore = db.createObjectStore(STORES.USERS, { keyPath: 'user_id' });
          usersStore.createIndex('position', 'position', { unique: true });
          usersStore.createIndex('auditStatus', 'auditStatus', { unique: false });
          usersStore.createIndex('isCompleted', 'isCompleted', { unique: false });
        }

        // Create CSV metadata store
        if (!db.objectStoreNames.contains(STORES.CSV_METADATA)) {
          db.createObjectStore(STORES.CSV_METADATA, { keyPath: 'id' });
        }

        // Create settings store
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }

        console.log('IndexedDB stores created/upgraded');
      };
    });
  }

  /**
   * Ensure database is initialized
   */
  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Failed to initialize IndexedDB');
    }
    return this.db;
  }

  /**
   * Get all records
   */
  async getAllRecords(): Promise<CheckInRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS], 'readonly');
      const store = transaction.objectStore(STORES.RECORDS);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        console.error('Failed to get all records:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Save all records (replaces entire dataset)
   */
  async saveAllRecords(records: CheckInRecord[]): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS], 'readwrite');
      const store = transaction.objectStore(STORES.RECORDS);

      // Clear existing records first
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => {
        // Add all new records
        let completed = 0;
        const total = records.length;

        if (total === 0) {
          resolve();
          return;
        }

        records.forEach(record => {
          const addRequest = store.add(record);

          addRequest.onsuccess = () => {
            completed++;
            if (completed === total) {
              console.log(`Saved ${total} records to IndexedDB`);
              resolve();
            }
          };

          addRequest.onerror = () => {
            console.error('Failed to save record:', record.id, addRequest.error);
            reject(addRequest.error);
          };
        });
      };

      clearRequest.onerror = () => {
        console.error('Failed to clear records:', clearRequest.error);
        reject(clearRequest.error);
      };
    });
  }

  /**
   * Update a single record by ID
   */
  async updateRecord(record: CheckInRecord): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS], 'readwrite');
      const store = transaction.objectStore(STORES.RECORDS);
      const request = store.put(record);

      request.onsuccess = () => {
        console.log(`Updated record ${record.id}`);
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to update record:', record.id, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get records by user ID - optimized for user-based pagination
   * This is the primary method for getting all images of the same person
   */
  async getRecordsByUserId(userId: string): Promise<CheckInRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS], 'readonly');
      const store = transaction.objectStore(STORES.RECORDS);
      const index = store.index('user_id');
      const request = index.getAll(userId);

      request.onsuccess = () => {
        const records = request.result || [];
        // Sort by check-in date for consistent ordering
        records.sort((a, b) => new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime());
        console.log(`Retrieved ${records.length} records for user ${userId}`);
        resolve(records);
      };

      request.onerror = () => {
        console.error('Failed to get records by user ID:', userId, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all unique user IDs for navigation (DEPRECATED - use getAllUsers instead)
   */
  async getAllUserIds(): Promise<string[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS], 'readonly');
      const store = transaction.objectStore(STORES.RECORDS);
      const index = store.index('user_id');
      const request = index.getAllKeys();

      request.onsuccess = () => {
        // Remove duplicates and sort
        const uniqueUserIds = Array.from(new Set(request.result as string[])).sort();
        console.log(`Found ${uniqueUserIds.length} unique users`);
        resolve(uniqueUserIds);
      };

      request.onerror = () => {
        console.error('Failed to get all user IDs:', request.error);
        reject(request.error);
      };
    });
  }

  // ============== USER MANAGEMENT METHODS ==============

  /**
   * Generate users table from records - optimizes navigation performance
   */
  async generateUsersFromRecords(): Promise<void> {
    const records = await this.getAllRecords();
    const userMap = new Map<string, {
      records: CheckInRecord[];
      firstDate: Date;
      lastDate: Date;
    }>();

    // Group records by user and calculate metadata
    records.forEach(record => {
      const userId = record.user_id;
      const checkInDate = new Date(record.check_in_date);

      if (!userMap.has(userId)) {
        userMap.set(userId, {
          records: [],
          firstDate: checkInDate,
          lastDate: checkInDate
        });
      }

      const userInfo = userMap.get(userId)!;
      userInfo.records.push(record);

      if (checkInDate < userInfo.firstDate) userInfo.firstDate = checkInDate;
      if (checkInDate > userInfo.lastDate) userInfo.lastDate = checkInDate;
    });

    // Convert to User objects with proper ordering
    const users: User[] = [];
    let position = 1;

    // Sort users by numeric user_id
    const sortedUserIds = Array.from(userMap.keys()).sort((a, b) => {
      const aNum = parseInt(a.replace(/\D/g, '')) || 0;
      const bNum = parseInt(b.replace(/\D/g, '')) || 0;
      return aNum - bNum;
    });

    sortedUserIds.forEach(userId => {
      const userInfo = userMap.get(userId)!;

      // Calculate issue breakdown
      const issueBreakdown = { irrelevant: 0, person_mismatch: 0, screen: 0 };
      let flaggedRecordsCount = 0;

      userInfo.records.forEach(record => {
        if (record.issues?.irrelevant) {
          issueBreakdown.irrelevant++;
          flaggedRecordsCount++;
        }
        if (record.issues?.person_mismatch) {
          issueBreakdown.person_mismatch++;
          flaggedRecordsCount++;
        }
        if (record.issues?.screen) {
          issueBreakdown.screen++;
          flaggedRecordsCount++;
        }
      });

      // Determine audit status
      const hasFlags = flaggedRecordsCount > 0;
      const auditStatus: User['auditStatus'] = hasFlags ? 'flagged' : 'not_started';

      users.push({
        user_id: userId,
        position,
        recordCount: userInfo.records.length,
        firstCheckInDate: userInfo.firstDate.toISOString(),
        lastCheckInDate: userInfo.lastDate.toISOString(),
        auditStatus,
        flaggedRecordsCount,
        issueBreakdown,
        isCompleted: false
      });

      position++;
    });

    // Save users to IndexedDB
    await this.saveAllUsers(users);
    console.log(`Generated ${users.length} users from ${records.length} records`);
  }

  /**
   * Save all users (replaces entire users dataset)
   */
  async saveAllUsers(users: User[]): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.USERS], 'readwrite');
      const store = transaction.objectStore(STORES.USERS);

      // Clear existing users first
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => {
        // Add all new users
        let completed = 0;
        const total = users.length;

        if (total === 0) {
          resolve();
          return;
        }

        users.forEach(user => {
          const addRequest = store.add(user);

          addRequest.onsuccess = () => {
            completed++;
            if (completed === total) {
              console.log(`Saved ${total} users to IndexedDB`);
              resolve();
            }
          };

          addRequest.onerror = () => {
            console.error('Failed to save user:', user.user_id, addRequest.error);
            reject(addRequest.error);
          };
        });
      };

      clearRequest.onerror = () => {
        console.error('Failed to clear users:', clearRequest.error);
        reject(clearRequest.error);
      };
    });
  }

  /**
   * Get all users - optimized for navigation
   */
  async getAllUsers(): Promise<User[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.USERS], 'readonly');
      const store = transaction.objectStore(STORES.USERS);
      const index = store.index('position');
      const request = index.getAll();

      request.onsuccess = () => {
        const users = request.result || [];
        console.log(`Retrieved ${users.length} users`);
        resolve(users);
      };

      request.onerror = () => {
        console.error('Failed to get all users:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get a single user by ID
   */
  async getUserById(userId: string): Promise<User | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.USERS], 'readonly');
      const store = transaction.objectStore(STORES.USERS);
      const request = store.get(userId);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        console.error('Failed to get user:', userId, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Update a single user's metadata
   */
  async updateUser(user: User): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.USERS], 'readwrite');
      const store = transaction.objectStore(STORES.USERS);
      const request = store.put(user);

      request.onsuccess = () => {
        console.log(`Updated user ${user.user_id}`);
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to update user:', user.user_id, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Mark user as completed
   */
  async markUserCompleted(userId: string): Promise<void> {
    const user = await this.getUserById(userId);
    if (user) {
      user.isCompleted = true;
      user.auditStatus = user.flaggedRecordsCount > 0 ? 'flagged' : 'completed';
      user.lastReviewedAt = Date.now();
      await this.updateUser(user);
    }
  }

  /**
   * Get CSV metadata
   */
  async getCSVMetadata(): Promise<CSVMetadata | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CSV_METADATA], 'readonly');
      const store = transaction.objectStore(STORES.CSV_METADATA);
      const request = store.get('current');

      request.onsuccess = () => {
        const result = request.result as CSVMetadataStore | undefined;
        resolve(result?.metadata || null);
      };

      request.onerror = () => {
        console.error('Failed to get CSV metadata:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Save CSV metadata
   */
  async saveCSVMetadata(metadata: CSVMetadata | null): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.CSV_METADATA], 'readwrite');
      const store = transaction.objectStore(STORES.CSV_METADATA);

      if (metadata === null) {
        // Delete metadata
        const request = store.delete('current');
        request.onsuccess = () => {
          console.log('CSV metadata cleared');
          resolve();
        };
        request.onerror = () => {
          console.error('Failed to clear CSV metadata:', request.error);
          reject(request.error);
        };
      } else {
        // Save metadata
        const data: CSVMetadataStore = { id: 'current', metadata };
        const request = store.put(data);

        request.onsuccess = () => {
          console.log('CSV metadata saved');
          resolve();
        };

        request.onerror = () => {
          console.error('Failed to save CSV metadata:', request.error);
          reject(request.error);
        };
      }
    });
  }

  /**
   * Get a setting value
   */
  async getSetting<T>(key: string): Promise<T | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.SETTINGS], 'readonly');
      const store = transaction.objectStore(STORES.SETTINGS);
      const request = store.get(key);

      request.onsuccess = () => {
        const result = request.result as SettingsStore | undefined;
        resolve(result?.value || null);
      };

      request.onerror = () => {
        console.error('Failed to get setting:', key, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Save a setting value
   */
  async saveSetting<T>(key: string, value: T | null): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.SETTINGS], 'readwrite');
      const store = transaction.objectStore(STORES.SETTINGS);

      if (value === null) {
        // Delete setting
        const request = store.delete(key);
        request.onsuccess = () => {
          console.log(`Setting ${key} cleared`);
          resolve();
        };
        request.onerror = () => {
          console.error('Failed to clear setting:', key, request.error);
          reject(request.error);
        };
      } else {
        // Save setting
        const data: SettingsStore = { key, value };
        const request = store.put(data);

        request.onsuccess = () => {
          console.log(`Setting ${key} saved`);
          resolve();
        };

        request.onerror = () => {
          console.error('Failed to save setting:', key, request.error);
          reject(request.error);
        };
      }
    });
  }

  /**
   * Clear all data (reset app)
   */
  async clearAll(): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORES.RECORDS, STORES.USERS, STORES.CSV_METADATA, STORES.SETTINGS], 'readwrite');

      let completed = 0;
      const total = 4;

      const checkComplete = () => {
        completed++;
        if (completed === total) {
          console.log('All IndexedDB data cleared');
          resolve();
        }
      };

      // Clear all stores
      const recordsStore = transaction.objectStore(STORES.RECORDS);
      const recordsClear = recordsStore.clear();
      recordsClear.onsuccess = checkComplete;
      recordsClear.onerror = () => reject(recordsClear.error);

      const usersStore = transaction.objectStore(STORES.USERS);
      const usersClear = usersStore.clear();
      usersClear.onsuccess = checkComplete;
      usersClear.onerror = () => reject(usersClear.error);

      const metadataStore = transaction.objectStore(STORES.CSV_METADATA);
      const metadataClear = metadataStore.clear();
      metadataClear.onsuccess = checkComplete;
      metadataClear.onerror = () => reject(metadataClear.error);

      const settingsStore = transaction.objectStore(STORES.SETTINGS);
      const settingsClear = settingsStore.clear();
      settingsClear.onsuccess = checkComplete;
      settingsClear.onerror = () => reject(settingsClear.error);
    });
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('IndexedDB connection closed');
    }
  }
}

// Create singleton instance
export const indexedDBManager = new IndexedDBManager();

// Initialize on module load
indexedDBManager.init().catch(console.error);
