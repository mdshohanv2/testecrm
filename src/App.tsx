/**
 * App Component
 *
 * Main application component for the eCRM Check-in Audit System.
 * Manages the overall application state, user selection, and data persistence.
 *
 * Features:
 * - User selection and persistence with improved navigation
 * - CSV data management with user-first sorting
 * - Enhanced CSV file upload with smart continuation and conflict resolution
 * - IndexedDB state persistence
 * - Error boundary implementation
 * - Bulk operations support
 * - Navigation state tracking
 * - Image prefetching and caching: images for the current user are loaded and cached first, then next user, then previous user. All loaded images are cached in memory for the session and are not re-downloaded until the app is reset. The cache is cleared when the Reset App button is used.
 *
 * @component
 * @returns {JSX.Element} App component
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, Box, Button, Paper, Typography, Alert, LinearProgress, Chip } from '@mui/material';
import ImageReview, { clearImageCache } from './components/ImageReview';
import { CheckInRecord, User } from './types';
import { indexedDBManager, SETTINGS_KEYS } from './utils/indexedDB';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ContinueIcon from '@mui/icons-material/PlayArrow';

import RefreshIcon from '@mui/icons-material/Refresh';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';

// Data now persisted in IndexedDB instead of localStorage

/**
 * CSV Metadata interface for tracking file information
 */
interface CSVMetadata {
  fileName: string;
  fileSize: number;
  recordCount: number;
  uploadTimestamp: number;
  lastModified: number;
  contentHash: string;
}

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
 * Simple hash function for CSV content comparison
 */
const generateContentHash = (content: string): string => {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
};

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
  const [currentUserId, setCurrentUserId] = useState<string>('');

  /**
   * Loading state indicator
   * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
   */
  const [loading, setLoading] = useState(true);

  /**
   * Show main interface or upload interface
   */
  const [showMainInterface, setShowMainInterface] = useState(false);

  /**
   * Tracks whether there are unsaved changes
   * @type {[boolean, React.Dispatch<React.SetStateAction<boolean>>]}
   */
  const [hasChanges, setHasChanges] = useState<boolean>(false);

  /**
   * CSV metadata for tracking file information
   */
  const [csvMetadata, setCsvMetadata] = useState<CSVMetadata | null>(null);

  // State for reset confirmation modals
  const [openFirstWarning, setOpenFirstWarning] = useState(false);
  const [openSecondWarning, setOpenSecondWarning] = useState(false);

  // State for conflict resolution
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingMetadata, setPendingMetadata] = useState<CSVMetadata | null>(null);

  // State for file upload
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  /**
   * Users list for optimized navigation
   */
  const [users, setUsers] = useState<User[]>([]);

  /**
   * Parses CSV text into CheckInRecord objects
   * @param {string} csvText - Raw CSV text content
   * @returns {CheckInRecord[]} Parsed and sorted records
   */
  const parseCSVData = useCallback((csvText: string): CheckInRecord[] => {
    const lines = csvText.split('\n');

        const parsedRecords: CheckInRecord[] = lines
      .slice(1) // Skip header
      .filter(line => line.trim()) // Remove empty lines
          .map(line => {
        const values = line.split(',').map(val => val.trim());
            return {
          id: values[0] || '',
          user_id: values[1] || '',
          check_in_date: values[2] || '',
          file_name: values[3] || '',
          issues: {
            irrelevant: values[4] === 'true',
            person_mismatch: values[5] === 'true',
            screen: values[6] === 'true'
          }
        };
      })
      .filter(record => record.id && record.user_id); // Filter out invalid records

        // Sort records by user ID first, then chronologically within each user
    return parsedRecords.sort((a, b) => {
          const userComparison = parseInt(a.user_id) - parseInt(b.user_id);
          if (userComparison !== 0) {
            return userComparison;
          }
          return new Date(a.check_in_date).getTime() - new Date(b.check_in_date).getTime();
        });
  }, []);

  /**
   * Creates metadata object for CSV file
   */
  const createCSVMetadata = useCallback((file: File, content: string, recordCount: number): CSVMetadata => {
    return {
      fileName: file.name,
      fileSize: file.size,
      recordCount,
      uploadTimestamp: Date.now(),
      lastModified: file.lastModified,
      contentHash: generateContentHash(content)
    };
  }, []);

  /**
   * Checks if two CSV files are the same
   */
  const isSameCSV = useCallback((metadata1: CSVMetadata, metadata2: CSVMetadata): boolean => {
    return metadata1.contentHash === metadata2.contentHash &&
           metadata1.fileName === metadata2.fileName &&
           metadata1.fileSize === metadata2.fileSize;
  }, []);

  /**
   * Processes uploaded CSV file with conflict resolution
   * @param {File} file - The uploaded CSV file
   * @param {boolean} forceReplace - Whether to force replace existing data
   */
  const handleFileUpload = useCallback(async (file: File, forceReplace: boolean = false) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setUploadError('Please select a CSV file.');
      return;
    }

    setUploadLoading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const text = await file.text();
      const parsedRecords = parseCSVData(text);

      if (parsedRecords.length === 0) {
        setUploadError('No valid records found in the CSV file. Please check the format.');
        return;
      }

      const newMetadata = createCSVMetadata(file, text, parsedRecords.length);

      // Check if this is the same CSV as before
      if (csvMetadata && !forceReplace) {
        if (isSameCSV(csvMetadata, newMetadata)) {
          // Same CSV - continue from where left off
          setUploadSuccess(true);
          setTimeout(() => setUploadSuccess(false), 3000);
          setShowMainInterface(true);
          return;
        } else if (records.length > 0 && hasChanges) {
          // Different CSV and has existing progress - show conflict dialog
          setPendingFile(file);
          setPendingMetadata(newMetadata);
          setShowConflictDialog(true);
          return;
        }
      }

      // Load new CSV data
      setRecords(parsedRecords);
      setCurrentUserId(parsedRecords[0].user_id);
      setHasChanges(false);
      setCsvMetadata(newMetadata);

      // Save to IndexedDB
      await indexedDBManager.saveAllRecords(parsedRecords);
      await indexedDBManager.saveSetting(SETTINGS_KEYS.CURRENT_USER, parsedRecords[0].user_id);
      await indexedDBManager.saveSetting(SETTINGS_KEYS.HAS_CHANGES, false);
      await indexedDBManager.saveCSVMetadata(newMetadata);

      // Generate users table for optimized navigation
      await indexedDBManager.generateUsersFromRecords();
      const newUsers = await indexedDBManager.getAllUsers();
      setUsers(newUsers);

      // Clear image cache for fresh start
      clearImageCache();

      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
      setShowMainInterface(true);

    } catch (error) {
      console.error('Error processing CSV file:', error);
      setUploadError('Error processing the CSV file. Please check the file format.');
    } finally {
      setUploadLoading(false);
    }
  }, [parseCSVData, createCSVMetadata, csvMetadata, isSameCSV, records.length, hasChanges]);

  /**
   * Exports current data state to CSV
   * Deduplicates records by unique 'id' before export
   * Preserves all changes and maintains current state
   *
   * @returns {void}
   */
  const handleDownloadCSV = useCallback(() => {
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
    a.download = csvMetadata?.fileName || 'updated_input.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [records, csvMetadata]);

  /**
   * Handles conflict resolution - export current progress
   */
  const handleExportBeforeReplace = useCallback(() => {
    handleDownloadCSV();
    setShowConflictDialog(false);

    // Process the pending file after a short delay
    setTimeout(() => {
      if (pendingFile) {
        handleFileUpload(pendingFile, true);
        setPendingFile(null);
        setPendingMetadata(null);
      }
    }, 500);
  }, [pendingFile, handleDownloadCSV, handleFileUpload]);

  /**
   * Handles conflict resolution - replace without export
   */
  const handleReplaceWithoutExport = useCallback(() => {
    setShowConflictDialog(false);
    if (pendingFile) {
      handleFileUpload(pendingFile, true);
      setPendingFile(null);
      setPendingMetadata(null);
    }
  }, [pendingFile, handleFileUpload]);

  /**
   * Handles conflict resolution - cancel
   */
  const handleCancelConflict = useCallback(() => {
    setShowConflictDialog(false);
    setPendingFile(null);
    setPendingMetadata(null);
  }, []);

  /**
   * Handles file drop for drag and drop upload
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  /**
   * Handles drag over event
   */
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  /**
   * Handles drag leave event
   */
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  /**
   * Handles file input change
   */
  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  /**
   * Continue with existing data
   */
  const handleContinueExisting = useCallback(() => {
    setShowMainInterface(true);
  }, []);

  /**
   * Load initial data and determine interface to show
   */
  useEffect(() => {
    const loadData = async () => {
      try {
        // Check for existing data in IndexedDB
        const savedRecords = await indexedDBManager.getAllRecords();
        const savedUsers = await indexedDBManager.getAllUsers();
        const savedMetadata = await indexedDBManager.getCSVMetadata();
        const savedCurrentUser = await indexedDBManager.getSetting<string>(SETTINGS_KEYS.CURRENT_USER);
        const savedHasChanges = await indexedDBManager.getSetting<boolean>(SETTINGS_KEYS.HAS_CHANGES);

        if (savedRecords.length > 0 && savedMetadata) {
          setRecords(savedRecords);
          setCsvMetadata(savedMetadata);
          setHasChanges(savedHasChanges || false);

          // Check if users table exists, generate if missing
          if (savedUsers.length === 0) {
            console.log('Users table missing, generating from records...');
            await indexedDBManager.generateUsersFromRecords();
            const generatedUsers = await indexedDBManager.getAllUsers();
            setUsers(generatedUsers);
          } else {
            setUsers(savedUsers);
          }

          // Validate currentUserId
          if (savedCurrentUser && !savedRecords.some((r: CheckInRecord) => r.user_id === savedCurrentUser)) {
            setCurrentUserId(savedRecords[0].user_id);
          } else if (!savedCurrentUser && savedRecords.length > 0) {
            setCurrentUserId(savedRecords[0].user_id);
          } else {
            setCurrentUserId(savedCurrentUser || '');
          }

          // Don't auto-show main interface - let user choose
          setLoading(false);
          return;
        }

        // Try to load from fallback CSV file
        try {
        const response = await fetch('/updated_input.csv');
          if (response.ok) {
        const text = await response.text();
            const parsedRecords = parseCSVData(text);

            if (parsedRecords.length > 0) {
              const metadata = createCSVMetadata(
                new File([text], 'updated_input.csv', { type: 'text/csv' }),
                text,
                parsedRecords.length
              );

              setRecords(parsedRecords);
              setCsvMetadata(metadata);

              if (!currentUserId) {
                setCurrentUserId(parsedRecords[0].user_id);
              }

                                  // Save to IndexedDB
              await indexedDBManager.saveAllRecords(parsedRecords);
              await indexedDBManager.saveCSVMetadata(metadata);

              // Generate users table for optimized navigation
              await indexedDBManager.generateUsersFromRecords();
              const newUsers = await indexedDBManager.getAllUsers();
              setUsers(newUsers);
            }
          }
        } catch (error) {
          console.log('No fallback CSV found - user will upload through interface');
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parseCSVData, createCSVMetadata]);

  // Effect to persist currentUserId to IndexedDB
  useEffect(() => {
    if (currentUserId) {
      indexedDBManager.saveSetting(SETTINGS_KEYS.CURRENT_USER, currentUserId);
    }
  }, [currentUserId]);

  // Effect to persist records and changes state to IndexedDB
  useEffect(() => {
    if (records.length > 0) {
      indexedDBManager.saveAllRecords(records);
      indexedDBManager.saveSetting(SETTINGS_KEYS.HAS_CHANGES, hasChanges);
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
          const updatedRecord = { ...record, issues };
          // Update individual record in IndexedDB
          indexedDBManager.updateRecord(updatedRecord);
          return updatedRecord;
        }
        return record;
      });
      setHasChanges(true);

      // Update users table to keep metadata in sync
      setTimeout(async () => {
        await indexedDBManager.generateUsersFromRecords();
        const updatedUsers = await indexedDBManager.getAllUsers();
        setUsers(updatedUsers);
      }, 100);

      return newRecords;
    });
  };



  /**
   * Gets all users - optimized with users table
   * @returns {string[]} Array of user IDs in order
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getUniqueUsers = (): string[] => {
    return users.map(user => user.user_id);
  };

  /**
   * Gets navigation information for the current user
   * @returns {Object} Navigation state information
   */
  const getNavigationState = () => {
    const currentUser = users.find(user => user.user_id === currentUserId);

    if (!currentUser) {
      return {
        hasNext: false,
        hasPrevious: false,
        currentIndex: 0,
        totalUsers: users.length
      };
    }

    return {
      hasNext: currentUser.position < users.length,
      hasPrevious: currentUser.position > 1,
      currentIndex: currentUser.position,
      totalUsers: users.length
    };
  };

  /**
   * Navigates to the next user in the sequence
   * Auto-scrolls to top for better UX
   */
  const handleNextUser = () => {
    const currentUser = users.find(user => user.user_id === currentUserId);
    if (currentUser && currentUser.position < users.length) {
      const nextUser = users.find(user => user.position === currentUser.position + 1);
      if (nextUser) {
        setCurrentUserId(nextUser.user_id);
        // Auto-scroll to top when navigating to next user
      window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  /**
   * Navigates to the previous user in the sequence
   * Auto-scrolls to top for better UX
   */
  const handlePreviousUser = () => {
    const currentUser = users.find(user => user.user_id === currentUserId);
    if (currentUser && currentUser.position > 1) {
      const previousUser = users.find(user => user.position === currentUser.position - 1);
      if (previousUser) {
        setCurrentUserId(previousUser.user_id);
        // Auto-scroll to top when navigating to previous user
      window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Get records for prefetching
  const currentUser = users.find(user => user.user_id === currentUserId);
  const nextUser = currentUser ? users.find(user => user.position === currentUser.position + 1) : null;
  const previousUser = currentUser ? users.find(user => user.position === currentUser.position - 1) : null;

  const nextUserId = nextUser?.user_id || null;
  const previousUserId = previousUser?.user_id || null;

  const nextUserRecords = nextUserId ? records.filter(r => r.user_id === nextUserId) : [];
  const previousUserRecords = previousUserId ? records.filter(r => r.user_id === previousUserId) : [];

  // Reset confirmation handlers
  const handleOpenFirstWarning = () => {
    setOpenFirstWarning(true);
  };

  const handleCloseFirstWarning = () => {
    setOpenFirstWarning(false);
  };

  const handleProceedToSecondWarning = () => {
    setOpenFirstWarning(false);
    setOpenSecondWarning(true);
  };

  const handleCloseSecondWarning = () => {
    setOpenSecondWarning(false);
  };

    const handleGoHome = () => {
    // Simply return to upload interface without clearing data
    setShowMainInterface(false);
  };

  const handleConfirmReset = async () => {
    // Clear all IndexedDB data first
    await indexedDBManager.clearAll();

    // Clear image cache
    clearImageCache();

    // Reset all state variables
    setShowMainInterface(false);
    setRecords([]);
    setUsers([]);
    setCurrentUserId('');
    setHasChanges(false);
    setCsvMetadata(null);
    setLoading(true); // Set loading to true so the UI shows loading state

    // Clear upload states
    setUploadLoading(false);
    setUploadError(null);
    setUploadSuccess(false);

    // Clear conflict resolution states
    setShowConflictDialog(false);
    setPendingFile(null);
    setPendingMetadata(null);

    // Close dialog
    setOpenSecondWarning(false);

    // Force a re-initialization after clearing everything
    setTimeout(() => {
      setLoading(false); // This will trigger the upload interface to show
    }, 100);
  };

  const navigationState = getNavigationState();

  // Show loading state
  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Container maxWidth="md">
          <Box sx={{ my: 4, textAlign: 'center' }}>
            <LinearProgress />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Loading...
            </Typography>
          </Box>
        </Container>
      </ThemeProvider>
    );
  }

  // Show main interface when user chooses to continue
  if (showMainInterface && records.length > 0) {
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
            onGoHome={handleGoHome}
            navigationState={navigationState}
            nextUserRecords={nextUserRecords}
            previousUserRecords={previousUserRecords}
          />
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center', gap: 2 }}>
              {hasChanges && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<DownloadIcon />}
                  onClick={handleDownloadCSV}
                  size="large"
                >
                  Export to CSV
                </Button>
              )}
            </Box>

            {/* Upload Status for main interface */}
            {uploadLoading && (
              <Box sx={{ mt: 2 }}>
                <LinearProgress />
                <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                  Processing new CSV file...
                </Typography>
              </Box>
            )}

            {uploadError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {uploadError}
              </Alert>
            )}

            {uploadSuccess && (
              <Alert severity="success" sx={{ mt: 2 }}>
                New CSV file uploaded successfully! {records.length} records loaded.
              </Alert>
            )}
          </Box>
        </Container>
      </ThemeProvider>
    );
  }

  // Always show upload interface first
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md">
        <Box sx={{ my: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            eCRM Check-in Audit System
          </Typography>

          {/* Show existing data info if available */}
          {records.length > 0 && csvMetadata && (
            <Paper elevation={2} sx={{ p: 3, mb: 3, backgroundColor: 'rgba(25, 118, 210, 0.05)' }}>
              <Typography variant="h6" gutterBottom>
                Previous Session Found
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Chip label={`File: ${csvMetadata.fileName}`} color="primary" variant="outlined" />
                <Chip label={`${csvMetadata.recordCount} records`} color="primary" variant="outlined" />
                <Chip
                  label={hasChanges ? 'Has changes' : 'No changes'}
                  color={hasChanges ? 'warning' : 'success'}
                  variant="outlined"
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<ContinueIcon />}
                  onClick={handleContinueExisting}
                  size="large"
                >
                  Continue Previous Session
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={async () => {
                    // Clear existing session state to force fresh upload
                    setShowMainInterface(false);
                        setRecords([]);
    setUsers([]);
    setCsvMetadata(null);
    setCurrentUserId('');
    setHasChanges(false);
                    // Clear IndexedDB to prevent auto-reload
                    await indexedDBManager.clearAll();
                  }}
                  size="large"
                >
                  Upload New CSV
                </Button>
              </Box>
            </Paper>
          )}

          <Typography variant="h6" color="text.secondary" align="center" sx={{ mb: 4 }}>
            {records.length > 0 ? 'Upload a new CSV file or continue with your previous session' : 'Upload a CSV file to start auditing check-in photos'}
          </Typography>

          {/* Upload Interface */}
          <Paper
            elevation={3}
            sx={{
              p: 4,
              textAlign: 'center',
              border: isDragOver ? '2px dashed #1976d2' : '2px dashed #ccc',
              backgroundColor: isDragOver ? 'rgba(25, 118, 210, 0.05)' : 'transparent',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById('csv-file-input')?.click()}
          >
            <CloudUploadIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragOver ? 'Drop your CSV file here' : 'Upload CSV File'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              Drag and drop your CSV file here, or click to browse
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Expected format: ID, User ID, Check-In Date, Check-In Photo, irrelevant, person_mismatch, screen
            </Typography>

            <input
              id="csv-file-input"
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={handleFileInputChange}
            />

            <Button
              variant="contained"
              startIcon={<UploadFileIcon />}
              sx={{ mt: 3 }}
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById('csv-file-input')?.click();
              }}
            >
              Choose File
            </Button>
          </Paper>

          {/* Upload Status */}
          {uploadLoading && (
            <Box sx={{ mt: 3 }}>
              <LinearProgress />
              <Typography variant="body2" align="center" sx={{ mt: 1 }}>
                Processing CSV file...
              </Typography>
            </Box>
          )}

          {uploadError && (
            <Alert severity="error" sx={{ mt: 3 }}>
              {uploadError}
            </Alert>
          )}

          {uploadSuccess && (
            <Alert severity="success" sx={{ mt: 3 }}>
              CSV file uploaded successfully! {records.length} records loaded.
            </Alert>
          )}

          {/* Reset App Section */}
          {(records.length > 0 || hasChanges) && (
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleOpenFirstWarning}
                size="large"
                startIcon={<RefreshIcon />}
              >
                Reset App
              </Button>
            </Box>
          )}

          {/* Conflict Resolution Dialog */}
          <Dialog open={showConflictDialog} onClose={handleCancelConflict} maxWidth="sm" fullWidth>
            <DialogTitle>CSV File Conflict</DialogTitle>
            <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                You're uploading a different CSV file, but you have unsaved changes in your current session.
              </DialogContentText>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Current Session:</Typography>
                <Typography variant="body2">• File: {csvMetadata?.fileName}</Typography>
                <Typography variant="body2">• Records: {csvMetadata?.recordCount}</Typography>
                <Typography variant="body2">• Has unsaved changes</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">New File:</Typography>
                <Typography variant="body2">• File: {pendingMetadata?.fileName}</Typography>
                <Typography variant="body2">• Records: {pendingMetadata?.recordCount}</Typography>
              </Box>
              <DialogContentText>
                What would you like to do?
              </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ flexDirection: 'column', gap: 1, alignItems: 'stretch', p: 3 }}>
              <Button
                onClick={handleExportBeforeReplace}
                variant="contained"
                color="primary"
                startIcon={<DownloadIcon />}
                fullWidth
              >
                Export Current Progress & Load New CSV
              </Button>
              <Button
                onClick={handleReplaceWithoutExport}
                variant="outlined"
                color="warning"
                startIcon={<RefreshIcon />}
                fullWidth
              >
                Discard Changes & Load New CSV
              </Button>
              <Button
                onClick={handleCancelConflict}
                variant="text"
                color="inherit"
                fullWidth
              >
                Cancel
              </Button>
            </DialogActions>
          </Dialog>

          {/* Reset confirmation dialogs */}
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

          <Dialog open={openSecondWarning} onClose={handleCloseSecondWarning}>
            <DialogTitle>Final Confirmation</DialogTitle>
            <DialogContent>
              <DialogContentText>
                This action cannot be undone. All unsaved changes will be lost permanently.
                Are you absolutely sure you want to reset the application?
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseSecondWarning} color="primary">Cancel</Button>
              <Button onClick={handleConfirmReset} color="secondary" variant="contained" autoFocus>
                Reset App
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
