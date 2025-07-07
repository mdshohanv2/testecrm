# Contributing to eCRM Check-in Audit

First off, thank you for considering contributing to eCRM Check-in Audit! It's people like you that make this project better.

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

* Use a clear and descriptive title
* Describe the exact steps which reproduce the problem
* Provide specific examples to demonstrate the steps
* Describe the behavior you observed after following the steps
* Explain which behavior you expected to see instead and why
* Include screenshots and animated GIFs if possible

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

* Use a clear and descriptive title
* Provide a step-by-step description of the suggested enhancement
* Provide specific examples to demonstrate the steps
* Describe the current behavior and explain which behavior you expected to see instead
* Explain why this enhancement would be useful

### Pull Requests

Please follow these steps to have your contribution considered by the maintainers:

1. Follow the [styleguides](#styleguides)
2. After you submit your pull request, verify that all status checks are passing

## Styleguides

### Git Commit Messages

* Use the present tense ("Add feature" not "Added feature")
* Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
* Limit the first line to 72 characters or less
* Reference issues and pull requests liberally after the first line
* Consider starting the commit message with an applicable emoji:
    * 🎨 `:art:` when improving the format/structure of the code
    * 🐎 `:racehorse:` when improving performance
    * 🚱 `:non-potable_water:` when plugging memory leaks
    * 📝 `:memo:` when writing docs
    * 🐛 `:bug:` when fixing a bug
    * 🔥 `:fire:` when removing code or files
    * 💚 `:green_heart:` when fixing the CI build
    * ✅ `:white_check_mark:` when adding tests
    * 🔒 `:lock:` when dealing with security
    * ⬆️ `:arrow_up:` when upgrading dependencies
    * ⬇️ `:arrow_down:` when downgrading dependencies

### Branch Naming Convention

* Use lowercase letters and hyphens
* Start with the type of change:
    * `feature/` for new features
    * `fix/` for bug fixes
    * `docs/` for documentation changes
    * `refactor/` for code refactoring
    * `test/` for adding missing tests
    * `chore/` for maintenance tasks
* Follow with a brief description
* Include the issue number if applicable

Examples:
```
feature/add-image-compression-23
fix/resolve-s3-upload-error-45
docs/update-setup-guide
```

### JavaScript/TypeScript Styleguide

* Use TypeScript for all new code
* Use 2 spaces for indentation
* Use semicolons
* Use single quotes for strings
* Use template literals for string interpolation
* Use arrow functions over function expressions
* Use async/await over promises
* Use const for all variables that aren't reassigned
* Use let for variables that are reassigned
* Avoid using var
* Use meaningful variable names
* Add TypeScript types for all variables and function parameters
* Document complex functions with JSDoc comments

### React Styleguide

* Use functional components with hooks
* Use TypeScript for component props
* Keep components focused and small
* Use meaningful component names
* Document component props with JSDoc comments
* Use proper prop types
* Avoid using any
* Use CSS-in-JS with Material-UI's styling solution
* Follow component file naming convention: PascalCase.tsx

### Testing Styleguide

* Write meaningful test descriptions
* Use describe blocks to group related tests
* Use it blocks for individual test cases
* Mock external dependencies
* Test edge cases
* Write integration tests for critical paths
* Maintain good test coverage

## Development Process

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Workflow

1. Pick an issue to work on or create a new one
2. Create a new branch following the branch naming convention
3. Make your changes
4. Write or update tests
5. Update documentation
6. Run tests locally
7. Commit changes following commit message guidelines
8. Push changes to your fork
9. Create a Pull Request

### Code Review Process

* All contributions require review
* Reviews should focus on:
    * Code quality
    * Test coverage
    * Documentation
    * Performance implications
    * Security implications
* Address review comments promptly
* Request re-review after addressing comments

## Additional Notes

### Issue and Pull Request Labels

* `bug` - Something isn't working
* `enhancement` - New feature or request
* `documentation` - Improvements or additions to documentation
* `good first issue` - Good for newcomers
* `help wanted` - Extra attention is needed
* `question` - Further information is requested
* `wontfix` - This will not be worked on

## Recognition

Contributors will be recognized in the project's README.md file. 