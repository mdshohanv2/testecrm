import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { CheckInRecord } from '../types';

interface AuditDB extends DBSchema {
  'audit-records': {
    key: string; // record id
    value: CheckInRecord;
  };
}

const DB_NAME = 'ecrm-checkin-audit';
const STORE_NAME = 'audit-records';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<AuditDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<AuditDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllRecords(): Promise<CheckInRecord[]> {
  const db = await getDb();
  return db.getAll(STORE_NAME);
}

export async function bulkSaveRecords(records: CheckInRecord[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  for (const record of records) {
    tx.store.put(record);
  }
  await tx.done;
}

export async function updateRecord(record: CheckInRecord): Promise<void> {
  const db = await getDb();
  await db.put(STORE_NAME, record);
}

export async function clearAllRecords(): Promise<void> {
  const db = await getDb();
  await db.clear(STORE_NAME);
}
