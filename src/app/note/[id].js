// NOTE EDITOR (Create + Update): /note/new adds a note, /note/5 edits note 5.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { createNote, deleteNote, getCategories, getNote, setArchived, updateNote } from '../../db/database';
import { ConfirmDialog } from '../../components/Dialogs';
import { C, COLOR_KEYS, NOTE_COLORS, noteColor, swatchBorder } from '../../lib/theme';
import { showToast } from '../../lib/toast';

export default function NoteEditor() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams();
  const isNew = params.id === 'new';
  const id = isNew ? null : Number(params.id);

  const [loaded, setLoaded] = useState(isNew);
  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState(params.categoryId ? Number(params.categoryId) : null);
  const [color, setColor] = useState('white');
  const [isPinned, setIsPinned] = useState(false);
  const [isArchived, setIsArchived] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    (async () => {
      setCategories(await getCategories(db));
      if (!isNew) {
        const note = await getNote(db, id);
        if (!note) { showToast('Note not found.'); router.back(); return; }
        setTitle(note.title);
        setContent(note.content);
        setCategoryId(note.category_id);
        setColor(note.color);
        setIsPinned(!!note.is_pinned);
        setIsArchived(!!note.is_archived);
        setLoaded(true);
      }
    })();
  }, [db, id, isNew]);

  const col = noteColor(color);

  async function save() {
    if (!title.trim()) { setError('Please enter a title.'); return; }
    const data = { title, content, categoryId, color, isPinned };
    if (isNew) await createNote(db, data);
    else await updateNote(db, id, data);
    showToast(isNew ? 'Note created.' : 'Note updated.');
    router.back();
  }

  async function archive() {
    await setArchived(db, id, !isArchived);
    showToast(isArchived ? 'Note restored.' : 'Note moved to archive.');
    router.back();
  }

  async function remove() {
    await deleteNote(db, id);
    setConfirmDelete(false);
    showToast('Note deleted.');
    router.back();
  }

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: col.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Top bar */}
        <View style={styles.top}>
          <Pressable style={styles.iconBtn} onPress={() => router.back()} accessibilityLabel="Go back">
            <Ionicons name="chevron-back" size={24} color={col.ink} />
          </Pressable>
          <Text style={[styles.topLabel, { color: col.ink }]}>{isNew ? 'NEW NOTE' : 'EDIT NOTE'}</Text>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <Pressable style={styles.iconBtn} onPress={() => setIsPinned(!isPinned)} accessibilityLabel={isPinned ? 'Unpin' : 'Pin'}>
              <Ionicons name={isPinned ? 'pin' : 'pin-outline'} size={21} color={col.ink} />
            </Pressable>
            {!isNew && (
              <>
                <Pressable style={styles.iconBtn} onPress={archive} accessibilityLabel={isArchived ? 'Restore' : 'Archive'}>
                  <Ionicons name={isArchived ? 'arrow-undo-outline' : 'archive-outline'} size={21} color={col.ink} />
                </Pressable>
                <Pressable style={styles.iconBtn} onPress={() => setConfirmDelete(true)} accessibilityLabel="Delete">
                  <Ionicons name="trash-outline" size={21} color={C.danger} />
                </Pressable>
              </>
            )}
          </View>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
          <TextInput
            value={title}
            onChangeText={t => { setTitle(t); setError(''); }}
            placeholder="Title"
            placeholderTextColor={col.ink + '66'}
            style={[styles.title, { color: col.ink, borderBottomColor: col.line }]}
            maxLength={120}
            autoFocus={isNew}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Start writing..."
            placeholderTextColor={col.ink + '66'}
            style={[styles.content, { color: col.ink }]}
            multiline
            textAlignVertical="top"
          />
          <Text style={[styles.hint, { color: col.ink }]}>{'Tip: "- [ ]" checklist  ·  "- [x]" done  ·  "- " bullet  ·  "# " heading'}</Text>
        </ScrollView>

        {/* Options panel */}
        <View style={styles.panel}>
          <Text style={styles.panelLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Option label="None" active={!categoryId} onPress={() => setCategoryId(null)} />
            {categories.map(c => (
              <Option key={c.id} testID={`option-cat-${c.name}`} label={`${c.icon} ${c.name}`} active={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
            ))}
          </ScrollView>

          <Text style={[styles.panelLabel, { marginTop: 14 }]}>Color</Text>
          <View style={styles.swatches}>
            {COLOR_KEYS.map(key => (
              <Pressable
                key={key}
                onPress={() => setColor(key)}
                accessibilityLabel={NOTE_COLORS[key].label}
                accessibilityState={{ selected: color === key }}
                style={[styles.swatch, { backgroundColor: NOTE_COLORS[key].bg, borderColor: swatchBorder(key) }, color === key && styles.swatchActive]}
              >
                {color === key ? <Ionicons name="checkmark" size={16} color={NOTE_COLORS[key].ink} /> : null}
              </Pressable>
            ))}
          </View>

          <Pressable style={({ pressed }) => [styles.save, pressed && { opacity: 0.85 }]} onPress={save}>
            <Text style={styles.saveText}>{isNew ? 'Create note' : 'Save changes'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this note?"
        message={`"${title}" will be deleted for good. This can't be undone.`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </SafeAreaView>
  );
}

function Option({ label, active, onPress, testID }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={[styles.option, active && styles.optionActive]}>
      <Text style={[styles.optionText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4 },
  topLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, opacity: 0.6 },
  iconBtn: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', paddingVertical: 10, borderBottomWidth: 1, letterSpacing: -0.4, outlineStyle: 'none' },
  error: { color: C.danger, fontSize: 13, fontWeight: '600', marginTop: 6 },
  content: { fontSize: 16, lineHeight: 24, minHeight: 220, paddingTop: 14, outlineStyle: 'none' },
  hint: { fontSize: 12, opacity: 0.5, marginTop: 8 },
  panel: {
    backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, paddingBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 8,
  },
  panelLabel: { fontSize: 12, fontWeight: '700', color: C.ink3, marginBottom: 8, letterSpacing: 0.4 },
  option: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center', backgroundColor: C.soft },
  optionActive: { backgroundColor: C.ink },
  optionText: { fontSize: 14, fontWeight: '600', color: C.ink2 },
  swatches: { flexDirection: 'row', justifyContent: 'space-between' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  swatchActive: { transform: [{ scale: 1.12 }], shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, elevation: 4 },
  save: { marginTop: 18, height: 52, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
