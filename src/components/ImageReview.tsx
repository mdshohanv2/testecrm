/**
 * ImageReview Component
 *
 * A component for displaying and reviewing check-in photos in a grid layout.
 * Provides functionality for:
 * - Displaying images with fallback to S3 storage
 * - Image zoom/preview
 * - Issue flagging (irrelevant, person mismatch, screen)
 * - Loading states and error handling
 * - User navigation
 * - Image prefetching and caching: images for the current user are loaded and cached first, then next user, then previous user. All loaded images are cached in memory for the session and are not re-downloaded until the app is reset. The cache is cleared when the Reset App button is used.
 *
 * @component
 * @example
 * ```tsx
 * <ImageReview
 *   records={userRecords}
 *   currentUserId="user123"
 *   onUpdateIssues={(fileName, issues) => handleIssues(fileName, issues)}
 *   onNextUser={() => handleNextUser()}
 *   onPreviousUser={() => handlePreviousUser()}
 *   nextUserRecords={nextUserRecords}
 *   previousUserRecords={previousUserRecords}
 * />
 * ```
 */

import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Paper, ButtonGroup, Modal, IconButton, CircularProgress, Grid, AppBar, Toolbar } from '@mui/material';
import { CheckInRecord } from '../types';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import ScreenshotMonitorIcon from '@mui/icons-material/ScreenshotMonitor';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import BrokenImageIcon from '@mui/icons-material/BrokenImage';
import BlockIcon from '@mui/icons-material/Block';
import HomeIcon from '@mui/icons-material/Home';
import { S3_CONFIG } from '../config/constants';

/**
 * Props for the ImageReview component
 * @interface
 */
interface ImageReviewProps {
  /** Array of check-in records to display */
  records: CheckInRecord[];
  /** Currently selected user ID */
  currentUserId: string;
  /** Callback for updating image issues */
  onUpdateIssues: (fileName: string, issues: { irrelevant?: boolean; person_mismatch?: boolean; screen?: boolean }) => void;
  /** Callback for navigating to next user */
  onNextUser: () => void;
  /** Callback for navigating to previous user */
  onPreviousUser: () => void;
  /** Callback for navigating to home page */
  onGoHome: () => void;
  /** Navigation state information */
  navigationState: {
    hasNext: boolean;
    hasPrevious: boolean;
    currentIndex: number;
    totalUsers: number;
  };
  /** Records for the next user (for prefetching) */
  nextUserRecords: CheckInRecord[];
  /** Records for the previous user (for prefetching) */
  previousUserRecords: CheckInRecord[];
}

// Module-level image cache (persists across component unmounts)
const imageCache = new Map<string, HTMLImageElement>();

/**
 * Clears the image cache. Call this on app reset.
 * All loaded images are removed from the in-memory cache, so they will be re-downloaded on next access.
 */
export function clearImageCache() {
  imageCache.clear();
}

/**
 * ImageReview Component Implementation
 * @param {ImageReviewProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
const ImageReview: React.FC<ImageReviewProps> = ({
  records,
  currentUserId,
  onUpdateIssues,
  onNextUser,
  onPreviousUser,
  onGoHome,
  navigationState,
  nextUserRecords,
  previousUserRecords,
}) => {
  // Local state management
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<CheckInRecord | null>(null);
  const [loadingImages, setLoadingImages] = useState<{ [key: string]: boolean }>({});
  const [failedImages, setFailedImages] = useState<{ [key: string]: boolean }>({});
  const [imageUrls, setImageUrls] = useState<{ [key: string]: string }>({});

  // Initialize loading states for new records
  useEffect(() => {
    records.forEach(record => {
      if (loadingImages[record.file_name] === undefined) {
        setLoadingImages(prev => ({ ...prev, [record.file_name]: false }));
      }
    });
  }, [records, loadingImages]);

  /**
   * Handles clicking on an image to show preview modal
   * @param {string} imagePath - Path to the image to preview
   * @param {CheckInRecord} record - The record associated with the image
   */
  const handleImageClick = (imagePath: string, record: CheckInRecord) => {
    setSelectedRecord(record);
    if (failedImages[record.file_name]) {
      // If the image failed to load locally, use S3 URL
      const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${record.user_id}/${record.file_name}`;
      setSelectedImage(s3Url);
    } else if (imageUrls[record.file_name]) {
      // Use cached URL if available
      setSelectedImage(imageUrls[record.file_name]);
    } else {
      setSelectedImage(imagePath);
    }
  };

  /**
   * Closes the image preview modal
   */
  const handleCloseModal = () => {
    setSelectedImage(null);
    setSelectedRecord(null);
  };

  /**
   * Formats a date string into a localized, human-readable format
   * @param {string} dateString - ISO date string to format
   * @returns {string} Formatted date string
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

    /**
   * Handles successful image load
   * @param {string} fileName - Name of the successfully loaded image
   */
  const handleImageLoad = (fileName: string) => {
    setLoadingImages(prev => ({ ...prev, [fileName]: false }));
    setFailedImages(prev => ({ ...prev, [fileName]: false }));
  };

  /**
   * Handles failed image load
   * @param {string} fileName - Name of the failed image
   */
  const handleImageError = (fileName: string) => {
    setLoadingImages(prev => ({ ...prev, [fileName]: false }));
    setFailedImages(prev => ({ ...prev, [fileName]: true }));
  };

  /**
   * Checks if a string is a valid URL
   * @param {string} str - String to check
   * @returns {boolean} True if the string is a valid URL
   */
  const isUrl = (str: string): boolean => {
    try {
      new URL(str);
      return true;
    } catch {
      return false;
    }
  };

  /**
   * Gets the appropriate image source based on the file_name field
   * @param {string} fileName - The file_name from the record
   * @returns {string} The image source URL
   */
  const getImageSource = (fileName: string): string => {
    if (isUrl(fileName)) {
      return fileName; // Use the URL directly
    }
    return `/images/${fileName}`; // Use local path
  };

  /**
   * Toggles all images for the current user as irrelevant/not irrelevant
   */
  const handleMarkAllIrrelevant = () => {
    // Check if all images are currently marked as irrelevant
    const allIrrelevant = records.every(record => record.issues?.irrelevant);

    // Toggle: if all are irrelevant, unflag all; otherwise, flag all as irrelevant
    const newIrrelevantState = !allIrrelevant;

    records.forEach(record => {
      onUpdateIssues(record.id, {
        ...record.issues,
        irrelevant: newIrrelevantState
      });
    });

    // Scroll to top after bulk operation to show the updated state
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check if all images for current user are marked as irrelevant
  const allImagesIrrelevant = records.length > 0 && records.every(record => record.issues?.irrelevant);

  // Prefetch images for current, next, and previous user in order
  React.useEffect(() => {
    const prefetchImages = (userRecords: CheckInRecord[]) => {
      userRecords.forEach(record => {
        const src = getImageSource(record.file_name);
        if (!imageCache.has(src)) {
          const img = new window.Image();
          img.src = src;
          imageCache.set(src, img);
        }
        // Prefetch S3 fallback as well if not a URL
        if (!isUrl(record.file_name)) {
          const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${record.user_id}/${record.file_name}`;
          if (!imageCache.has(s3Url)) {
            const s3Img = new window.Image();
            s3Img.src = s3Url;
            imageCache.set(s3Url, s3Img);
          }
        }
      });
    };
    // Order: current, next, previous
    prefetchImages(records);
    prefetchImages(nextUserRecords);
    prefetchImages(previousUserRecords);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, nextUserRecords, previousUserRecords]);

    // Initialize loading states for new records
  useEffect(() => {
    const newLoadingStates: { [key: string]: boolean } = {};
    records.forEach(record => {
      if (!(record.file_name in loadingImages)) {
        newLoadingStates[record.file_name] = true; // Start with loading state
      }
    });

    if (Object.keys(newLoadingStates).length > 0) {
      setLoadingImages(prev => ({ ...prev, ...newLoadingStates }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records]);

  return (
    <Box>
      {/* Floating navigation header */}
      <AppBar position="sticky" sx={{ top: 0, zIndex: 1100 }}>
        <Toolbar>
          <Button
            startIcon={<NavigateBeforeIcon />}
            onClick={onPreviousUser}
            variant="contained"
            disabled={!navigationState.hasPrevious}
            sx={{
              color: 'primary.main',
              backgroundColor: 'white',
              '&:hover': {
                backgroundColor: 'grey.100',
              },
              '&:disabled': {
                backgroundColor: 'grey.300',
                color: 'grey.500',
              }
            }}
          >
            Previous User
          </Button>

          <Button
            startIcon={<BlockIcon />}
            onClick={handleMarkAllIrrelevant}
            variant="contained"
            sx={{
              color: allImagesIrrelevant ? 'white' : 'error.main',
              backgroundColor: allImagesIrrelevant ? 'error.main' : 'white',
              ml: 2,
              '&:hover': {
                backgroundColor: allImagesIrrelevant ? 'error.dark' : 'error.50',
              }
            }}
          >
            {allImagesIrrelevant ? 'Unflag All Irrelevant' : 'Mark All Irrelevant'}
          </Button>

          <Typography variant="h6" component="div" sx={{ flexGrow: 1, textAlign: 'center' }}>
            User ID: {currentUserId} ({navigationState.currentIndex} of {navigationState.totalUsers})
          </Typography>

          <Button
            startIcon={<HomeIcon />}
            onClick={onGoHome}
            variant="contained"
            sx={{
              color: 'primary.main',
              backgroundColor: 'white',
              mr: 2,
              '&:hover': {
                backgroundColor: 'grey.100',
              }
            }}
          >
            Home
          </Button>

          <Button
            endIcon={<NavigateNextIcon />}
            onClick={onNextUser}
            variant="contained"
            disabled={!navigationState.hasNext}
            sx={{
              color: 'primary.main',
              backgroundColor: 'white',
              '&:hover': {
                backgroundColor: 'grey.100',
              },
              '&:disabled': {
                backgroundColor: 'grey.300',
                color: 'grey.500',
              }
            }}
          >
            Next User
          </Button>
        </Toolbar>
      </AppBar>

      {/* Content with top margin to account for floating header */}
      <Box sx={{ mt: 2 }}>
        {/* Grid of images */}
        <Grid container spacing={2}>
          {records.map((record) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={record.id}>
              <Paper
                sx={{
                  p: 1,
                  backgroundColor: '#f5f5f5',
                  position: 'relative',
                  height: '100%',
                  '&:hover .zoom-icon': {
                    opacity: 1,
                  },
                }}
              >
                {/* Image container with loading and error states */}
                <Box
                  sx={{
                    position: 'relative',
                    minHeight: '200px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  {/* Loading spinner */}
                  {loadingImages[record.file_name] && (
                    <Box sx={{ position: 'absolute', display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
                      <CircularProgress />
                    </Box>
                  )}
                                    {/* Error state */}
                  {failedImages[record.file_name] ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <BrokenImageIcon sx={{ fontSize: 60, color: 'text.secondary' }} />
                      <Typography color="text.secondary">Image not found</Typography>
                    </Box>
                  ) : (
                    <React.Fragment>
                      {/* Image with fallback handling */}
                      <img
                        src={getImageSource(record.file_name)}
                        alt={`Check-in for user ${record.user_id}`}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: 'auto',
                          display: 'block',
                          cursor: 'pointer',
                        }}

                        onLoadStart={() => setLoadingImages(prev => ({ ...prev, [record.file_name]: true }))}
                        onLoad={() => handleImageLoad(record.file_name)}
                        onError={async () => {
                          setLoadingImages(prev => ({ ...prev, [record.file_name]: true }));
                          try {
                            // If it's already a URL, don't try S3 fallback
                            if (isUrl(record.file_name)) {
                              handleImageError(record.file_name);
                              return;
                            }

                            // Try S3 fallback for local files
                            const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${record.user_id}/${record.file_name}`;
                            const img = new Image();
                            img.onload = () => {
                              const imgElement = document.getElementById(`img-${record.file_name}`) as HTMLImageElement;
                              if (imgElement) {
                                imgElement.src = s3Url;
                                setImageUrls(prev => ({ ...prev, [record.file_name]: s3Url }));
                                handleImageLoad(record.file_name);
                              }
                            };
                            img.onerror = () => handleImageError(record.file_name);
                            img.src = s3Url;
                          } catch (error) {
                            handleImageError(record.file_name);
                          }
                        }}
                        onClick={() => handleImageClick(getImageSource(record.file_name), record)}
                        id={`img-${record.file_name}`}
                      />
                      {/* Zoom button */}
                      {!loadingImages[record.file_name] && (
                        <IconButton
                          className="zoom-icon"
                          sx={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            backgroundColor: 'rgba(255, 255, 255, 0.8)',
                            opacity: 0,
                            transition: 'opacity 0.2s',
                            '&:hover': {
                              backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            },
                          }}
                          onClick={() => handleImageClick(getImageSource(record.file_name), record)}
                        >
                          <ZoomInIcon />
                        </IconButton>
                      )}
                    </React.Fragment>
                  )}
                </Box>
                {/* Date display */}
                <Box sx={{ mt: 1, mb: 2 }}>
                  <Typography variant="subtitle1" align="center" gutterBottom>
                    {formatDate(record.check_in_date)}
                  </Typography>
                </Box>
                {/* Issue flagging buttons */}
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <ButtonGroup variant="contained" size="medium">
                    <Button
                      color={record.issues?.irrelevant ? 'error' : 'primary'}
                      onClick={() => onUpdateIssues(record.id, {
                        ...record.issues,
                        irrelevant: !record.issues?.irrelevant
                      })}
                      startIcon={<ThumbDownIcon />}
                      sx={{
                        py: 1.5,
                        px: 2,
                        minHeight: '48px',
                        fontSize: '0.875rem',
                        fontWeight: 500
                      }}
                    >
                      Irrelevant
                    </Button>
                    <Button
                      color={record.issues?.person_mismatch ? 'error' : 'primary'}
                      onClick={() => onUpdateIssues(record.id, {
                        ...record.issues,
                        person_mismatch: !record.issues?.person_mismatch
                      })}
                      startIcon={<PersonOffIcon />}
                      sx={{
                        py: 1.5,
                        px: 2,
                        minHeight: '48px',
                        fontSize: '0.875rem',
                        fontWeight: 500
                      }}
                    >
                      Person Mismatch
                    </Button>
                    <Button
                      color={record.issues?.screen ? 'error' : 'primary'}
                      onClick={() => onUpdateIssues(record.id, {
                        ...record.issues,
                        screen: !record.issues?.screen
                      })}
                      startIcon={<ScreenshotMonitorIcon />}
                      sx={{
                        py: 1.5,
                        px: 2,
                        minHeight: '48px',
                        fontSize: '0.875rem',
                        fontWeight: 500
                      }}
                    >
                      Screen
                    </Button>
                  </ButtonGroup>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Image preview modal */}
      <Modal
        open={!!selectedImage}
        onClose={handleCloseModal}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            maxWidth: '90vw',
            maxHeight: '90vh',
          }}
        >
                    <img
            src={selectedImage || ''}
            alt="Preview"
            style={{
              maxWidth: '100%',
              maxHeight: '90vh',
              objectFit: 'contain',
            }}
            onError={(e) => {
              if (selectedRecord && !isUrl(selectedRecord.file_name) && selectedImage?.startsWith('/images/')) {
                const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${selectedRecord.user_id}/${selectedRecord.file_name}`;
                setSelectedImage(s3Url);
                setImageUrls(prev => ({ ...prev, [selectedRecord.file_name]: s3Url }));
              }
            }}
          />
          <IconButton
            sx={{
              position: 'absolute',
              top: -40,
              right: -40,
              color: 'white',
            }}
            onClick={handleCloseModal}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Modal>
    </Box>
  );
};

export default ImageReview;
