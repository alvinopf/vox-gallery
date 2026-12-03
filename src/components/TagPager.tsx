import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useRef, useState } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

const pageSize = 15;

export function matchTags(tags: string[], query: string) {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const search = normalize(query.trim());
  return tags.filter((tag) => normalize(tag).includes(search));
}

export function TagSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.search}>
      <Ionicons name="search-outline" color={colors.blue} size={18} />
      <TextInput
        accessibilityLabel="Buscar tags pelo nome"
        placeholder="Buscar tags"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChange}
        style={styles.input}
      />
      {!!value && (
        <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca de tags" onPress={() => onChange('')} style={styles.arrow}>
          <Ionicons name="close-outline" color={colors.blue} size={20} />
        </Pressable>
      )}
    </View>
  );
}

export function TagPager({ tags, renderTag, emptyMessage }: {
  tags: string[];
  renderTag: (tag: string) => ReactNode;
  emptyMessage: string;
}) {
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const pageCount = Math.ceil(tags.length / pageSize);
  const currentPage = Math.min(page, Math.max(0, pageCount - 1));

  function goTo(target: number) {
    scroll.current?.scrollTo({ x: width * target, animated: true });
    setPage(target);
  }

  if (!tags.length) return <Text style={styles.hint}>{emptyMessage}</Text>;

  return (
    <View onLayout={(event) => {
      const nextWidth = event.nativeEvent.layout.width;
      if (nextWidth !== width) {
        setWidth(nextWidth);
        setPage(0);
      }
    }}>
      {width > 0 && (
        <ScrollView
          key={width}
          ref={scroll}
          horizontal
          pagingEnabled
          scrollEnabled={pageCount > 1}
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setPage(Math.max(0, Math.min(index, pageCount - 1)));
          }}
        >
          {Array.from({ length: pageCount }, (_, index) => (
            <View key={index} style={[styles.page, { width }]}>
              {tags.slice(index * pageSize, (index + 1) * pageSize).map((tag) => (
                <View key={tag} style={{ width: Math.floor((width - 12) / 3) }}>{renderTag(tag)}</View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
      {pageCount > 1 && (
        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Página anterior de tags" disabled={currentPage === 0} onPress={() => goTo(currentPage - 1)} style={styles.arrow}>
            <Ionicons name="chevron-back" color={currentPage === 0 ? colors.border : colors.blue} size={19} />
          </Pressable>
          <Text style={styles.hint}>{currentPage + 1} de {pageCount}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Próxima página de tags" disabled={currentPage === pageCount - 1} onPress={() => goTo(currentPage + 1)} style={styles.arrow}>
            <Ionicons name="chevron-forward" color={currentPage === pageCount - 1 ? colors.border : colors.blue} size={19} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, minHeight: 44,
    backgroundColor: colors.background, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
  },
  input: { flex: 1, color: colors.blueDark, minHeight: 42, paddingVertical: 4 },
  page: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  arrow: { minWidth: 36, minHeight: 36, justifyContent: 'center', alignItems: 'center' },
  hint: { color: colors.muted, fontSize: 12 },
});
