const fs = require('fs');
const path = require('path');

// Create public/images directory if it doesn't exist
const publicImagesDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(publicImagesDir)) {
  fs.mkdirSync(publicImagesDir, { recursive: true });
}

// Create symbolic link for updated_input.csv
const inputCsvSource = path.join(__dirname, '../../updated_input.csv');
const inputCsvDest = path.join(__dirname, '../public/updated_input.csv');
if (!fs.existsSync(inputCsvDest)) {
  try {
    fs.symlinkSync(inputCsvSource, inputCsvDest, 'file');
  } catch (error) {
    // If symlink fails, try to copy the file
    fs.copyFileSync(inputCsvSource, inputCsvDest);
  }
}

// Create symbolic link for images directory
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
} 