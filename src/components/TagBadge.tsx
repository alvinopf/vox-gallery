import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Text, StyleSheet, Pressable, View } from 'react-native';

interface TagBadgeProps {
  name: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
}

export function TagBadge({ name, selected = false, onPress, onRemove }: TagBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        selected ? styles.badgeSelected : styles.badgeDefault,
      ]}
    >
      <Pressable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} disabled={!onPress}>
        <Text style={[styles.text, selected ? styles.textSelected : styles.textDefault]}>{name}</Text>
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
    backgroundColor: '#E6EFF6',
  },
  badgeSelected: {
    backgroundColor: '#1E6091',
  },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
  textDefault: {
    color: '#0F2942',
  },
  textSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  removeBtn: {
    marginLeft: 6,
  },
});
