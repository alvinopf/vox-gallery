import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';
import { colors } from '../theme';

interface TagBadgeProps {
  name: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  compact?: boolean;
}

export function TagBadge({ name, selected = false, onPress, onRemove, compact = false }: TagBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        selected ? styles.badgeSelected : styles.badgeDefault,
        compact && styles.compact,
      ]}
    >
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={name}
        accessibilityState={onPress ? { selected } : undefined}
        onPress={onPress}
        disabled={!onPress}
        style={compact && styles.compactLabel}
      >
        <Text numberOfLines={compact ? 2 : undefined} style={[styles.text, compact && styles.compactText, selected ? styles.textSelected : styles.textDefault]}>{name}</Text>
      </Pressable>
      {onRemove && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Remover tag ${name}`} onPress={onRemove} hitSlop={8} style={styles.removeBtn}>
          <Ionicons name="close" size={16} color={selected ? '#FFFFFF' : '#0F2942'} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  badgeDefault: {
    backgroundColor: colors.blueLight,
  },
  badgeSelected: {
    backgroundColor: colors.blue,
  },
  compact: { minHeight: 40, paddingVertical: 4, paddingHorizontal: 7 },
  compactLabel: { flex: 1, minWidth: 0 },
  compactText: { fontSize: 12, lineHeight: 14 },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
  textDefault: {
    color: colors.blueDark,
  },
  textSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  removeBtn: {
    marginLeft: 6,
  },
});
