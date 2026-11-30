<p align="center">
  <img src=".github/cover.jpg" alt="Notara Mobile: notes, neatly organized" width="100%">
</p>

# Notara Mobile

A notes app for Android and iPhone that works offline.

<p>
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native">
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111" alt="JavaScript">
  <img src="https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android">
  <img src="https://img.shields.io/badge/iOS-000000?style=for-the-badge&logo=apple&logoColor=white" alt="iOS">
</p>

## About

Notara Mobile is the phone version of Notara, and I built it on my own.

I wanted the same simple notes app on the phone, since that is where most of us write quick notes. I also wanted it to work anywhere, even without internet. So all notes are saved in a SQLite database on the phone itself.

The app works on both Android and iPhone. You can write notes, sort them into categories, give them colors, and pin the important ones. To keep things quick, you can press and hold a note to pin, archive, edit, or delete it without opening it. Checklists inside notes also make it useful for to-do lists and study plans.

Building it was a good way for me to learn how to design for a small screen and how to save data directly on a device.

**Developer:** Kurt Uzl Alpuerto

## Features

- **Notes:** create, view, edit, and delete notes. The app asks for confirmation before deleting.
- **Categories:** add, rename, change the icon, and delete categories. When a category is deleted, its notes become uncategorized.
- **Pin and color:** pin important notes and choose from 8 colors.
- **Search and filter:** search by title or content, and filter by category, color, pinned, or archived.
- **Archive:** move old notes out of the way and restore them later.
- **Quick actions:** press and hold a note to pin, archive, edit, or delete it.
- **Checklists:** type `- [ ] task`, `- [x] done`, `- bullet`, or `# heading` inside a note.

## Tech Stack

| Part | Tools |
|---|---|
| Framework | React Native with Expo |
| Navigation | Expo Router |
| Database | SQLite on the phone (`expo-sqlite`) |

## Getting Started

### Requirements

- Node.js (LTS version)
- The **Expo Go** app on your phone, from the Play Store or App Store

### Setup

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Your phone and computer must be on the same Wi-Fi network.

Other ways to open the app:

- `npx expo start --android` opens it in an Android emulator (needs Android Studio).
- `npx expo start --web` opens it in the browser.

## Project Structure

| File or folder | Purpose |
|---|---|
| `src/app/_layout.js` | Opens the database and sets up the screens |
| `src/app/index.js` | Home screen: note list, search, filters, and pinned notes |
| `src/app/note/[id].js` | Note editor for new and existing notes |
| `src/app/categories.js` | Categories screen |
| `src/db/database.js` | Tables, sample data, and all database functions |
| `src/components/` | Note card, chips, dialogs, and messages |
| `src/lib/` | Colors, text helpers, and message helpers |

## Database

The app creates the database file `notara.db` and its sample notes the first time it opens.

- `categories`: id, name, icon, created_at
- `notes`: id, title, content, category_id, color, is_pinned, is_archived, created_at, updated_at
