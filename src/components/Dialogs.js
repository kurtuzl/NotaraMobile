import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../lib/theme';

/** "Are you sure?" dialog used before deleting. Works on Android, iOS, and web. */
export function ConfirmDialog({ visible, title, message, confirmLabel = 'Delete', onCancel, onConfirm }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <View style={styles.dangerIcon}>
            <Ionicons name="trash-outline" size={26} color={C.danger} />
          </View>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.ghost]} onPress={onCancel}>
              <Text style={styles.ghostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.danger]} onPress={onConfirm}>
              <Text style={styles.dangerText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Bottom sheet with quick actions for a note (opened by long-pressing a card). */
export function ActionSheet({ visible, title, actions, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { justifyContent: 'flex-end', padding: 0 }]} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.grabber} />
          <Text style={styles.sheetTitle} numberOfLines={1}>{title}</Text>
          {actions.map(a => (
            <Pressable
              key={a.label}
              onPress={() => { onClose(); a.onPress(); }}
              style={({ pressed }) => [styles.sheetRow, pressed && { backgroundColor: C.soft }]}
            >
              <View style={[styles.sheetIcon, a.danger && { backgroundColor: C.dangerSoft }]}>
                <Ionicons name={a.icon} size={20} color={a.danger ? C.danger : C.ink} />
              </View>
              <Text style={[styles.sheetLabel, a.danger && { color: C.danger }]}>{a.label}</Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(29,33,48,0.35)', justifyContent: 'center', padding: 28 },
  dialog: { backgroundColor: '#fff', borderRadius: 26, padding: 24, alignItems: 'center' },
  dangerIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: C.dangerSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 19, fontWeight: '700', color: C.ink, textAlign: 'center' },
  message: { fontSize: 14, color: C.ink2, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20, alignSelf: 'stretch' },
  btn: { flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ghost: { backgroundColor: C.soft },
  ghostText: { fontSize: 15, fontWeight: '600', color: C.ink2 },
  danger: { backgroundColor: C.danger },
  dangerText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 16, paddingBottom: 34, paddingTop: 10 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 12 },
  sheetTitle: { fontSize: 13, fontWeight: '700', color: C.ink3, textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: 8, marginBottom: 6 },
  sheetRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 14 },
  sheetIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  sheetLabel: { fontSize: 16, fontWeight: '600', color: C.ink },
});
