import { StyleSheet, View, Text, Modal, Pressable, type ViewStyle } from 'react-native';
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

export function Sheet({ visible, onClose, title, children, style }: SheetProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={styles.handle} />
          {title && (
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          )}
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={22} color={colors.textSecondary} />
          </Pressable>
        </View>
        <View style={[styles.content, style]}>{children}</View>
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
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128,128,128,0.3)',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.subheading,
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
