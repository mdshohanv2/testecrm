/**
 * App Component
 *
 * Main application component for the eCRM Check-in Audit System.
 * Manages the overall application state, user selection, and data persistence.
 *
 * Features:
 * - User selection and persistence with improved navigation
 * - CSV data management with user-first sorting
 * - LocalStorage state persistence
 * - Error boundary implementation
 * - Bulk operations support
 * - Navigation state tracking
 * - Image prefetching and caching: images for the current user are loaded and cached first, then next user, then previous user. All loaded images are cached in memory for the session and are not re-downloaded until the app is reset. The cache is cleared when the Reset App button is used.
 *
 * @component
 * @returns {JSX.Element} App component
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box, Button } from '@mui/material';
import ImageReview, { clearImageCache } from './components/ImageReview';
import { CheckInRecord } from './types';
import DownloadIcon from '@mui/icons-material/Download';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';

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

  // State for reset confirmation modals
  const [openFirstWarning, setOpenFirstWarning] = useState(false);
  const [openSecondWarning, setOpenSecondWarning] = useState(false);

  /**
   * Loads initial data from CSV and localStorage
   * Merges persisted changes with CSV data
   *
   * @returns {Promise<void>}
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

        // Sort records by user ID first, then chronologically within each user
        const sortedRecords = parsedRecords.sort((a, b) => {
          // First, compare user IDs numerically
          const userComparison = parseInt(a.user_id) - parseInt(b.user_id);
          if (userComparison !== 0) {
            return userComparison;
          }
          // If same user, sort by date chronologically
          return new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime();
        });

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
   * @param {string} id - The unique ID of the check-in record to update
   * @param {Object} issues - Object containing the issue flags to update
   * @param {boolean} [issues.irrelevant] - Flag indicating if the image is irrelevant
   * @param {boolean} [issues.person_mismatch] - Flag indicating if there's a person mismatch
   * @param {boolean} [issues.screen] - Flag indicating if it's a screen capture
   */
  const handleUpdateIssues = (id: string, issues: { irrelevant?: boolean; person_mismatch?: boolean; screen?: boolean }) => {
    setRecords(prevRecords => {
      const newRecords = prevRecords.map(record => {
        if (record.id === id) {
          return { ...record, issues };
        }
        return record;
      });
      setHasChanges(true);
      return newRecords;
    });
  };

  /**
   * Exports current data state to CSV
   * Deduplicates records by unique 'id' before export
   * Preserves all changes and maintains current state
   *
   * @returns {void}
   */
  const handleDownloadCSV = () => {
    const headers = ['ID', 'User ID', 'Check-In Date', 'Check-In Photo', 'irrelevant', 'person_mismatch', 'screen'];
    // Deduplicate by id
    const uniqueRecords = Array.from(new Map(records.map(r => [r.id, r])).values());
    const csvContent = [
      headers.join(','),
      ...uniqueRecords.map(record => [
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
   * Gets all unique user IDs from the records
   * Records are already sorted by user ID, so we can optimize this
   * @returns {string[]} Array of unique user IDs
   */
  const getUniqueUsers = (): string[] => {
    // Since records are sorted by user ID, we can just get unique values in order
    const uniqueUsers: string[] = [];
    let lastUserId = '';

    for (const record of records) {
      if (record.user_id !== lastUserId) {
        uniqueUsers.push(record.user_id);
        lastUserId = record.user_id;
      }
    }

    return uniqueUsers;
  };

  /**
   * Navigates to the next user in the dataset
   * Uses unique user list to ensure all users are accessible
   */
  const handleNextUser = () => {
    const uniqueUsers = getUniqueUsers();
    const currentIndex = uniqueUsers.indexOf(currentUserId);
    if (currentIndex < uniqueUsers.length - 1) {
      setCurrentUserId(uniqueUsers[currentIndex + 1]);
      // Scroll to top when navigating to next user
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * Navigates to the previous user in the dataset
   * Uses unique user list to ensure all users are accessible
   */
  const handlePreviousUser = () => {
    const uniqueUsers = getUniqueUsers();
    const currentIndex = uniqueUsers.indexOf(currentUserId);
    if (currentIndex > 0) {
      setCurrentUserId(uniqueUsers[currentIndex - 1]);
      // Scroll to top when navigating to previous user
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * Gets navigation state for the current user
   * @returns {Object} Navigation state with hasNext and hasPrevious flags
   */
  const getNavigationState = () => {
    const uniqueUsers = getUniqueUsers();
    const currentIndex = uniqueUsers.indexOf(currentUserId);
    return {
      hasNext: currentIndex < uniqueUsers.length - 1,
      hasPrevious: currentIndex > 0,
      currentIndex: currentIndex + 1,
      totalUsers: uniqueUsers.length
    };
  };

  // Helper to get records for a given userId
  const getRecordsForUser = (userId: string) => records.filter(r => r.user_id === userId);

  // Get unique user list and current index
  const uniqueUsers = getUniqueUsers();
  const currentIndex = uniqueUsers.indexOf(currentUserId);
  const nextUserId = currentIndex < uniqueUsers.length - 1 ? uniqueUsers[currentIndex + 1] : null;
  const previousUserId = currentIndex > 0 ? uniqueUsers[currentIndex - 1] : null;
  const nextUserRecords = nextUserId ? getRecordsForUser(nextUserId) : [];
  const previousUserRecords = previousUserId ? getRecordsForUser(previousUserId) : [];

  // Handler to open the first warning modal
  const handleOpenFirstWarning = () => setOpenFirstWarning(true);
  // Handler to close the first warning modal
  const handleCloseFirstWarning = () => setOpenFirstWarning(false);
  // Handler to proceed to the second warning modal
  const handleProceedToSecondWarning = () => {
    setOpenFirstWarning(false);
    setOpenSecondWarning(true);
  };
  // Handler to close the second warning modal
  const handleCloseSecondWarning = () => setOpenSecondWarning(false);
  // Handler to actually clear local storage and reload
  const handleClearLocalStorage = () => {
    localStorage.removeItem('ecrm-current-user');
    localStorage.removeItem('ecrm-records');
    localStorage.removeItem('ecrm-has-changes');
    clearImageCache();
    setOpenSecondWarning(false);
    window.location.reload();
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const navigationState = getNavigationState();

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
            navigationState={navigationState}
            nextUserRecords={nextUserRecords}
            previousUserRecords={previousUserRecords}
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
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleOpenFirstWarning}
                size="large"
                sx={{ ml: 2 }}
              >
                Reset App
              </Button>
            </Box>
          )}
          {/* First warning modal */}
          <Dialog open={openFirstWarning} onClose={handleCloseFirstWarning}>
            <DialogTitle>Reset Application?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                This will clear all locally saved progress and reload the app. Are you sure you want to continue?
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseFirstWarning} color="primary">Cancel</Button>
              <Button onClick={handleProceedToSecondWarning} color="secondary" autoFocus>Continue</Button>
            </DialogActions>
          </Dialog>
          {/* Second warning modal */}
          <Dialog open={openSecondWarning} onClose={handleCloseSecondWarning}>
            <DialogTitle>Are You Absolutely Sure?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                This action cannot be undone. All unsaved changes will be lost. Do you want to proceed?
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseSecondWarning} color="primary">Cancel</Button>
              <Button onClick={handleClearLocalStorage} color="error" autoFocus>Yes, Reset</Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
