const fs = require('fs');
const path = require('path');

// Create public/images directory if it doesn't exist
const publicImagesDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(publicImagesDir)) {
  fs.mkdirSync(publicImagesDir, { recursive: true });
}

// Note: CSV file creation is now optional since users can upload files through the UI
// The following CSV setup is only for development/automated environments
const inputCsvSource = process.env.CSV_SOURCE_PATH;
const inputCsvDest = path.join(__dirname, '../public/updated_input.csv');

// Only attempt to create CSV file if source path is provided
if (inputCsvSource && !fs.existsSync(inputCsvDest)) {
  try {
    fs.symlinkSync(inputCsvSource, inputCsvDest, 'file');
    console.log('CSV file symlink created for development');
  } catch (error) {
    try {
      // If symlink fails, try to copy the file
      fs.copyFileSync(inputCsvSource, inputCsvDest);
      console.log('CSV file copied for development');
    } catch (copyError) {
      console.log('CSV file setup skipped - users can upload through web interface');
    }
  }
} else {
  console.log('CSV file setup skipped - users can upload through web interface');
}

// Create symbolic link for images directory (still needed for local images)
const imagesSourceDir = path.join(__dirname, '../../images');
const imagesDestDir = path.join(__dirname, '../public/images');

// Remove existing directory if it exists
if (fs.existsSync(imagesDestDir)) {
  fs.rmSync(imagesDestDir, { recursive: true, force: true });
}

try {
  // Create symbolic link for the entire images directory
  fs.symlinkSync(imagesSourceDir, imagesDestDir, 'junction');
} catch (error) {
  console.error('Failed to create symbolic link for images directory:', error);
  console.log('Falling back to copying individual files...');

  // If symlink fails, create directory and copy files individually
  fs.mkdirSync(imagesDestDir, { recursive: true });

  if (fs.existsSync(imagesSourceDir)) {
    const files = fs.readdirSync(imagesSourceDir);

    files.forEach(file => {
      if (file.endsWith('.jpg')) {
        const sourcePath = path.join(imagesSourceDir, file);
        const destPath = path.join(imagesDestDir, file);
        try {
          fs.copyFileSync(sourcePath, destPath);
        } catch (error) {
          console.error(`Failed to copy file ${file}:`, error);
        }
      }
    });
  } else {
    console.log('Images source directory not found - local images will need to be provided separately');
  }
}
