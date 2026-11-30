import { Pressable, StyleSheet, Text } from 'react-native';
import { C } from '../lib/theme';

/** Rounded filter / choice pill. */
export default function Chip({ label, count, active, onPress, onLongPress, style, testID }) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [styles.chip, active && styles.active, pressed && { opacity: 0.8 }, style]}
    >
      <Text style={[styles.label, active && styles.activeLabel]} numberOfLines={1}>
        {label}
        {count != null ? <Text style={[styles.count, active && styles.activeLabel]}>  {count}</Text> : null}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center',
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.line,
  },
  active: { backgroundColor: C.ink, borderColor: C.ink },
  label: { fontSize: 14, fontWeight: '600', color: C.ink2 },
  activeLabel: { color: '#fff' },
  count: { fontSize: 13, fontWeight: '500', color: C.ink3 },
});
