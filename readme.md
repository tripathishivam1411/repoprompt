# RepoPrompt ⚡

Turn any GitHub repository or local directory into a single, clean, token-counted prompt for LLMs (ChatGPT, Claude, Gemini).

Everything runs entirely in your browser client-side—no code, tokens, or files are ever uploaded to any backend.

The deployed home page includes a static summary for clients that do not execute JavaScript. An [LLM-readable overview](https://codebase2txt.vercel.app/llms.txt) is also published at `/llms.txt`.

---

## ✨ Features

- **Multi-source Import**:
  - **GitHub URL**: Directly fetch public repositories or subfolders using the GitHub Trees API.
  - **Local Folder**: Drag-and-drop or pick local project directories directly in-browser.
  - **ZIP Archives**: Client-side unzipping and parsing using JSZip.
- **Smart Filtering**:
  - Automatic exclusion of dependencies (`node_modules`, `vendor`, `.venv`, etc.).
  - Filters out lockfiles, binaries, build outputs, and minified bundles by default.
  - One-click toggle to ignore unit and integration test files.
  - Configurable file size limits (100 KB – 5 MB).
- **Interactive File Tree**:
  - Visual directory tree with folder-level select/deselect and expand/collapse.
  - Per-file token estimation badges.
- **Model Window Context Trackers**:
  - Live character and estimated token counts (~4 chars/token).
  - Visual capacity indicators for common model context windows (128k, 200k, and 1M tokens).
- **Multiple Output Formats**:
  - **XML**: Optimized for Claude (`<repository>`, `<directory_structure>`, `<file path="...">`).
  - **Markdown**: Formatted with auto-detected language syntax highlighting fences.
  - **Plain Text**: Standard text layout separated by delimiter lines.

---

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Archive Extraction**: [JSZip](https://stuk.github.io/jszip/)
- **Typography**: Instrument Sans & JetBrains Mono

---

## 🚀 Getting Started

### Prerequisites

Make sure you have Node.js (version 18 or newer) installed on your machine.

### Installation

1. Clone your repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

---

## 📦 Building for Production

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🌐 Deployment (Vercel)

This application is ready to be hosted as a static web app on Vercel:

1. Push your code to GitHub.
2. Sign in to [Vercel](https://vercel.com) and click **"Add New..." > "Project"**.
3. Import your repository.
4. Leave the default Vite settings (`npm run build` and output directory `dist`).
5. Click **Deploy**.

---

## 🔒 Privacy & Rate Limits

- **100% Client-Side**: All parsing, file traversal, and unzipping happen inside your browser memory.
- **GitHub Rate Limits**:
  - Unauthenticated requests to the GitHub API are limited to 60 requests per hour per IP.
  - You can optionally provide a GitHub Personal Access Token directly in the UI drawer to bump the limit to 5,000 requests/hr. The token is never logged or stored and stays in memory during your active session.

---