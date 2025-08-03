# eCRM Check-in Audit System

A React-based web application for auditing user check-in photos. This system enables auditors to efficiently review check-in photos, flag issues, and export audit results with a focus on user experience and professional workflow.

## 🎯 Project Overview

The eCRM Check-in Audit System is a production-ready React TypeScript application designed for auditing user check-in photos. It provides a comprehensive solution for quality assurance teams to process large datasets efficiently while maintaining data integrity and user experience excellence.

**Current Version**: 1.1.2
**Status**: Production Ready
**Team**: Development Team

## ✨ Key Highlights

- **Scalable Performance**: Successfully handles 1800+ users with optimized navigation
- **Zero Data Loss**: Persistent localStorage with automatic change tracking
- **Professional UI**: Material-UI design system with enhanced accessibility
- **Flexible Image Sources**: Support for local files, URLs, and S3 fallback
- **Bulk Operations**: Efficient auditing with one-click bulk toggles
- **Smart Caching**: Progressive image prefetching for smooth navigation
- **Intelligent CSV Management**: Enhanced upload workflow with smart continuation and conflict resolution
- **Session Awareness**: Always-first upload interface with previous session detection
- **Professional Conflict Resolution**: Three-option dialog for handling CSV vs progress conflicts

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.x
- npm >= 8.x
- Modern browser with ES6+ support

### Installation
```bash
# Clone and install
git clone [repository-url]
cd ecrm-checkin-audit
npm install

# Configure environment
# Create .env.development with:
REACT_APP_S3_BUCKET=ecrm3-web-uploads
REACT_APP_S3_REGION=ap-southeast-1
REACT_APP_API_URL=http://localhost:3000

# Setup local images directory (optional)
# Only needed if you have local images to reference
# Ensure public/images/ directory exists for local images

# Start development
npm start

# Upload your CSV file through the web interface
# No manual file placement required!
```

## 🏗️ Project Structure

```
ecrm-checkin-audit/
├── memory-bank/            # 📚 Project Memory Bank (READ FIRST!)
│   ├── projectbrief.md     # Core mission and requirements
│   ├── productContext.md   # Why this exists and user goals
│   ├── systemPatterns.md   # Architecture and design patterns
│   ├── techContext.md      # Technology stack and setup
│   ├── activeContext.md    # Current focus and recent changes
│   └── progress.md         # What works, what's planned
├── src/
│   ├── components/         # React components
│   │   ├── ImageReview.tsx # Main review interface
│   │   └── ErrorBoundary.tsx
│   ├── config/            # Configuration and constants
│   ├── utils/             # Utility functions
│   ├── types.ts           # TypeScript definitions
│   ├── App.tsx            # Main application
│   └── index.tsx          # Entry point
├── public/
│   ├── images/            # Local image storage (optional)
│   └── updated_input.csv  # Optional fallback CSV file
├── docs/                  # Technical documentation
│   ├── CONFIGURATION.md   # Detailed config reference
│   └── DEVELOPMENT.md     # Development workflow
└── README.md             # This file
```

## 📚 Documentation System

### For New Team Members
**Start Here**: Read the Memory Bank files in order:
1. `memory-bank/projectbrief.md` - Understand the mission
2. `memory-bank/productContext.md` - Learn why this exists
3. `memory-bank/activeContext.md` - Current state and priorities

### For Developers
- **Setup & Workflow**: `docs/DEVELOPMENT.md`
- **Configuration**: `docs/CONFIGURATION.md`
- **Architecture Details**: `memory-bank/systemPatterns.md`
- **Tech Stack**: `memory-bank/techContext.md`

### For Project Management
- **Progress Status**: `memory-bank/progress.md`
- **Current Focus**: `memory-bank/activeContext.md`
- **Future Planning**: All Memory Bank files build comprehensive picture

## 🔧 CSV Data Format

Your input CSV should include these columns:
- **ID**: Unique identifier (required for data integrity)
- **User ID**: User identifier for navigation
- **Check-In Date**: Timestamp for chronological sorting
- **Check-In Photo**: Filename or direct URL to image
- **Issue flags**: irrelevant, person_mismatch, screen (boolean)

## 🖼️ Image Storage Strategy

The application uses a smart multi-tier approach:
1. **Direct URLs**: Images specified as URLs load directly
2. **Local Storage**: Files in `public/images/` directory
3. **S3 Fallback**: Automatic fallback to configured S3 bucket
4. **Smart Caching**: Progressive prefetching for optimal performance

## 🎯 Core Features

- **Smart Navigation**: User-first sorting ensures no one is missed
- **Professional Interface**: Floating header with always-accessible controls
- **Bulk Operations**: Efficient mass-flagging capabilities
- **Data Integrity**: Unique ID-based updates and deduplication
- **Session Persistence**: Never lose audit progress
- **Export Excellence**: CSV export with all changes preserved
- **Performance Optimized**: Handles large datasets smoothly
- **Error Resilient**: Graceful fallbacks and comprehensive error handling
- **Enhanced CSV Workflow**: Always-first upload interface with intelligent file management
- **Smart Continuation**: Automatic detection of same files with progress preservation
- **Conflict Resolution**: Professional dialog for new CSV vs existing progress scenarios

## 🚀 Production Metrics

- **Tested Scale**: 1800+ users successfully processed
- **Navigation Speed**: Sub-second user transitions
- **Data Reliability**: 100% persistence across browser sessions
- **Code Quality**: Zero ESLint warnings, full TypeScript compliance
- **User Experience**: Professional Material-UI design with accessibility focus
- **CSV Workflow**: Intelligent upload management with zero data loss
- **Session Management**: Smart continuation and conflict resolution

## 🤝 Contributing

1. **Understanding the Project**: Start by reading the Memory Bank files
2. **Development Setup**: Follow `docs/DEVELOPMENT.md`
3. **Code Standards**: Maintain TypeScript strict mode and ESLint compliance
4. **Documentation**: Update Memory Bank files for significant architectural changes

## 📞 Support

For technical questions, architectural decisions, or project context, refer to the Memory Bank documentation first. For immediate development support, contact the development team.

---

**💡 Pro Tip**: The Memory Bank system maintains complete project context across development sessions. Always read the Memory Bank files when returning to the project or onboarding new team members.
