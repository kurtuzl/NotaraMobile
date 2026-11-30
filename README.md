# Notara Mobile: Cross-Platform Notes App

A React Native (Expo) app for writing, organizing, and finding notes. It works on Android and iPhone, and all data is saved in a **SQLite** database on the phone, so it works offline.

**Course:** M096-ITWM106  **Team Notara:** Alpuerto · Pabellosa · Padolina

## Features
- **CRUD for notes:** create, view, edit, and delete (with a confirmation before deleting)
- **CRUD for categories:** add, rename, change the icon, and delete. Deleting a category keeps its notes as uncategorized.
- **Pin** important notes and choose from **8 colors**
- **Search** by title or content. **Filter** by category, color, pinned, or archived.
- **Archive** old notes and restore them later
- **Quick actions:** press and hold a note to pin, archive, edit, or delete it
- **Checklists** in notes: `- [ ] task`, `- [x] done`, `- bullet`, `# heading`

## Project structure
| Folder / file | What it does |
|---|---|
| `src/app/_layout.js` | Opens the SQLite database and sets up the screens (Expo Router) |
| `src/app/index.js` | **Home screen**: list, search, filters, pinned section, quick actions |
| `src/app/note/[id].js` | **Note Editor**: `/note/new` creates a note, `/note/5` edits note 5 |
| `src/app/categories.js` | **Categories screen**: add, rename, and delete categories |
| `src/db/database.js` | All SQLite code: tables, sample data, and CRUD functions |
| `src/components/` | NoteCard, Chip, ConfirmDialog, ActionSheet, Toast |
| `src/lib/` | Colors (theme), text helpers, toast messages |

## Database (SQLite, file `notara.db`)
- `categories` (id, name, icon, created_at)
- `notes` (id, title, content, category_id → categories, color, is_pinned, is_archived, created_at, updated_at)

The tables and sample notes are created automatically the first time the app opens.

## How to run
1. Install **Node.js** (LTS) and the **Expo Go** app on your phone (Play Store or App Store).
2. In this folder, run:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Your phone and computer must be on the same Wi-Fi.

Other options:
- `npx expo start --android` opens the app in an Android emulator (needs Android Studio).
- `npx expo start --web` opens it in the browser.

## Checks
```bash
npx expo lint      # code style check
npx expo-doctor    # checks the Expo setup
```
