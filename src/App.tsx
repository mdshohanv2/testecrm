/**
 * Main application component for the eCRM Check-in Audit system.
 * This application allows auditors to review and flag issues with user check-in photos.
 *
 * Key features:
 * - CSV data loading and processing
 * - User-by-user navigation
 * - Issue flagging and tracking
 * - Export of audit results
 *
 * @component
 * @example
 * ```tsx
 * <App />
 * ```
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box, Button } from '@mui/material';
import ImageReview from './components/ImageReview';
import { CheckInRecord } from './types';
import DownloadIcon from '@mui/icons-material/Download';

// Constants for localStorage keys
const STORAGE_KEYS = {
  CURRENT_USER: 'ecrm-current-user',
  RECORDS: 'ecrm-records',
  HAS_CHANGES: 'ecrm-has-changes'
};

/**
 * Material-UI theme configuration
 * Defines color palette and other theme settings
 */
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

/**
 * Main App Component Implementation
 * Manages application state and data flow
 *
 * @returns {JSX.Element} Rendered application
 */
function App() {
  /**
   * Application State
   * @type {[CheckInRecord[], React.Dispatch<React.SetStateAction<CheckInRecord[]>>]}
   */
  const [records, setRecords] = useState<CheckInRecord[]>([]);

  /**
   * Currently selected user ID
   * @type {[string, React.Dispatch<React.SetStateAction<string>>]}
   */
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    // Initialize from localStorage if available
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || '';
  });

  /**
   * Loading state indicator
   * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
   */
  const [loading, setLoading] = useState(true);

  /**
   * Tracks whether there are unsaved changes
   * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
   */
  const [hasChanges, setHasChanges] = useState<boolean>(() => {
    // Initialize from localStorage if available
    return localStorage.getItem(STORAGE_KEYS.HAS_CHANGES) === 'true';
  });

  /**
   * Effect hook to load and process CSV data on component mount
   * Reads the CSV file, parses it into CheckInRecord objects, and sorts by date
   */
  useEffect(() => {
    /**
     * Asynchronously loads and processes CSV data
     * @async
     * @throws {Error} If CSV loading or parsing fails
     */
    const loadData = async () => {
      try {
        // Try to load from localStorage first
        const savedRecords = localStorage.getItem(STORAGE_KEYS.RECORDS);
        if (savedRecords) {
          const parsedRecords = JSON.parse(savedRecords) as CheckInRecord[];
          setRecords(parsedRecords);
          // If we have a saved currentUserId but it's not valid, reset it
          if (currentUserId && !parsedRecords.some((r: CheckInRecord) => r.user_id === currentUserId)) {
            setCurrentUserId(parsedRecords[0].user_id);
          } else if (!currentUserId && parsedRecords.length > 0) {
            // If no currentUserId is set, set it to the first user
            setCurrentUserId(parsedRecords[0].user_id);
          }
          setLoading(false);
          return;
        }

        const response = await fetch('/updated_input.csv');
        const text = await response.text();

        const lines = text.split('\n');
        const headers = lines[0].split(',');

        /**
         * Parse CSV lines into CheckInRecord objects
         * @type {CheckInRecord[]}
         */
        const parsedRecords: CheckInRecord[] = lines
          .slice(1)
          .filter(line => line.trim())
          .map(line => {
            const values = line.split(',');
            return {
              id: values[0],
              user_id: values[1],
              check_in_date: values[2],
              file_name: values[3].trim(),
              issues: {}
            };
          });

        // Sort records chronologically
        const sortedRecords = parsedRecords.sort((a, b) =>
          new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime()
        );

        setRecords(sortedRecords);
        // Set initial user ID to first record's user if not already set
        if (!currentUserId && sortedRecords.length > 0) {
          setCurrentUserId(sortedRecords[0].user_id);
        }

        // Save to localStorage
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(sortedRecords));
      } catch (error) {
        console.error('Error loading CSV:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUserId]);

  // Effect to persist currentUserId to localStorage
  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, currentUserId);
    }
  }, [currentUserId]);

  // Effect to persist records and changes state to localStorage
  useEffect(() => {
    if (records.length > 0) {
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
      localStorage.setItem(STORAGE_KEYS.HAS_CHANGES, hasChanges.toString());
    }
  }, [records, hasChanges]);

  /**
   * Updates the issues for a specific check-in record
   * @param {string} fileName - The filename of the check-in photo to update
   * @param {Object} issues - Object containing the issue flags to update
   * @param {boolean} [issues.irrelevant] - Flag indicating if the image is irrelevant
   * @param {boolean} [issues.person_mismatch] - Flag indicating if there's a person mismatch
   * @param {boolean} [issues.screen] - Flag indicating if it's a screen capture
   */
  const handleUpdateIssues = (fileName: string, issues: { irrelevant?: boolean; person_mismatch?: boolean; screen?: boolean }) => {
    setRecords(prevRecords => {
      const newRecords = prevRecords.map(record => {
        if (record.file_name === fileName) {
          return { ...record, issues };
        }
        return record;
      });
      setHasChanges(true);
      return newRecords;
    });
  };

  /**
   * Generates and triggers download of updated CSV file with audit results
   * Includes all original data plus issue flags
   */
  const handleDownloadCSV = () => {
    const headers = ['ID', 'User ID', 'Check-In Date', 'Check-In Photo', 'irrelevant', 'person_mismatch', 'screen'];
    const csvContent = [
      headers.join(','),
      ...records.map(record => [
        record.id,
        record.user_id,
        record.check_in_date,
        record.file_name,
        record.issues?.irrelevant ? 'true' : 'false',
        record.issues?.person_mismatch ? 'true' : 'false',
        record.issues?.screen ? 'true' : 'false'
      ].join(','))
    ].join('\n');

    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'updated_input.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /**
   * Navigates to the next user in the dataset
   * Finds the first record with a different user_id after the current user
   */
  const handleNextUser = () => {
    const currentIndex = records.findIndex(r => r.user_id === currentUserId);
    const nextUserRecord = records.find((r, index) =>
      index > currentIndex && r.user_id !== currentUserId
    );
    if (nextUserRecord) {
      setCurrentUserId(nextUserRecord.user_id);
    }
  };

  /**
   * Navigates to the previous user in the dataset
   * Finds the last record with a different user_id before the current user
   */
  const handlePreviousUser = () => {
    const currentIndex = records.findIndex(r => r.user_id === currentUserId);
    const prevUserRecord = [...records].reverse().find((r, index) =>
      records.length - 1 - index < currentIndex && r.user_id !== currentUserId
    );
    if (prevUserRecord) {
      setCurrentUserId(prevUserRecord.user_id);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth={false}>
        <Box sx={{ my: 4 }}>
          <ImageReview
            records={records.filter(r => r.user_id === currentUserId)}
            currentUserId={currentUserId}
            onUpdateIssues={handleUpdateIssues}
            onNextUser={handleNextUser}
            onPreviousUser={handlePreviousUser}
          />
          {hasChanges && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<DownloadIcon />}
                onClick={handleDownloadCSV}
                size="large"
              >
                Export to CSV
              </Button>
            </Box>
          )}
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
