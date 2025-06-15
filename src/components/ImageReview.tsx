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
 * />
 * ```
 */

import React, { useState } from 'react';
import Masonry from 'react-masonry-css';
import { Box, Button, Typography, Paper, ButtonGroup, Modal, IconButton, CircularProgress } from '@mui/material';
import { CheckInRecord } from '../types';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import ScreenshotMonitorIcon from '@mui/icons-material/ScreenshotMonitor';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import BrokenImageIcon from '@mui/icons-material/BrokenImage';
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
}) => {
  // Local state management
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<CheckInRecord | null>(null);
  const [loadingImages, setLoadingImages] = useState<{ [key: string]: boolean }>({});
  const [failedImages, setFailedImages] = useState<{ [key: string]: boolean }>({});
  const [imageUrls, setImageUrls] = useState<{ [key: string]: string }>({});

  /**
   * Responsive breakpoints configuration for the masonry grid
   * Defines number of columns at different viewport widths
   */
  const breakpointColumns = {
    default: 4,
    1400: 3,
    1100: 2,
    700: 1
  };

  /**
   * Handles clicking on an image to show preview modal
   * @param {string} imagePath - Path to the image to preview
   * @param {CheckInRecord} record - The record associated with the image
   */
  const handleImageClick = (imagePath: string, record: CheckInRecord) => {
    setSelectedRecord(record);
    if (failedImages[imagePath]) {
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
   * Attempts to load an image from local path, falls back to S3 if local fails
   * @param {CheckInRecord} record - Check-in record containing image information
   * @returns {Promise<string>} Promise resolving to the successful image URL
   */
  const getImageUrl = (record: CheckInRecord) => {
    const localPath = `/images/${record.file_name}`;

    return new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(localPath);
      img.onerror = () => {
        const s3Path = `https://ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com/Production/ecrm/Images/Selfie/user-${record.user_id}/${record.file_name}`;
        resolve(s3Path);
      };
      img.src = localPath;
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

  return (
    <Box>
      {/* User navigation header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<NavigateBeforeIcon />}
          onClick={onPreviousUser}
          variant="contained"
        >
          Previous User
        </Button>
        <Typography variant="h4" component="h1">
          User ID: {currentUserId}
        </Typography>
        <Button
          endIcon={<NavigateNextIcon />}
          onClick={onNextUser}
          variant="contained"
        >
          Next User
        </Button>
      </Box>

      {/* Masonry grid of images */}
      <Masonry
        breakpointCols={breakpointColumns}
        className="masonry-grid"
        columnClassName="masonry-grid_column"
      >
        {records.map((record) => (
          <Paper
            key={record.file_name}
            sx={{
              m: 1,
              p: 1,
              backgroundColor: '#f5f5f5',
              position: 'relative',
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
                    src={`/images/${record.file_name}`}
                    alt={`Check-in for user ${record.user_id}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: 'auto',
                      display: 'block',
                      cursor: 'pointer',
                    }}
                    onLoad={() => handleImageLoad(record.file_name)}
                    onError={async () => {
                      setLoadingImages(prev => ({ ...prev, [record.file_name]: true }));
                      try {
                        const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${record.user_id}/${record.file_name}`;
                        const img = new Image();
                        img.onload = () => {
                          const imgElement = document.getElementById(`img-${record.file_name}`) as HTMLImageElement;
                          if (imgElement) {
                            imgElement.src = s3Url;
                            // Cache the S3 URL for future use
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
                    onClick={() => handleImageClick(`/images/${record.file_name}`, record)}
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
                      onClick={() => handleImageClick(`/images/${record.file_name}`, record)}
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
              <ButtonGroup variant="contained" size="small">
                <Button
                  color={record.issues?.irrelevant ? 'error' : 'primary'}
                  onClick={() => onUpdateIssues(record.file_name, {
                    ...record.issues,
                    irrelevant: !record.issues?.irrelevant
                  })}
                  startIcon={<ThumbDownIcon />}
                >
                  Irrelevant
                </Button>
                <Button
                  color={record.issues?.person_mismatch ? 'error' : 'primary'}
                  onClick={() => onUpdateIssues(record.file_name, {
                    ...record.issues,
                    person_mismatch: !record.issues?.person_mismatch
                  })}
                  startIcon={<PersonOffIcon />}
                >
                  Person Mismatch
                </Button>
                <Button
                  color={record.issues?.screen ? 'error' : 'primary'}
                  onClick={() => onUpdateIssues(record.file_name, {
                    ...record.issues,
                    screen: !record.issues?.screen
                  })}
                  startIcon={<ScreenshotMonitorIcon />}
                >
                  Screen
                </Button>
              </ButtonGroup>
            </Box>
          </Paper>
        ))}
      </Masonry>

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
              if (selectedRecord && selectedImage?.startsWith('/images/')) {
                const s3Url = `${S3_CONFIG.BASE_URL}/${S3_CONFIG.IMAGE_PATH}/user-${selectedRecord.user_id}/${selectedRecord.file_name}`;
                setSelectedImage(s3Url);
                // Cache the S3 URL for future use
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

      <style>{`
        .masonry-grid {
          display: flex;
          width: auto;
          margin-left: -16px;
        }
        .masonry-grid_column {
          padding-left: 16px;
          background-clip: padding-box;
        }
      `}</style>
    </Box>
  );
};

export default ImageReview;
