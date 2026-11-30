import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { subscribeToast } from '../lib/toast';
import { C } from '../lib/theme';

export default function Toast() {
  const [message, setMessage] = useState(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const insets = useSafeAreaInsets();

  useEffect(() => {
    let timer;
    const unsubscribe = subscribeToast(msg => {
      setMessage(msg);
      clearTimeout(timer);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => setMessage(null));
      }, 2200);
    });
    return () => { unsubscribe(); clearTimeout(timer); };
  }, [opacity]);

  if (!message) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.toast, { opacity, bottom: insets.bottom + 100 }]}>
      <Ionicons name="checkmark-circle" size={18} color="#6EE7A0" />
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: C.ink, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 14,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  text: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
