import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FlatList, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { Photo } from '../services/folderService';

type PhotoGridProps = {
  photos: Photo[];
  selectedIds?: ReadonlySet<string>;
  onSelect?: (id: string) => void;
  onOpen?: (photo: Photo) => void;
  onStartSelection?: (id: string) => void;
  assignedTag?: string;
  selectionDisabled?: boolean;
  emptyMessage?: string;
};

const gap = 3;

export function PhotoGrid({
  photos,
  selectedIds,
  onSelect,
  onOpen,
  onStartSelection,
  assignedTag,
  selectionDisabled = false,
  emptyMessage = 'Nenhuma foto encontrada.',
}: PhotoGridProps) {
  const { width } = useWindowDimensions();
  const columns = width >= 600 ? 4 : 3;
  const size = Math.floor((width - gap * (columns - 1)) / columns);

  return (
    <FlatList
      key={columns}
      data={photos}
      numColumns={columns}
      keyExtractor={(photo) => photo.id}
      contentContainerStyle={styles.content}
      columnWrapperStyle={styles.row}
      ListEmptyComponent={<Text style={styles.empty}>{emptyMessage}</Text>}
      renderItem={({ item }) => {
        const assigned = assignedTag !== undefined && item.tags.includes(assignedTag);
        const selected = selectedIds?.has(item.id) ?? false;

        return (
          <Pressable
            accessibilityRole={onSelect ? 'checkbox' : 'button'}
            accessibilityLabel={assigned ? `${item.title}, já tem esta tag` : item.title}
            accessibilityState={onSelect ? { checked: selected || assigned, disabled: assigned || selectionDisabled } : undefined}
            disabled={assigned || selectionDisabled}
            onPress={() => onSelect ? onSelect(item.id) : onOpen?.(item)}
            onLongPress={onStartSelection ? () => onStartSelection(item.id) : undefined}
            style={[styles.tile, { width: size, height: size }]}
          >
            <Image source={{ uri: item.uri }} style={styles.image} resizeMode="cover" />
            {(onSelect || assigned) && (
              <View style={[styles.indicator, selected && styles.selected, assigned && styles.assigned]}>
                <Ionicons name={selected || assigned ? 'checkmark' : 'ellipse-outline'} size={17} color="#FFFFFF" />
              </View>
            )}
            {selected && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.outline]} />}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 12,
  },
  row: {
    gap,
    marginBottom: gap,
  },
  tile: {
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  indicator: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 25,
    height: 25,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 41, 66, 0.8)',
  },
  selected: {
    backgroundColor: '#1E6091',
  },
  assigned: {
    backgroundColor: '#475569',
  },
  outline: {
    borderColor: '#1E6091',
    borderWidth: 3,
  },
  empty: {
    padding: 32,
    textAlign: 'center',
    color: '#475569',
    fontSize: 15,
  },
});
