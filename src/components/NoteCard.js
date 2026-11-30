import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { noteColor } from '../lib/theme';
import { previewLines, timeAgo } from '../lib/format';

/** One note on the home screen. Tap = open, long press = quick actions. */
export default function NoteCard({ note, onPress, onLongPress }) {
  const col = noteColor(note.color);
  const lines = previewLines(note.content);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityLabel={`Open note ${note.title}`}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: col.bg, borderColor: col.border },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={[styles.head, { borderBottomColor: col.line }]}>
        <Text style={[styles.title, { color: col.ink }]} numberOfLines={2}>{note.title}</Text>
        {note.is_pinned ? (
          <View style={[styles.pin, { backgroundColor: col.chip }]}>
            <Ionicons name="pin" size={12} color={col.ink} />
          </View>
        ) : null}
      </View>

      <View>
        {lines.length === 0 && <Text style={[styles.text, { color: col.ink, opacity: 0.5 }]}>No content yet.</Text>}
        {lines.map((l, i) => {
          if (l.type === 'space') return <View key={i} style={{ height: 6 }} />;
          if (l.type === 'heading') return <Text key={i} style={[styles.heading, { color: col.ink }]} numberOfLines={1}>{l.text}</Text>;
          if (l.type === 'check') {
            return (
              <View key={i} style={styles.row}>
                <Ionicons name={l.done ? 'checkbox' : 'square-outline'} size={14} color={col.ink} style={{ opacity: 0.55, marginTop: 2 }} />
                <Text style={[styles.text, { color: col.ink }, l.done && styles.done]} numberOfLines={1}>{l.text}</Text>
              </View>
            );
          }
          if (l.type === 'bullet') {
            return (
              <View key={i} style={styles.row}>
                <Text style={[styles.text, { color: col.ink, opacity: 0.5 }]}>•</Text>
                <Text style={[styles.text, { color: col.ink }]} numberOfLines={1}>{l.text}</Text>
              </View>
            );
          }
          return <Text key={i} style={[styles.text, { color: col.ink }]} numberOfLines={3}>{l.text}</Text>;
        })}
      </View>

      <View style={styles.foot}>
        {note.category_name ? (
          <Text style={[styles.chip, { backgroundColor: col.chip, color: col.ink }]} numberOfLines={1}>
            {note.category_icon} {note.category_name}
          </Text>
        ) : <View />}
        <Text style={[styles.time, { color: col.ink }]} numberOfLines={1}>{timeAgo(note.updated_at)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 5, borderRadius: 22, padding: 14, marginBottom: 12,
    shadowColor: '#192346', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingBottom: 8, marginBottom: 8, borderBottomWidth: 1 },
  title: { flex: 1, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  pin: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '30deg' }] },
  heading: { fontSize: 13, fontWeight: '700', marginTop: 2, marginBottom: 2 },
  text: { fontSize: 12.5, lineHeight: 18, flexShrink: 1, opacity: 0.85 },
  row: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  done: { textDecorationLine: 'line-through', opacity: 0.5 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 6 },
  chip: { fontSize: 11, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden', flexShrink: 1 },
  time: { fontSize: 10.5, opacity: 0.55, flexShrink: 0 },
});
