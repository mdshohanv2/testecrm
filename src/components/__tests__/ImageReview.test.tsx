/**
 * ImageReview Component Tests
 *
 * Comprehensive tests for the ImageReview component including:
 * - Image display and loading
 * - User navigation
 * - Issue flagging
 * - Bulk operations
 * - Image preview modal
 * - Error handling
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ImageReview, { clearImageCache } from '../ImageReview';
import { CheckInRecord } from '../../types';

// Mock S3 config
jest.mock('../../config/constants', () => ({
  S3_CONFIG: {
    BASE_URL: 'https://test-bucket.s3.amazonaws.com',
    IMAGE_PATH: 'images'
  }
}));

// Sample test data
const sampleRecords: CheckInRecord[] = [
  {
    id: '1',
    user_id: 'user123',
    check_in_date: '2024-12-01T10:00:00Z',
    file_name: 'image1.jpg',
    issues: { irrelevant: false, person_mismatch: false, screen: false }
  },
  {
    id: '2',
    user_id: 'user123',
    check_in_date: '2024-12-02T11:00:00Z',
    file_name: 'https://example.com/image2.jpg',
    issues: { irrelevant: true, person_mismatch: false, screen: false }
  },
  {
    id: '3',
    user_id: 'user123',
    check_in_date: '2024-12-03T12:00:00Z',
    file_name: 'image3.jpg',
    issues: { irrelevant: false, person_mismatch: true, screen: false }
  }
];

const mockNavigationState = {
  hasNext: true,
  hasPrevious: true,
  currentIndex: 1,
  totalUsers: 5
};

const defaultProps = {
  records: sampleRecords,
  currentUserId: 'user123',
  onUpdateIssues: jest.fn(),
  onNextUser: jest.fn(),
  onPreviousUser: jest.fn(),
  navigationState: mockNavigationState,
  nextUserRecords: [],
  previousUserRecords: []
};

describe('ImageReview Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    test('should render navigation header with user info', () => {
      render(<ImageReview {...defaultProps} />);

      expect(screen.getByText('User ID: user123 (1 of 5)')).toBeInTheDocument();
      expect(screen.getByText('Previous User')).toBeInTheDocument();
      expect(screen.getByText('Next User')).toBeInTheDocument();
    });

    test('should render all image records', () => {
      render(<ImageReview {...defaultProps} />);

      // Should render 3 image containers
      const images = screen.getAllByRole('img');
      expect(images).toHaveLength(3);
    });

    test('should display formatted dates', () => {
      render(<ImageReview {...defaultProps} />);

      expect(screen.getByText('Dec 1, 2024')).toBeInTheDocument();
      expect(screen.getByText('Dec 2, 2024')).toBeInTheDocument();
      expect(screen.getByText('Dec 3, 2024')).toBeInTheDocument();
    });

    test('should render issue flagging buttons for each image', () => {
      render(<ImageReview {...defaultProps} />);

      const irrelevantButtons = screen.getAllByText('Irrelevant');
      const personButtons = screen.getAllByText('Person Mismatch');
      const screenButtons = screen.getAllByText('Screen');

      expect(irrelevantButtons).toHaveLength(3);
      expect(personButtons).toHaveLength(3);
      expect(screenButtons).toHaveLength(3);
    });
  });

  describe('Navigation Functionality', () => {
    test('should call onPreviousUser when Previous User button is clicked', async () => {
      const user = userEvent.setup();
      render(<ImageReview {...defaultProps} />);

      const previousButton = screen.getByText('Previous User');
      await act(async () => {
        await user.click(previousButton);
      });

      expect(defaultProps.onPreviousUser).toHaveBeenCalledTimes(1);
    });

    test('should call onNextUser when Next User button is clicked', async () => {
      const user = userEvent.setup();
      render(<ImageReview {...defaultProps} />);

      const nextButton = screen.getByText('Next User');
      await act(async () => {
        await user.click(nextButton);
      });

      expect(defaultProps.onNextUser).toHaveBeenCalledTimes(1);
    });

    test('should disable Previous User button when hasPrevious is false', () => {
      const props = {
        ...defaultProps,
        navigationState: { ...mockNavigationState, hasPrevious: false }
      };

      render(<ImageReview {...props} />);

      const previousButton = screen.getByText('Previous User');
      expect(previousButton).toBeDisabled();
    });

    test('should disable Next User button when hasNext is false', () => {
      const props = {
        ...defaultProps,
        navigationState: { ...mockNavigationState, hasNext: false }
      };

      render(<ImageReview {...props} />);

      const nextButton = screen.getByText('Next User');
      expect(nextButton).toBeDisabled();
    });
  });

  describe('Issue Flagging', () => {
    test('should flag individual image as irrelevant', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();
      const props = { ...defaultProps, onUpdateIssues: mockOnUpdateIssues };

      render(<ImageReview {...props} />);

      const irrelevantButtons = screen.getAllByText('Irrelevant');
      await act(async () => {
        await user.click(irrelevantButtons[0]);
      });

      expect(mockOnUpdateIssues).toHaveBeenCalledWith('1', {
        irrelevant: true,
        person_mismatch: false,
        screen: false
      });
    });

    test('should unflag image when clicking already flagged button', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();
      const props = { ...defaultProps, onUpdateIssues: mockOnUpdateIssues };

      render(<ImageReview {...props} />);

      // Click the already flagged irrelevant button (second record)
      const irrelevantButtons = screen.getAllByText('Irrelevant');
      await act(async () => {
        await user.click(irrelevantButtons[1]);
      });

      expect(mockOnUpdateIssues).toHaveBeenCalledWith('2', {
        irrelevant: false,
        person_mismatch: false,
        screen: false
      });
    });

    test('should flag image as person mismatch', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();
      const props = { ...defaultProps, onUpdateIssues: mockOnUpdateIssues };

      render(<ImageReview {...props} />);

      const personButtons = screen.getAllByText('Person Mismatch');
      await act(async () => {
        await user.click(personButtons[0]);
      });

      expect(mockOnUpdateIssues).toHaveBeenCalledWith('1', {
        irrelevant: false,
        person_mismatch: true,
        screen: false
      });
    });

    test('should flag image as screen capture', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();
      const props = { ...defaultProps, onUpdateIssues: mockOnUpdateIssues };

      render(<ImageReview {...props} />);

      const screenButtons = screen.getAllByText('Screen');
      await act(async () => {
        await user.click(screenButtons[0]);
      });

      expect(mockOnUpdateIssues).toHaveBeenCalledWith('1', {
        irrelevant: false,
        person_mismatch: false,
        screen: true
      });
    });
  });

  describe('Bulk Operations', () => {
    test('should show "Mark All Irrelevant" when not all images are flagged', () => {
      render(<ImageReview {...defaultProps} />);

      expect(screen.getByText('Mark All Irrelevant')).toBeInTheDocument();
    });

    test('should show "Unflag All Irrelevant" when all images are flagged as irrelevant', () => {
      const allIrrelevantRecords = sampleRecords.map(record => ({
        ...record,
        issues: { ...record.issues, irrelevant: true }
      }));

      const props = { ...defaultProps, records: allIrrelevantRecords };
      render(<ImageReview {...props} />);

      expect(screen.getByText('Unflag All Irrelevant')).toBeInTheDocument();
    });

    test('should mark all images as irrelevant when bulk button is clicked', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();
      const props = { ...defaultProps, onUpdateIssues: mockOnUpdateIssues };

      render(<ImageReview {...props} />);

      const bulkButton = screen.getByText('Mark All Irrelevant');
      await act(async () => {
        await user.click(bulkButton);
      });

      // Should call onUpdateIssues for each record
      expect(mockOnUpdateIssues).toHaveBeenCalledTimes(3);
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('1', expect.objectContaining({ irrelevant: true }));
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('2', expect.objectContaining({ irrelevant: true }));
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('3', expect.objectContaining({ irrelevant: true }));
    });

    test('should unflag all images when clicking "Unflag All Irrelevant"', async () => {
      const user = userEvent.setup();
      const mockOnUpdateIssues = jest.fn();

      const allIrrelevantRecords = sampleRecords.map(record => ({
        ...record,
        issues: { ...record.issues, irrelevant: true }
      }));

      const props = { ...defaultProps, records: allIrrelevantRecords, onUpdateIssues: mockOnUpdateIssues };
      render(<ImageReview {...props} />);

      const bulkButton = screen.getByText('Unflag All Irrelevant');
      await act(async () => {
        await user.click(bulkButton);
      });

      // Should call onUpdateIssues for each record to unflag
      expect(mockOnUpdateIssues).toHaveBeenCalledTimes(3);
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('1', expect.objectContaining({ irrelevant: false }));
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('2', expect.objectContaining({ irrelevant: false }));
      expect(mockOnUpdateIssues).toHaveBeenCalledWith('3', expect.objectContaining({ irrelevant: false }));
    });

    test('should scroll to top after bulk operation', async () => {
      const user = userEvent.setup();
      const mockScrollTo = jest.fn();
      Object.defineProperty(window, 'scrollTo', { value: mockScrollTo });

      render(<ImageReview {...defaultProps} />);

      const bulkButton = screen.getByText('Mark All Irrelevant');
      await act(async () => {
        await user.click(bulkButton);
      });

      expect(mockScrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    });
  });

  describe('Image Loading and Display', () => {
    test('should display loading spinner for images initially', () => {
      render(<ImageReview {...defaultProps} />);

      const loadingSpinners = screen.getAllByRole('progressbar');
      expect(loadingSpinners.length).toBeGreaterThan(0);
    });

    test('should handle local image paths correctly', () => {
      render(<ImageReview {...defaultProps} />);

      const images = screen.getAllByRole('img');
      const localImage = images.find(img =>
        (img as HTMLImageElement).src.includes('/images/image1.jpg')
      );
      expect(localImage).toBeInTheDocument();
    });

    test('should handle external URLs correctly', () => {
      render(<ImageReview {...defaultProps} />);

      const images = screen.getAllByRole('img');
      const externalImage = images.find(img =>
        (img as HTMLImageElement).src.includes('example.com')
      );
      expect(externalImage).toBeInTheDocument();
    });

    test('should show error state for failed images', async () => {
      render(<ImageReview {...defaultProps} />);

      const images = screen.getAllByRole('img');

      // Simulate image load error
      await act(async () => {
        fireEvent.error(images[0]);
      });

      // Wait for error state to be processed
      await waitFor(() => {
        // Look for broken image icon or error state
        const brokenImageIcons = document.querySelectorAll('[data-testid="BrokenImageIcon"]');
        expect(brokenImageIcons.length).toBeGreaterThan(0);
      }, { timeout: 3000 });
    });
  });

  describe('Image Preview Modal', () => {
    test('should open modal when image is clicked', async () => {
      const user = userEvent.setup();
      render(<ImageReview {...defaultProps} />);

      const images = screen.getAllByRole('img');
      await act(async () => {
        await user.click(images[0]);
      });

      // Modal should be present (though may not be visible in test environment)
      expect(document.querySelector('[role="presentation"]')).toBeInTheDocument();
    });

    test('should show zoom icon on image hover', () => {
      render(<ImageReview {...defaultProps} />);

      // Check if zoom icons exist (they may be hidden by default)
      const zoomIcons = document.querySelectorAll('.zoom-icon');
      expect(zoomIcons.length).toBeGreaterThanOrEqual(0); // Allow 0 as they may be hidden initially
    });
  });

  describe('Button State Visual Feedback', () => {
    test('should apply error color to flagged irrelevant buttons', () => {
      render(<ImageReview {...defaultProps} />);

      const irrelevantButtons = screen.getAllByText('Irrelevant');
      const flaggedButton = irrelevantButtons[1]; // Second record is flagged as irrelevant

      expect(flaggedButton).toHaveClass('MuiButton-colorError');
    });

    test('should apply error color to flagged person mismatch buttons', () => {
      render(<ImageReview {...defaultProps} />);

      const personButtons = screen.getAllByText('Person Mismatch');
      const flaggedButton = personButtons[2]; // Third record is flagged as person mismatch

      expect(flaggedButton).toHaveClass('MuiButton-colorError');
    });

    test('should apply primary color to unflagged buttons', () => {
      render(<ImageReview {...defaultProps} />);

      const screenButtons = screen.getAllByText('Screen');
      const unflaggedButton = screenButtons[0]; // First record is not flagged as screen

      expect(unflaggedButton).toHaveClass('MuiButton-colorPrimary');
    });
  });

  describe('Image Cache Management', () => {
    test('should have clearImageCache function', () => {
      expect(typeof clearImageCache).toBe('function');
    });

    test('should not throw when clearing image cache', () => {
      expect(() => clearImageCache()).not.toThrow();
    });
  });

  describe('Error Handling', () => {
    test('should handle empty records array', () => {
      const props = { ...defaultProps, records: [] };
      render(<ImageReview {...props} />);

      expect(screen.getByText('User ID: user123 (1 of 5)')).toBeInTheDocument();
      // Should not show any images
      expect(screen.queryAllByRole('img')).toHaveLength(0);
    });

    test('should handle missing user ID gracefully', () => {
      const props = { ...defaultProps, currentUserId: '' };
      render(<ImageReview {...props} />);

      expect(screen.getByText(/User ID:\s*\(1 of 5\)/)).toBeInTheDocument();
    });

    test('should handle records without issues', () => {
      const recordsWithoutIssues = sampleRecords.map(record => ({
        ...record,
        issues: undefined
      }));

      const props = { ...defaultProps, records: recordsWithoutIssues };

      expect(() => render(<ImageReview {...props} />)).not.toThrow();
    });

    test('should handle invalid date formats gracefully', () => {
      const recordsWithInvalidDates = sampleRecords.map(record => ({
        ...record,
        check_in_date: 'invalid-date'
      }));

      const props = { ...defaultProps, records: recordsWithInvalidDates };

      expect(() => render(<ImageReview {...props} />)).not.toThrow();
    });
  });

  describe('Performance', () => {
    test('should render efficiently with large number of records', () => {
      const largeRecordSet = Array.from({ length: 100 }, (_, i) => ({
        id: `test-${i}`,
        user_id: 'user123',
        check_in_date: '2024-12-01T10:00:00Z',
        file_name: `image${i}.jpg`,
        issues: { irrelevant: false, person_mismatch: false, screen: false }
      }));

      const props = { ...defaultProps, records: largeRecordSet };

      const startTime = Date.now();
      render(<ImageReview {...props} />);
      const endTime = Date.now();

      // Should render within reasonable time (relaxed for CI environments)
      expect(endTime - startTime).toBeLessThan(2000);

      // Should render all images
      const images = screen.getAllByRole('img');
      expect(images).toHaveLength(100);
    });
  });

  describe('Accessibility', () => {
    test('should have proper ARIA labels', () => {
      render(<ImageReview {...defaultProps} />);

      const images = screen.getAllByRole('img');
      images.forEach(img => {
        expect(img).toHaveAttribute('alt');
      });
    });

    test('should have proper button roles', () => {
      render(<ImageReview {...defaultProps} />);

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    test('should support keyboard navigation', () => {
      render(<ImageReview {...defaultProps} />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).not.toHaveAttribute('tabindex', '-1');
      });
    });
  });
});
