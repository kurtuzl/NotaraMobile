// All SQLite work for Notara: setup, sample data, and CRUD for notes and categories.

const SCHEMA_VERSION = 1;
const now = () => new Date().toISOString();

/** Runs once when the app opens (SQLiteProvider onInit). Creates tables on first launch. */
export async function initDatabase(db) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync('PRAGMA user_version');
  const version = row ? row.user_version : 0;
  if (version >= SCHEMA_VERSION) return;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT    NOT NULL UNIQUE,
        icon       TEXT    NOT NULL DEFAULT '📁',
        created_at TEXT    NOT NULL
      );
      CREATE TABLE IF NOT EXISTS notes (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        title       TEXT    NOT NULL,
        content     TEXT    NOT NULL DEFAULT '',
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        color       TEXT    NOT NULL DEFAULT 'white',
        is_pinned   INTEGER NOT NULL DEFAULT 0,
        is_archived INTEGER NOT NULL DEFAULT 0,
        created_at  TEXT    NOT NULL,
        updated_at  TEXT    NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_notes_status ON notes (is_archived, is_pinned);
    `);
    await seedSampleData(db);
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}

/** Sample notes so the app is not empty on first launch. */
async function seedSampleData(db) {
  const cats = [
    ['Personal', '🌤️'], ['School', '📚'], ['Work', '🧰'], ['Travel', '🌏'], ['Ideas', '💡'],
  ];
  const ids = {};
  for (const [name, icon] of cats) {
    const r = await db.runAsync('INSERT INTO categories (name, icon, created_at) VALUES (?, ?, ?)', name, icon, now());
    ids[name] = r.lastInsertRowId;
  }

  const notes = [
    ['Capstone To-Do', 'School', 'rose', 1, 0, '# This week\n- [x] Finalize app design\n- [x] Set up SQLite\n- [ ] Finish CRUD screens\n- [ ] Record demo video'],
    ['Weekend Trip to Baguio', 'Travel', 'lemon', 1, 0, "Friday night: arrive and check in at the transient house.\n\n# Saturday\n- Burnham Park\n- Mines View\n- Strawberry farm in La Trinidad"],
    ['Workout routine', 'Personal', 'white', 0, 0, '# Monday\n- [ ] Yoga\n# Tuesday\n- [ ] Pilates\n- [ ] Walk home from school'],
    ['Mobile Dev Lecture', 'School', 'mint', 0, 0, '01. React Native basics\n02. Components and props\n03. State and hooks\n04. SQLite storage'],
    ['Reading list', 'Personal', 'lavender', 0, 0, '- [x] Atomic Habits\n- [ ] Noli Me Tangere\n- [ ] Deep Work'],
    ['Museums to visit', 'Travel', 'sky', 0, 0, '- National Museum, Manila\n- Ayala Museum, Makati\n- BenCab Museum, Baguio'],
    ['Client meeting', 'Work', 'white', 0, 0, 'Client wants a simpler dashboard.\n- Fewer taps to add a record\n- Search on top'],
    ['App ideas', 'Ideas', 'peach', 0, 0, '- Barangay event board\n- Jeepney route finder\n- Shared grocery list for dorms'],
    ['Grocery list', null, 'lemon', 0, 0, '- [ ] Rice\n- [ ] Eggs\n- [x] Coffee\n- [ ] Pandesal'],
    ['Journal: 16 November', 'Personal', 'indigo', 0, 0, 'Quiet morning before class. I want to finish our app early this week so we have time to practice the demo.'],
    ['Old class schedule', 'School', 'sky', 0, 1, 'MWF 8:00 - Data Structures\nTTh 10:30 - Discrete Math'],
  ];
  let t = Date.now();
  for (const [title, cat, color, pinned, archived, content] of notes) {
    const stamp = new Date(t).toISOString();
    t -= 5 * 3600 * 1000;
    await db.runAsync(
      `INSERT INTO notes (title, content, category_id, color, is_pinned, is_archived, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      title, content, cat ? ids[cat] : null, color, pinned, archived, stamp, stamp,
    );
  }
}

/* ============================ NOTES ============================ */

/**
 * READ: list notes.
 * filter: { view: 'all' | 'pinned' | 'archived', search, categoryId, color }
 */
export async function getNotes(db, { view = 'all', search = '', categoryId = null, color = null, sort = 'latest' } = {}) {
  const where = [];
  const params = [];

  where.push('n.is_archived = ?');
  params.push(view === 'archived' ? 1 : 0);
  if (view === 'pinned') where.push('n.is_pinned = 1');

  if (search.trim()) {
    where.push('(n.title LIKE ? OR n.content LIKE ?)');
    params.push(`%${search.trim()}%`, `%${search.trim()}%`);
  }
  if (categoryId === 'none') where.push('n.category_id IS NULL');
  else if (categoryId) { where.push('n.category_id = ?'); params.push(categoryId); }
  if (color) { where.push('n.color = ?'); params.push(color); }

  const order = sort === 'title' ? 'n.title COLLATE NOCASE ASC' : 'n.updated_at DESC';

  return db.getAllAsync(
    `SELECT n.*, c.name AS category_name, c.icon AS category_icon
       FROM notes n
       LEFT JOIN categories c ON c.id = n.category_id
      WHERE ${where.join(' AND ')}
      ORDER BY ${order}`,
    params,
  );
}

/** READ: one note. */
export function getNote(db, id) {
  return db.getFirstAsync('SELECT * FROM notes WHERE id = ?', id);
}

/** Counts shown in the filter chips. */
export async function getCounts(db) {
  const row = await db.getFirstAsync(`
    SELECT SUM(is_archived = 0)                   AS active,
           SUM(is_archived = 0 AND is_pinned = 1) AS pinned,
           SUM(is_archived = 1)                   AS archived
      FROM notes`);
  return { active: row?.active || 0, pinned: row?.pinned || 0, archived: row?.archived || 0 };
}

/** CREATE a note. Returns the new id. */
export async function createNote(db, note) {
  const stamp = now();
  const r = await db.runAsync(
    `INSERT INTO notes (title, content, category_id, color, is_pinned, is_archived, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
    note.title.trim(), note.content || '', note.categoryId || null, note.color || 'white', note.isPinned ? 1 : 0, stamp, stamp,
  );
  return r.lastInsertRowId;
}

/** UPDATE a note. */
export function updateNote(db, id, note) {
  return db.runAsync(
    `UPDATE notes SET title = ?, content = ?, category_id = ?, color = ?, is_pinned = ?, updated_at = ?
      WHERE id = ?`,
    note.title.trim(), note.content || '', note.categoryId || null, note.color || 'white', note.isPinned ? 1 : 0, now(), id,
  );
}

/** DELETE a note. */
export function deleteNote(db, id) {
  return db.runAsync('DELETE FROM notes WHERE id = ?', id);
}

export function setPinned(db, id, pinned) {
  return db.runAsync('UPDATE notes SET is_pinned = ?, updated_at = ? WHERE id = ?', pinned ? 1 : 0, now(), id);
}

export function setArchived(db, id, archived) {
  return db.runAsync('UPDATE notes SET is_archived = ?, updated_at = ? WHERE id = ?', archived ? 1 : 0, now(), id);
}

/* ========================== CATEGORIES ========================== */

/** READ categories with how many active notes each one has. */
export function getCategories(db) {
  return db.getAllAsync(`
    SELECT c.*, COUNT(n.id) AS note_count
      FROM categories c
      LEFT JOIN notes n ON n.category_id = c.id AND n.is_archived = 0
     GROUP BY c.id
     ORDER BY c.name COLLATE NOCASE`);
}

async function nameTaken(db, name, exceptId = 0) {
  const row = await db.getFirstAsync('SELECT id FROM categories WHERE name = ? COLLATE NOCASE AND id != ?', name.trim(), exceptId);
  return !!row;
}

/** CREATE a category. Throws a friendly error if the name is empty or already used. */
export async function createCategory(db, name, icon) {
  if (!name.trim()) throw new Error('Please enter a category name.');
  if (await nameTaken(db, name)) throw new Error('That category already exists.');
  await db.runAsync('INSERT INTO categories (name, icon, created_at) VALUES (?, ?, ?)', name.trim(), icon || '📁', now());
}

/** UPDATE (rename / change icon) a category. */
export async function updateCategory(db, id, name, icon) {
  if (!name.trim()) throw new Error('Please enter a category name.');
  if (await nameTaken(db, name, id)) throw new Error('That category already exists.');
  await db.runAsync('UPDATE categories SET name = ?, icon = ? WHERE id = ?', name.trim(), icon || '📁', id);
}

/** DELETE a category. Its notes are kept and become uncategorized. */
export async function deleteCategory(db, id) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE notes SET category_id = NULL WHERE category_id = ?', id);
    await db.runAsync('DELETE FROM categories WHERE id = ?', id);
  });
}
