# Co3er Development — v2 Clean Structure

## Project Structure

```
co3er-v2/
├── pages/
│   ├── index.html          ← Landing page
│   ├── login.html          ← Sign in
│   ├── register.html       ← Sign up
│   ├── dashboard.html      ← Main dashboard (Library + Bookmarks + AI tab)
│   ├── chat.html           ← Full-page AI chat (like ChatGPT)
│   ├── privacy.html
│   ├── terms.html
│   └── 404.html
├── assets/
│   ├── css/
│   │   └── styles.css      ← Global design tokens + components
│   └── js/
│       ├── main.js         ← Landing page logic
│       └── dashboard.js    ← Dashboard: library, bookmarks, AI tab, modal
├── api/
│   ├── contact.js
│   └── projects.js
├── data/
│   └── projects.json
├── package.json
└── vercel.json
```

## Key Changes from v1

### Bug Fix: Login → Dashboard redirect loop
The `onAuthStateChanged` now waits 1.5s before redirecting to login, giving
Firebase time to resolve the session after navigation. This fixes the blank
dashboard on first login.

### AI Chat — Two modes
1. **AI tab in dashboard** — Click "AI Assistant" tab. Embedded chat panel
   with sidebar, mode switcher (Discord/Web), and quick suggestions.
2. **Full chat page** — `chat.html` — Full-screen ChatGPT-style layout with
   conversation history, proper sidebar, and context-aware suggestions.

### Asset paths
All HTML files in `/pages/` reference `../assets/css/styles.css` etc.
Update `vercel.json` rewrites if needed.
