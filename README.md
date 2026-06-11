# Smart Input Assistant Pro – AI-Powered Firefox Extension

### AI-Powered Firefox Extension for Intelligent Text Input & Dynamic Web Customization

Smart Input Assistant Pro is a Firefox browser extension that enhances productivity through AI-assisted writing, floating input tools, and real-time web page manipulation.

The extension offers two powerful modes:

* **Habit Mode** – A persistent floating input assistant for seamless text creation and enhancement.
* **Advanced Mode** – AI-powered webpage customization and automation through natural language commands.

---

## Project Overview

Modern web workflows often require switching between writing, editing, and interacting with different web applications. Smart Input Assistant Pro streamlines this process by providing an always-accessible input interface combined with AI-powered assistance.

Users can improve text, automate webpage modifications, and dynamically customize website elements without leaving their current workflow.

---

## Key Features

### Habit Mode

Designed for daily writing and productivity tasks.

* Floating text input box
* AI-powered text enhancement
* Draggable and resizable interface
* Copy and clear functionality
* Minimize and close controls
* Quick keyboard shortcuts
* Persistent accessibility across websites

### Advanced Mode

Designed for webpage customization and automation.

* Natural language webpage commands
* Dynamic CSS injection
* JavaScript-powered webpage manipulation
* Real-time execution feedback
* Visual effect management
* One-click removal of applied effects

#### Example Commands

```text
highlight all forms
make buttons glow
change background color
add confetti animation
```

---

## Technologies Used

* JavaScript
* HTML5
* CSS3
* Firefox WebExtensions API
* Google Gemini API
* Browser Storage API

---

## Repository Structure

```text
Smart-Input-Assistant-Pro/
│
├── manifest.json
│   └── Firefox extension configuration
│
├── background.js
│   └── API communication and background processing
│
├── content.js
│   └── Floating UI and webpage interaction logic
│
├── popup.html
│   └── Extension popup interface
│
├── popup.js
│   └── Popup event handling and controls
│
└── README.md
```

---

## Installation

### Load Extension in Firefox

1. Clone the repository

```bash
git clone https://github.com/your-username/Smart-Input-Assistant-Pro.git
```

2. Open Firefox

3. Navigate to:

```text
about:debugging
```

4. Select:

```text
This Firefox → Load Temporary Add-on
```

5. Choose:

```text
manifest.json
```

The extension will now be loaded into Firefox.

---

## Configuration

### Keyboard Shortcuts

| Shortcut         | Action                     |
| ---------------- | -------------------------- |
| Ctrl + Shift + I | Enable / Disable Extension |

---

## Usage

### Habit Mode

1. Open the extension popup.
2. Select **Habit Mode**.
3. Enter text in the floating input box.
4. Press **Ctrl + Enter** to enhance text using AI.
5. Copy or clear content instantly.

### Advanced Mode

1. Switch to **Advanced Mode**.
2. Focus on any webpage input field.
3. Open the AI Web Manipulator panel.
4. Enter a natural language command.
5. Execute the command and observe the webpage update in real time.

---

## Permissions

| Permission | Purpose                 |
| ---------- | ----------------------- |
| activeTab  | Access current webpage  |
| storage    | Save extension settings |
| Gemini API | AI text enhancement     |
| all_urls   | Operate across websites |

---

## Browser Compatibility

| Browser     | Supported |
| ----------- | --------- |
| Firefox 57+ | Yes       |

---

## Future Improvements

* Chrome Extension Support
* Edge Browser Support
* Custom Command Library
* Voice-Based Commands
* Multi-Language AI Assistance
* Cloud Synchronization

---

## Author

Aryan Soni 🎓 B.Tech Student, IIT Roorkee

GitHub: https://github.com/Aryan-soni6387
