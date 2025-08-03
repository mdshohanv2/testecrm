# Technical Context - eCRM Check-in Audit System

## Technology Stack

### Frontend Framework
- **React 18.x**: Core UI framework with hooks and functional components
- **TypeScript**: Static typing for enhanced developer experience and code reliability
- **Create React App**: Bootstrap and build tooling

### UI Framework & Styling
- **Material-UI (MUI)**: Primary component library and design system
- **CSS3**: Custom styling for specific components
- **Responsive Design**: Mobile-first approach with breakpoints

### Data Management
- **Browser LocalStorage**: Client-side persistence for audit data
- **CSV Processing**: Papa Parse library for CSV file handling
- **File Upload**: Native File API for drag-and-drop and file picker functionality
- **State Management**: React hooks (useState, useEffect) for component state

### Image Handling
- **Dual Source Strategy**: Local files and external URLs
- **AWS S3 Integration**: Fallback image storage
- **Browser Caching**: Session-based image caching

## Development Setup

### Prerequisites
```bash
Node.js >= 16.x
npm >= 8.x
Modern browser with ES6+ support
```

### Installation & Setup
```bash
# Clone repository
git clone [repository-url]
cd ecrm-checkin-audit

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

### Development Environment
- **IDE**: VS Code recommended with TypeScript extensions
- **Browser**: Chrome/Firefox with React Developer Tools
- **Testing**: React Testing Library and Jest (configured)

## Dependencies & Packages

### Core Dependencies
```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "typescript": "^4.x",
  "@mui/material": "^5.x",
  "@mui/icons-material": "^5.x",
  "@emotion/react": "^11.x",
  "@emotion/styled": "^11.x"
}
```

### Development Dependencies
```json
{
  "@types/react": "^18.x",
  "@types/react-dom": "^18.x",
  "@testing-library/react": "^13.x",
  "@testing-library/jest-dom": "^5.x",
  "eslint": "^8.x",
  "web-vitals": "^2.x"
}
```

### CSV Processing
- **Papa Parse**: CSV parsing and generation
- **File API**: Browser native file handling

## Configuration Management

### Environment Variables
```bash
# S3 Configuration (optional)
REACT_APP_S3_BUCKET=ecrm3-web-uploads
REACT_APP_S3_REGION=ap-southeast-1
REACT_APP_API_URL=https://api.example.com
```

### Constants Configuration
```typescript
// src/config/constants.ts
export const S3_CONFIG = {
  bucket: 'ecrm3-web-uploads',
  region: 'ap-southeast-1',
  baseUrl: 'https://ecrm3-web-uploads.s3.ap-southeast-1.amazonaws.com'
};

export const UI_CONFIG = {
  imageGridBreakpoints: { xs: 12, sm: 6, md: 4, lg: 3 },
  modalMaxWidth: '90vw',
  headerHeight: '64px'
};
```

### LocalStorage Schema
```typescript
// Storage keys and data structure
const STORAGE_KEYS = {
  CURRENT_USER: 'ecrm-current-user',
  RECORDS: 'ecrm-records',
  HAS_CHANGES: 'ecrm-has-changes',
  CSV_METADATA: 'ecrm-csv-metadata',
  UPLOAD_TIMESTAMP: 'ecrm-upload-timestamp'
};

// CSV Metadata Structure
interface CSVMetadata {
  fileName: string;
  fileSize: number;
  recordCount: number;
  uploadTimestamp: number;
  lastModified: number;
  contentHash: string;
}
```

## Technical Constraints

### Browser Compatibility
- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **ES6+ Features**: Async/await, arrow functions, destructuring
- **Local Storage**: 5MB quota limitation
- **File API**: Required for CSV processing

### Performance Considerations
- **Memory Management**: Image caching limited to browser session
- **Large Datasets**: Tested with 1800+ users
- **LocalStorage Quotas**: QuotaExceededError handling for large datasets
- **Image Loading**: Progressive loading and prefetching

### Security Constraints
- **No Authentication**: Current version has no user management
- **Client-Side Only**: All processing happens in browser
- **CORS**: External image URLs must allow cross-origin requests
- **XSS Prevention**: Input sanitization for user data

## Build & Deployment

### Build Process
```bash
# Development build
npm run build

# Output directory
build/
├── static/
│   ├── css/
│   ├── js/
│   └── media/
├── index.html
└── manifest.json
```

### Deployment Options
1. **Static Hosting**: Netlify, Vercel, GitHub Pages
2. **CDN Deployment**: AWS CloudFront, Cloudflare
3. **Traditional Web Server**: Nginx, Apache

### Build Optimization
- **Code Splitting**: Automatic with Create React App
- **Tree Shaking**: Unused code elimination
- **Asset Optimization**: Image and file compression
- **Bundle Analysis**: webpack-bundle-analyzer available

## Development Patterns

### Code Organization
```
src/
├── components/          # Reusable UI components
│   ├── ImageReview.tsx
│   └── ErrorBoundary.tsx
├── config/             # Configuration files
│   └── constants.ts
├── utils/              # Utility functions
│   └── functions.ts
├── types.ts           # TypeScript type definitions
├── App.tsx           # Main application component
└── index.tsx        # Application entry point
```

### TypeScript Configuration
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "esnext",
    "lib": ["dom", "es6"],
    "strict": true,
    "jsx": "react-jsx",
    "moduleResolution": "node"
  }
}
```

### Code Quality Tools
- **ESLint**: Code linting with React and TypeScript rules
- **Prettier**: Code formatting (recommended)
- **TypeScript**: Strict mode enabled
- **React DevTools**: Development debugging

## Testing Strategy

### Testing Framework
- **Jest**: Test runner and assertion library
- **React Testing Library**: Component testing utilities
- **User Event**: User interaction simulation

### Test Types
- **Unit Tests**: Component behavior testing
- **Integration Tests**: Component interaction testing
- **End-to-End**: Manual testing with real data

## Performance Monitoring

### Key Metrics
- **Image Loading Time**: First contentful paint
- **Navigation Speed**: User interaction responsiveness
- **Memory Usage**: Browser memory consumption
- **LocalStorage Usage**: Data persistence efficiency

### Optimization Strategies
- **Image Prefetching**: Anticipatory loading
- **State Optimization**: Minimal re-renders
- **Bundle Size**: Code splitting and tree shaking
- **Cache Management**: Efficient resource utilization

## Development Tools

### Recommended Extensions (VS Code)
- ES7+ React/Redux/React-Native snippets
- TypeScript Importer
- Auto Rename Tag
- Material-UI Snippets
- ESLint
- Prettier

### Browser Developer Tools
- React Developer Tools
- Redux DevTools (if added later)
- Network tab for image loading analysis
- Application tab for localStorage inspection

This technical foundation provides a solid base for development, maintenance, and future enhancements while ensuring code quality and performance.
