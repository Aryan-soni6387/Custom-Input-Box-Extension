# Smart Input Assistant Pro - Firefox Extension

A powerful Firefox extension that combines **Habit Mode** and **Advanced Mode** for enhanced text input and AI-powered web manipulation.

## 🚀 Features

### Habit Mode
- **Floating Input Box**: Always accessible text input at eye level
- **AI Text Enhancement**: Improve your text with AI assistance
- **Keyboard Shortcuts**: Cmd+Shift+I to turn off the extension
- **Copy & Clear**: Quick text management tools
- **Draggable Interface**: Move the input box anywhere on screen
- **Minimize/Close**: Full control over visibility

### Advanced Mode
- **AI Web Manipulator**: Transform web pages with AI commands
- **CSS/JS Injection**: Dynamic styling and functionality
- **Debug Console**: Real-time feedback and logging
- **Command Examples**: 
  - "highlight all forms"
  - "make buttons glow"
  - "add confetti"
  - "change background color"
- **Effect Management**: Clear all applied effects easily

## 🎯 Installation

### For Firefox Users

1. **Download the Extension**
   - Clone or download this repository
   - Extract the files to a folder

2. **Load in Firefox**
   - Open Firefox and go to `about:debugging`
   - Click "This Firefox" tab
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file from this folder


## ⚙️ Configuration

### Keyboard Shortcuts
- `Ctrl+Shift+I`: Toggle the extension on/off

## 🎮 Usage

### Habit Mode
1. Click the extension icon to open the popup
2. Select "Habit Mode"
3. A floating input box will appear
4. Type your text and use Ctrl+Enter to enhance with AI
5. Use the buttons to copy, clear, or enhance text

### Advanced Mode
1. Switch to "Advanced Mode" in the popup
2. Whenever you focus on the website's input box, the box moves at the top of the screen.
3. The AI Web Manipulator panel will appear
4. Enter commands like "highlight all forms" or "make buttons glow"
6. Press Enter or click "Execute Magic"
7. Watch the web page transform!

## 🔧 Technical Details

### File Structure
```
├── manifest.json          # Extension configuration
├── background.js          # Background script (API handling)
├── content.js            # Content script (UI and functionality)
├── popup.html            # Extension popup interface
├── popup.js              # Popup script logic
└── README.md             # This file
```

### Permissions
- `activeTab`: Access to current tab
- `storage`: Save settings and state
- `https://generativelanguage.googleapis.com/*`: Gemini API access
- `<all_urls>`: Work on all websites

### Browser Compatibility
- Firefox 57+ (WebExtensions API)

## 🛠️ Development

### Local Development
1. Clone the repository
2. Make your changes
3. Load as temporary add-on in Firefox
4. Test your changes

---

**Happy coding! 🎉** 