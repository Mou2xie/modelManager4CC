# Model Manager for Claude Code

## Project Overview

ModelManager4CC is a web application designed to help Claude Code users manage third-party model environment variables effortlessly. Through a clean, intuitive graphical interface, users can easily configure Claude Code to use alternative AI models from providers like OpenAI, Google, and Z-AI, without manually editing configuration files.

## Problem Statement

Claude Code natively supports switching between Anthropic's own models (SONNET, OPUS, HAIKU). However, many developers want to use third-party models for various reasons—cost optimization, specialized capabilities, or specific use cases. Configuring these third-party models in Claude Code requires:

1. Manually editing the `~/.zshrc` file
2. Setting environment variables like `ANTHROPIC_DEFAULT_SONNET_MODEL`, `ANTHROPIC_DEFAULT_OPUS_MODEL`, and `ANTHROPIC_DEFAULT_HAIKU_MODEL`
3. Remembering exact model names and provider prefixes
4. Risking configuration errors that could break the Claude Code setup

ModelManager4CC solves these problems by providing:

- **Simplified Configuration** - Add, delete, and select models through a web interface without remembering command-line operations
- **Error Prevention** - Automatic validation of model names, preventing typos and configuration conflicts
- **Safe Modifications** - Automatic `.zshrc` backup before making changes, preventing configuration loss
- **Visual Selection** - Intuitive assignment of models to different environment variables (SONNET/OPUS/HAIKU)

## Tech Stack

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla JavaScript + HTML5 + CSS3
- **Configuration Storage**: JSON file (`config.json`)
- **Environment Variables**: Modifies user's `~/.zshrc` file

## Core Features

### 1. Model List Management
- Add new AI models (e.g., `openai/gpt-5.2-codex`, `google/gemini-3-pro-preview`, `z-ai/glm-4.7`)
- Delete unwanted models
- Automatic deduplication to prevent duplicate entries
- Prevent deletion of models currently in use

### 2. Environment Variable Configuration
- Select models for `ANTHROPIC_DEFAULT_SONNET_MODEL`
- Select models for `ANTHROPIC_DEFAULT_OPUS_MODEL`
- Select models for `ANTHROPIC_DEFAULT_HAIKU_MODEL`
- Support for using system default configuration (empty value option)

### 3. Safety Mechanisms
- Automatic timestamp-based `.zshrc` backup before modifications
- Atomic write operations (write to temp file, then rename)
- Comprehensive error handling and user feedback

### 4. User Experience
- Clear status messages and error notifications
- One-click command copy to clipboard
- Responsive design for desktop browsers
- Chinese language interface

## How to Run

### Prerequisites
- Node.js (v14 or higher)
- npm package manager

### Installation Steps

1. Navigate to the project directory
```bash
cd modelManager4CC
```

2. Install dependencies
```bash
npm install
```

3. Start the server
```bash
npm start
```

4. Open in browser
```
http://localhost:3000
```

### Usage Instructions

1. **Add Models**: Enter a model name in the "Model List Management" section and click "Add Model"
2. **Configure Environment Variables**: Select models for SONNET/OPUS/HAIKU in the "Environment Variable Configuration" section
3. **Save Configuration**: Click the "Save and Apply Configuration" button
4. **Apply Changes**: Copy the `source ~/.zshrc` command and execute it in your terminal, or reopen your terminal window

## Highlights & Reflections

### Technical Highlights

1. **Minimalist Architecture** - Simple architecture with frontend and backend in the same application, suitable for small utility projects without complex build processes

2. **Atomic File Operations** - `ZshrcManager` implements atomic writes using temp file + rename approach to avoid configuration file corruption

3. **Backup Mechanism** - Creates timestamped backup files before each modification for easy rollback and auditing

4. **Defensive Programming** - Strict input validation including empty value checks, duplicate detection, and in-use model checks

### Design Considerations

1. **Separation of Concerns**
   - `ConfigManager` handles configuration file I/O and business logic
   - `ZshrcManager` specializes in `.zshrc` file operations
   - Frontend communicates with backend through RESTful APIs

2. **User Experience Optimization**
   - Auto-dismissing error messages (disappear after 3 seconds)
   - Disable submit button to prevent duplicate submissions
   - One-click copy command functionality

3. **Extensibility**
   - Easy to extend configuration structure (add more environment variable types)
   - Utility class design facilitates reuse and maintenance

### Areas for Improvement

1. **Security Enhancements**
   - Add user authentication to prevent unauthorized access
   - Encrypt sensitive information in configuration files

2. **Feature Extensions**
   - Support additional configuration files (`.bashrc`, `.zprofile`)
   - Add multi-language support
   - Model testing functionality (verify model availability)

3. **Deployment Optimization**
   - Package as desktop application (Electron)
   - Provide Docker deployment option
   - Add logging and monitoring

4. **User Experience**
   - Add model search and categorization features
   - Support configuration import/export
   - Add configuration history versioning

## File Structure

```
modelManager4CC/
├── server.js              # Express server entry point
├── package.json           # Project dependencies
├── config.json            # Model configuration file
├── lib/
│   ├── config-manager.js  # Configuration manager
│   └── zshrc-manager.js   # .zshrc file operations
└── public/
    ├── index.html         # Frontend page
    ├── app.js             # Frontend logic
    └── style.css          # Stylesheet
```

## License

ISC

## Author

Yong Xie
