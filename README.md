# Nexus Journal - The Holistic Trader's OS

A completely new, advanced, self-hosted web application that serves as a combined Trading Journal and Personal Life Tracker.

## Features

- **Advanced Trading Journal**: Structured trade entry, detailed tagging, P&L metrics.
- **Personal Journal & Goal Tracker**: SMART goals, habit tracking, personal finance.
- **The Archive**: Knowledge vault for books and learnings.
- **Analytics**: Automated visuals, behavioral correlation, equity curves.
- **Data Privacy**: All data is stored locally in your browser using IndexedDB. No data leaves your machine.

## How to Run

Since this application uses modern JavaScript Modules (ESM), it requires a local web server to run correctly (browsers block module imports from `file://` paths for security).

### Option 1: VS Code Live Server (Recommended)
1. Open this folder in VS Code.
2. Install the "Live Server" extension.
3. Right-click `index.html` and select "Open with Live Server".

### Option 2: Python Simple Server
If you have Python installed, run this command in the project directory:
```bash
python -m http.server
```
Then open `http://localhost:8000` in your browser.

### Option 3: Node.js http-server
If you have Node.js installed:
```bash
npx http-server .
```

## Tech Stack
- **Core**: HTML5, Vanilla JavaScript (ES Modules)
- **Styling**: Tailwind CSS (via CDN)
- **Charts**: Chart.js
- **Icons**: FontAwesome
- **Markdown**: Marked.js
- **Storage**: IndexedDB
