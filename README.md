<p align="center">
  <img src="public/yoink-logo.png" width="128" height="128" alt="Yoink Logo" style="border-radius: 24px; box-shadow: 0 10px 30px rgba(34, 197, 94, 0.3);" />
</p>

<h1 align="center">Yoink</h1>

<p align="center">
  <strong>Click any image or video. Yoink it.</strong><br />
  A high-performance Manifest V3 Chrome Extension for frictionless 1-click media downloading, smart auto-naming, subfolder routing, and local library management.
</p>

<p align="center">
  <a href="https://github.com/goyalaakarsh/yoink/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-red.svg" alt="License" /></a>
  <a href="https://developer.chrome.com/docs/extensions/mv3/intro/"><img src="https://img.shields.io/badge/Manifest-V3-blue.svg" alt="Manifest V3" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-cyan.svg" alt="React 18" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.7-blue.svg" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg" alt="Tailwind CSS" /></a>
</p>

---

## ✨ Features

- **⚡ 1-Click Instant Save**: Hover over any image (`<img>`, background images, `<picture>`, `<svg>`, `<canvas>`, or `<video>`) and click to yoink it straight to your disk.
- **📁 Smart Subfolder Routing**: Automatically route downloads into domain-specific subfolders (e.g., `Downloads/Yoink/github.com/`) to keep your downloads folder spotless.
- **🏷️ Automated Intelligent Naming**: Generate meaningful filenames based on alt text, image metadata, domain name, or timestamps.
- **🖼️ Built-in Local Library & Full-Tab Gallery**: View, search, filter, and inspect your downloaded media history directly within the extension popup or in a full-tab dashboard.
- **🔍 Advanced Search & Filters**: Search by domain, filename, alt text, or filter by file type (`PNG`, `JPG`, `WebP`, `GIF`, `SVG`, `Video`).
- **📤 Bulk Data Export**: Export your saved media metadata to `JSON` or `CSV` with a single click.
- **⌨️ Customizable Shortcuts**: Toggle Yoink mode instantly with `Alt + Shift + Y` or launch the popup with `Alt + Y`.

---

## 🛠️ Tech Stack

- **Extension Framework**: Chrome Extension Manifest V3 (built with `@crxjs/vite-plugin`)
- **Frontend Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite 5

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)

### Installation & Development Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/goyalaakarsh/yoink.git
   cd yoink
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Extension**
   ```bash
   # Production build
   npm run build

   # Watch mode for development
   npm run dev
   ```

4. **Load into Google Chrome**
   1. Open Google Chrome and navigate to `chrome://extensions`.
   2. Enable **Developer mode** using the toggle switch in the top right corner.
   3. Click **Load unpacked**.
   4. Select the `dist` directory in your `yoink` project folder.

---

## 📂 Project Structure

```
yoink/
├── public/                     # Static assets & extension logo variants
│   ├── icons/                  # Generated extension launcher icons (16px, 48px, 128px)
│   ├── yoink-logo.png          # Primary framed app icon logo
│   └── yoink-logo-transparent-bg.png # Cutout transparent logo symbol
├── src/
│   ├── background/             # Extension background service worker & download engine
│   ├── content/                # Content scripts (DOM detection, hover overlay & indicator)
│   ├── fulltab/                # Full-page library management dashboard
│   ├── popup/                  # Extension popup UI & components
│   ├── shared/                 # Shared TypeScript interfaces & types
│   └── utils/                  # Image detection, filename parsing & storage helpers
├── docs/                       # GitHub Pages landing page site
├── manifest.json               # Extension Manifest V3 configuration
├── index.html                  # Web landing page
├── package.json
└── vite.config.ts              # Vite + CRXJS plugin configuration
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Description |
| :--- | :--- |
| `Alt + Y` | Open Yoink Extension Popup |
| `Alt + Shift + Y` | Toggle Yoink Mode on/off for active tab |

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.

---

<p align="center">
  Crafted with ❤️ by <a href="https://aakarshgoyal.in">Aakarsh Goyal</a>
</p>
