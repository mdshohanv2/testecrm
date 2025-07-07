# Development Setup Guide

This guide will help you set up the eCRM Check-in Audit system for development.

## Prerequisites

- Node.js (v16.x or higher)
- npm (v8.x or higher)
- Git
- A code editor (VS Code recommended)
- Access to AWS S3 bucket (for image storage)

## Initial Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd ecrm-checkin-audit
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create the following environment files:

   `.env.development`:
   ```env
   REACT_APP_S3_BUCKET=ecrm3-web-uploads
   REACT_APP_S3_REGION=ap-southeast-1
   REACT_APP_API_URL=http://localhost:3000
   ```

   `.env.production`:
   ```env
   REACT_APP_S3_BUCKET=ecrm3-web-uploads
   REACT_APP_S3_REGION=ap-southeast-1
   REACT_APP_API_URL=https://your-production-url.com
   ```

4. **Local Image Storage Setup**
   ```bash
   # Create images directory in public folder
   mkdir -p public/images
   ```

5. **Initial Data Setup**
   - Place your `updated_input.csv` file in the `public` directory
   - Format should match the specification in `CONFIGURATION.md`

## Development Workflow

1. **Start Development Server**
   ```bash
   npm start
   ```
   This will:
   - Start the development server on port 3000
   - Enable hot reloading
   - Open the application in your default browser

2. **Running Tests**
   ```bash
   # Run all tests
   npm test

   # Run tests in watch mode
   npm test -- --watch

   # Run tests with coverage
   npm test -- --coverage
   ```

3. **Code Linting**
   ```bash
   # Run ESLint
   npm run lint

   # Fix auto-fixable issues
   npm run lint:fix
   ```

4. **Type Checking**
   ```bash
   # Run TypeScript compiler
   npm run type-check

   # Watch mode
   npm run type-check:watch
   ```

## Project Structure

```
ecrm-checkin-audit/
├── src/
│   ├── components/         # React components
│   ├── utils/             # Utility functions
│   ├── config/            # Configuration files
│   ├── types/             # TypeScript type definitions
│   └── assets/            # Static assets
├── public/
│   ├── images/            # Local image storage
│   └── updated_input.csv  # Input data file
├── docs/                  # Documentation
└── tests/                 # Test files
```

## Development Guidelines

### Code Style

1. **TypeScript**
   - Use strict type checking
   - Define interfaces for all props and state
   - Use type inference where possible
   - Document complex types

2. **React Components**
   - Use functional components with hooks
   - Keep components focused and small
   - Use proper prop types
   - Document with JSDoc comments

3. **State Management**
   - Use React hooks for local state
   - Keep state close to where it's used
   - Document state updates
   - Use immutable state updates

4. **Testing**
   - Write unit tests for utilities
   - Write integration tests for components
   - Maintain good test coverage
   - Test error cases

### Git Workflow

1. **Branching Strategy**
   ```bash
   # Create feature branch
   git checkout -b feature/your-feature-name

   # Create bugfix branch
   git checkout -b fix/bug-description
   ```

2. **Commit Messages**
   ```
   type(scope): description

   [optional body]
   [optional footer]
   ```
   Types: feat, fix, docs, style, refactor, test, chore

3. **Pull Requests**
   - Use PR template
   - Include tests
   - Update documentation
   - Add screenshots for UI changes

## Debugging

1. **React Developer Tools**
   - Install Chrome/Firefox extension
   - Use Components tab for component inspection
   - Use Profiler for performance analysis

2. **Browser DevTools**
   - Use Network tab for API calls
   - Use Console for logs
   - Use Sources for breakpoints

3. **VS Code Setup**
   Install recommended extensions:
   - ESLint
   - Prettier
   - TypeScript + Webpack Problem Matchers
   - Debug for Chrome

## Common Issues and Solutions

1. **Image Loading Issues**
   - Check local images directory
   - Verify S3 bucket access
   - Check file permissions

2. **CSV Processing Issues**
   - Verify CSV format
   - Check file encoding (use UTF-8)
   - Validate date formats

3. **Type Errors**
   - Run type-check command
   - Check interface definitions
   - Verify import paths

## Performance Optimization

1. **Image Optimization**
   - Use appropriate image formats
   - Implement lazy loading
   - Consider using WebP format

2. **Code Splitting**
   - Use React.lazy for component loading
   - Split vendor bundles
   - Use dynamic imports

3. **State Updates**
   - Use debounce for frequent updates
   - Implement pagination
   - Use virtual scrolling for large lists

## Deployment

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Test Production Build**
   ```bash
   npm run serve
   ```

3. **Environment Configuration**
   - Update environment variables
   - Check API endpoints
   - Verify S3 bucket access

## Support and Resources

- Project Documentation: `/docs`
- Issue Tracker: GitHub Issues
- Team Communication: Slack/Teams
- API Documentation: Swagger/OpenAPI

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

Follow the [CONTRIBUTING.md](./CONTRIBUTING.md) guidelines.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details. 