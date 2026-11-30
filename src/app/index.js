// HOME SCREEN (Read): lists notes with search, filters, pinned section, and quick actions.
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { getCategories, getCounts, getNotes, deleteNote, setArchived, setPinned } from '../db/database';
import NoteCard from '../components/NoteCard';
import Chip from '../components/Chip';
import { ActionSheet, ConfirmDialog } from '../components/Dialogs';
import { C, COLOR_KEYS, NOTE_COLORS, swatchBorder } from '../lib/theme';
import { previewLines } from '../lib/format';
import { showToast } from '../lib/toast';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();

  const [view, setView] = useState('all');            // all | pinned | archived
  const [categoryId, setCategoryId] = useState(null);
  const [color, setColor] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('latest');          // latest | title

  const [notes, setNotes] = useState([]);
  const [counts, setCounts] = useState({ active: 0, pinned: 0, archived: 0 });
  const [categories, setCategories] = useState([]);
  const [sheetNote, setSheetNote] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    const [n, c, cats] = await Promise.all([
      getNotes(db, { view, search, categoryId, color, sort }),
      getCounts(db),
      getCategories(db),
    ]);
    setNotes(n);
    setCounts(c);
    setCategories(cats);
  }, [db, view, search, categoryId, color, sort]);

  // Reload every time this screen is shown or a filter changes.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pinned = view === 'all' ? notes.filter(n => n.is_pinned) : [];
  const others = view === 'all' ? notes.filter(n => !n.is_pinned) : notes;

  const activeCategory = categories.find(c => c.id === categoryId);
  const heading = view === 'archived' ? 'Archive' : view === 'pinned' ? 'Pinned'
    : activeCategory ? `${activeCategory.icon} ${activeCategory.name}`
    : color ? `${NOTE_COLORS[color].label} notes` : 'All Notes';
  const filtered = view !== 'all' || categoryId || color || search;

  const chooseView = v => { setView(v); setCategoryId(null); setColor(null); };
  const chooseCategory = id => { setView('all'); setColor(null); setCategoryId(categoryId === id ? null : id); };
  const chooseColor = key => { setView('all'); setCategoryId(null); setColor(color === key ? null : key); };
  const clearFilters = () => { setView('all'); setCategoryId(null); setColor(null); setSearch(''); };

  const openNote = id => router.push(`/note/${id}`);
  const newNote = () => router.push(categoryId ? { pathname: '/note/new', params: { categoryId } } : '/note/new');

  async function togglePin(note) {
    await setPinned(db, note.id, !note.is_pinned);
    showToast(note.is_pinned ? 'Note unpinned.' : 'Note pinned.');
    load();
  }
  async function toggleArchive(note) {
    await setArchived(db, note.id, !note.is_archived);
    showToast(note.is_archived ? 'Note restored.' : 'Note moved to archive.');
    load();
  }
  async function confirmDelete() {
    await deleteNote(db, toDelete.id);
    setToDelete(null);
    showToast('Note deleted.');
    load();
  }

  const sheetActions = sheetNote ? [
    ...(!sheetNote.is_archived ? [{ icon: sheetNote.is_pinned ? 'pin-outline' : 'pin', label: sheetNote.is_pinned ? 'Unpin' : 'Pin to top', onPress: () => togglePin(sheetNote) }] : []),
    { icon: sheetNote.is_archived ? 'arrow-undo-outline' : 'archive-outline', label: sheetNote.is_archived ? 'Restore from archive' : 'Move to archive', onPress: () => toggleArchive(sheetNote) },
    { icon: 'create-outline', label: 'Edit', onPress: () => openNote(sheetNote.id) },
    { icon: 'trash-outline', label: 'Delete', danger: true, onPress: () => setToDelete(sheetNote) },
  ] : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.logo}><Text style={{ fontSize: 20 }}>☀️</Text></View>
            <View>
              <Text style={styles.appName}>Notara</Text>
              <Text style={styles.sub}>{counts.active} notes · {counts.pinned} pinned</Text>
            </View>
          </View>
          <Pressable style={styles.iconBtn} onPress={() => router.push('/categories')} accessibilityLabel="Manage categories">
            <Ionicons name="folder-open-outline" size={22} color={C.ink} />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={C.ink3} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes"
            placeholderTextColor={C.ink3}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={10} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={C.ink3} />
            </Pressable>
          ) : null}
        </View>

        {/* View + category filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip testID="filter-all" label="All" count={counts.active} active={view === 'all' && !categoryId && !color} onPress={() => chooseView('all')} />
          <Chip testID="filter-pinned" label="📌 Pinned" count={counts.pinned} active={view === 'pinned'} onPress={() => chooseView('pinned')} />
          <Chip testID="filter-archived" label="🗃️ Archive" count={counts.archived} active={view === 'archived'} onPress={() => chooseView('archived')} />
          <View style={styles.divider} />
          {categories.map(c => (
            <Chip key={c.id} testID={`filter-cat-${c.name}`} label={`${c.icon} ${c.name}`} count={c.note_count} active={categoryId === c.id} onPress={() => chooseCategory(c.id)} />
          ))}
        </ScrollView>

        {/* Color filter */}
        <View style={styles.colorRow}>
          {COLOR_KEYS.map(key => (
            <Pressable
              key={key}
              onPress={() => chooseColor(key)}
              accessibilityLabel={`Show ${NOTE_COLORS[key].label} notes`}
              style={[styles.dot, { backgroundColor: NOTE_COLORS[key].bg, borderColor: swatchBorder(key) }, color === key && styles.dotActive]}
            />
          ))}
        </View>

        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.sub}>
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}{search ? ` matching "${search}"` : ''}
              {filtered ? <Text style={styles.clear} onPress={clearFilters}>   Clear</Text> : null}
            </Text>
          </View>
          <Pressable style={styles.sortBtn} onPress={() => setSort(sort === 'latest' ? 'title' : 'latest')}>
            <Ionicons name="swap-vertical" size={16} color={C.ink2} />
            <Text style={styles.sortText}>{sort === 'latest' ? 'Recent' : 'A–Z'}</Text>
          </Pressable>
        </View>

        {notes.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 44 }}>{view === 'archived' ? '🗃️' : search ? '🔍' : '📝'}</Text>
            <Text style={styles.emptyTitle}>
              {search ? 'No notes match your search' : view === 'archived' ? 'Archive is empty' : view === 'pinned' ? 'No pinned notes yet' : 'Nothing here yet'}
            </Text>
            <Text style={styles.emptyText}>
              {view === 'archived' ? 'Notes you archive will be kept here.' : 'Tap the + button to write a note.'}
            </Text>
          </View>
        ) : (
          <>
            {pinned.length > 0 && <Section label="PINNED" notes={pinned} onOpen={openNote} onMore={setSheetNote} />}
            {others.length > 0 && <Section label={pinned.length ? 'OTHERS' : null} notes={others} onOpen={openNote} onMore={setSheetNote} />}
          </>
        )}
      </ScrollView>

      {view !== 'archived' && (
        <Pressable style={[styles.fab, { bottom: insets.bottom + 24 }]} onPress={newNote} accessibilityLabel="New note">
          <Ionicons name="add" size={30} color="#fff" />
        </Pressable>
      )}

      <ActionSheet visible={!!sheetNote} title={sheetNote?.title || ''} actions={sheetActions} onClose={() => setSheetNote(null)} />
      <ConfirmDialog
        visible={!!toDelete}
        title="Delete this note?"
        message={toDelete ? `"${toDelete.title}" will be deleted for good. This can't be undone.` : ''}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}

/** Two-column board. Cards go to whichever column is shorter. */
function Section({ label, notes, onOpen, onMore }) {
  const [left, right] = useMemo(() => {
    const cols = [[], []];
    const heights = [0, 0];
    for (const n of notes) {
      const h = 90 + previewLines(n.content).length * 18 + (n.title.length > 18 ? 20 : 0);
      const i = heights[0] <= heights[1] ? 0 : 1;
      cols[i].push(n);
      heights[i] += h;
    }
    return cols;
  }, [notes]);

  const card = n => <NoteCard key={n.id} note={n} onPress={() => onOpen(n.id)} onLongPress={() => onMore(n)} />;
  return (
    <View style={{ paddingHorizontal: 16 }}>
      {label ? <Text style={styles.section}>{label}</Text> : null}
      <View style={styles.columns}>
        <View style={styles.col}>{left.map(card)}</View>
        <View style={styles.col}>{right.map(card)}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFE7A8', alignItems: 'center', justifyContent: 'center' },
  appName: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  sub: { fontSize: 13, color: C.ink3, marginTop: 1 },
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 16,
    height: 48, paddingHorizontal: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line,
  },
  searchInput: { flex: 1, fontSize: 15, color: C.ink, outlineStyle: 'none' },
  chips: { gap: 8, paddingHorizontal: 16, paddingTop: 14, alignItems: 'center' },
  divider: { width: 1, height: 22, backgroundColor: C.line, marginHorizontal: 2 },
  colorRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 14 },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 3 },
  dotActive: { transform: [{ scale: 1.15 }], shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, elevation: 3, borderWidth: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6 },
  heading: { fontSize: 24, fontWeight: '800', color: C.ink, letterSpacing: -0.4 },
  clear: { color: C.accent, fontWeight: '600' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 34, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  sortText: { fontSize: 13, fontWeight: '600', color: C.ink2 },
  section: { fontSize: 11.5, fontWeight: '700', color: C.ink3, letterSpacing: 1, marginTop: 10, marginBottom: 8, marginLeft: 4 },
  columns: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 30 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.ink, marginTop: 10 },
  emptyText: { fontSize: 14, color: C.ink3, marginTop: 4, textAlign: 'center' },
  fab: {
    position: 'absolute', right: 22, width: 62, height: 62, borderRadius: 22, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#1D2130', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
});
