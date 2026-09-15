import { StyleSheet, View, Text, Modal, Pressable, ScrollView, type ViewStyle } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import type { ReactNode } from 'react';
import { X } from 'lucide-react-native';

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  style?: ViewStyle;
}

/**
 * Bottom-sheet style modal. Uses `presentationStyle="pageSheet"` on iOS
 * for native feel and falls back to a full-screen slide on Android/web.
 */
export function Sheet({ visible, onClose, title, children, style }: SheetProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} transparent={false}>
      <View style={[styles.overlay, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
          {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
          >
            <X size={22} color={colors.textSecondary} />
          </Pressable>
        </View>
        <ScrollView style={[styles.content, style]} contentContainerStyle={{ paddingBottom: spacing.xxl }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.base,
    paddingHorizontal: spacing.base,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    opacity: 0.35,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.subheading,
    fontWeight: '700',
  },
  closeBtn: {
    position: 'absolute',
    right: spacing.base,
    top: spacing.base,
    padding: spacing.xs,
  },
  content: {
    flex: 1,
    padding: spacing.base,
  },
});
