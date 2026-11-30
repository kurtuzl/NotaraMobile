// CATEGORIES SCREEN: add, rename, and delete categories (CRUD for the categories table).
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../db/database';
import { ConfirmDialog } from '../components/Dialogs';
import { C } from '../lib/theme';
import { showToast } from '../lib/toast';

const EMOJIS = ['📁', '📚', '🧰', '🌏', '💡', '🌤️', '🎯', '💰', '🍳', '🎵', '🏋️', '❤️', '🛒', '🧪'];

export default function CategoriesScreen() {
  const db = useSQLiteContext();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);   // { id, name, icon }
  const [editError, setEditError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => setCategories(await getCategories(db)), [db]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function add() {
    try {
      await createCategory(db, name, icon);
      showToast(`Category "${name.trim()}" added.`);
      setName(''); setIcon('📁'); setError('');
      load();
    } catch (e) { setError(e.message); }
  }

  async function saveEdit() {
    try {
      await updateCategory(db, editing.id, editing.name, editing.icon);
      showToast('Category updated.');
      setEditing(null); setEditError('');
      load();
    } catch (e) { setEditError(e.message); }
  }

  async function remove() {
    await deleteCategory(db, toDelete.id);
    showToast(`Category "${toDelete.name}" deleted.`);
    setToDelete(null);
    load();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={24} color={C.ink} />
        </Pressable>
        <Text style={styles.heading}>Categories</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* Add form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Add a category</Text>
          <View style={styles.formRow}>
            <TextInput value={icon} onChangeText={setIcon} style={[styles.input, styles.emojiInput]} maxLength={4} />
            <TextInput
              value={name}
              onChangeText={t => { setName(t); setError(''); }}
              placeholder="e.g. Thesis"
              placeholderTextColor={C.ink3}
              style={[styles.input, { flex: 1 }]}
              maxLength={50}
              onSubmitEditing={add}
            />
          </View>
          <View style={styles.emojis}>
            {EMOJIS.map(e => (
              <Pressable key={e} onPress={() => setIcon(e)} style={[styles.emoji, icon === e && styles.emojiActive]}>
                <Text style={{ fontSize: 18 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable style={styles.addBtn} onPress={add}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addText}>Add category</Text>
          </Pressable>
        </View>

        {/* List */}
        <Text style={styles.section}>YOUR CATEGORIES ({categories.length})</Text>
        {categories.length === 0 && <Text style={styles.emptyText}>No categories yet.</Text>}
        {categories.map(c => (
          <View key={c.id} style={styles.row}>
            <View style={styles.rowIcon}><Text style={{ fontSize: 20 }}>{c.icon}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{c.name}</Text>
              <Text style={styles.rowSub}>{c.note_count} {c.note_count === 1 ? 'note' : 'notes'}</Text>
            </View>
            <Pressable style={styles.smallBtn} onPress={() => { setEditing({ id: c.id, name: c.name, icon: c.icon }); setEditError(''); }} accessibilityLabel={`Edit ${c.name}`}>
              <Ionicons name="create-outline" size={19} color={C.ink2} />
            </Pressable>
            <Pressable style={[styles.smallBtn, { backgroundColor: C.dangerSoft }]} onPress={() => setToDelete(c)} accessibilityLabel={`Delete ${c.name}`}>
              <Ionicons name="trash-outline" size={19} color={C.danger} />
            </Pressable>
          </View>
        ))}
      </ScrollView>

      {/* Edit dialog */}
      <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <Pressable style={styles.backdrop} onPress={() => setEditing(null)}>
          <Pressable style={styles.dialog} onPress={() => {}}>
            <Text style={styles.cardTitle}>Edit category</Text>
            <View style={styles.formRow}>
              <TextInput value={editing?.icon} onChangeText={t => setEditing({ ...editing, icon: t })} style={[styles.input, styles.emojiInput]} maxLength={4} />
              <TextInput value={editing?.name} onChangeText={t => setEditing({ ...editing, name: t })} style={[styles.input, { flex: 1 }]} maxLength={50} />
            </View>
            {editError ? <Text style={styles.error}>{editError}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Pressable style={[styles.addBtn, styles.ghostBtn]} onPress={() => setEditing(null)}>
                <Text style={[styles.addText, { color: C.ink2 }]}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.addBtn, { flex: 1, marginTop: 0 }]} onPress={saveEdit}>
                <Text style={styles.addText}>Save</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <ConfirmDialog
        visible={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        message={`The category will be removed. Its ${toDelete?.note_count ?? 0} note(s) will be kept as uncategorized.`}
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingTop: 6 },
  heading: { fontSize: 20, fontWeight: '800', color: C.ink },
  iconBtn: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 22, padding: 16, borderWidth: 5, borderColor: '#E3F2FB' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.ink, marginBottom: 10 },
  formRow: { flexDirection: 'row', gap: 10 },
  input: { height: 46, borderRadius: 13, backgroundColor: C.soft, paddingHorizontal: 12, fontSize: 15, color: C.ink, outlineStyle: 'none' },
  emojiInput: { width: 56, textAlign: 'center', fontSize: 20 },
  emojis: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  emoji: { width: 38, height: 38, borderRadius: 11, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  emojiActive: { backgroundColor: '#DCE4FF', borderWidth: 2, borderColor: C.accent },
  error: { color: C.danger, fontSize: 13, fontWeight: '600', marginTop: 10 },
  addBtn: { marginTop: 14, height: 48, borderRadius: 14, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  ghostBtn: { flex: 1, marginTop: 0, backgroundColor: C.soft },
  section: { fontSize: 11.5, fontWeight: '700', color: C.ink3, letterSpacing: 1, marginTop: 24, marginBottom: 10, marginLeft: 4 },
  emptyText: { color: C.ink3, marginLeft: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 18, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: C.line },
  rowIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  rowName: { fontSize: 16, fontWeight: '700', color: C.ink },
  rowSub: { fontSize: 13, color: C.ink3, marginTop: 2 },
  smallBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(29,33,48,0.35)', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: '#fff', borderRadius: 24, padding: 20 },
});
