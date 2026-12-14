---
name: add-project
description: Add a new project (with screenshot(s), metadata, and AI chat knowledge) to portfolio3c. Use when adding or updating projects in the 3D Hallway Gallery and Grid.
---

# Add a Portfolio Project

## Steps
1. **Add screenshot(s)**: Save 16:9 / 16:10 preview image(s) (`.png` or `.jpg`) into `public/projectscreenshot/<slug>-1.png` (and `-2.png`, etc. for multi-image modal galleries).
2. **Update `constants/project.ts`**:
   - Append a new `Project` entry with the next sequential `id`, `title`, `category` (`"Web Application"`, `"UI/UX Design"`, `"Interactive Game"`, or `"Plugin Development"`), concise `description`, `image`, optional `images: [...]`, `tech: [...]`, `link` (GitHub/Figma), and optional `liveLink`.
   - Newest projects appear first in the Home 3D Hallway (`projects.slice(-3).reverse()`).
3. **Sync AI knowledge**: Add a brief public entry for the project in `constants/portfolio-data.json` so the Gemini chatbot can answer questions about it. Never include private keys or sensitive data.
4. **Verify**:
   - Run `npx tsc --noEmit` and `npm run lint` — both must exit with 0 errors.
   - Visually confirm the new frame renders in the 3D Hallway (`/projects`) and opens cleanly in `ProjectModal`.
