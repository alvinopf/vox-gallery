import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View, Text, StyleSheet, Pressable } from 'react-native';
import { PhotoGrid } from '../components/PhotoGrid';
import { TagBadge } from '../components/TagBadge';
import { matchTags, TagPager, TagSearch } from '../components/TagPager';
import { filterPhotosByTags, getAllPhotos } from '../services/folderService';
import type { Photo } from '../services/folderService';
import type { RootStackNavigationProp } from '../types/navigation';
import { colors } from '../theme';

export function FilterScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const [allPhotos, setAllPhotos] = useState<Photo[] | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [withoutTags, setWithoutTags] = useState(false);
  const [query, setQuery] = useState('');
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoadError(false);

    getAllPhotos().then((photos) => {
      if (!active) return;
      const available = new Set(photos.flatMap((photo) => photo.tags));
      setAllPhotos(photos);
      setSelectedTags((current) => current.filter((tag) => available.has(tag)));
    }).catch(() => {
      if (active) setLoadError(true);
    });

    return () => { active = false; };
  }, [retry]));

  function toggleTag(tag: string) {
    setWithoutTags(false);
    setSelectedTags((current) => current.includes(tag)
      ? current.filter((name) => name !== tag)
      : [...current, tag]);
  }

  const availableTags = [...new Set((allPhotos ?? []).flatMap((photo) => photo.tags))];
  const visibleTags = matchTags(availableTags, query);
  const filteredPhotos = filterPhotosByTags(allPhotos ?? [], selectedTags, withoutTags);

  return (
    <View style={styles.container}>
      <View style={styles.filterCard}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Filtrar por tags</Text>
          {(selectedTags.length > 0 || withoutTags || !!query) && (
            <Pressable accessibilityRole="button" onPress={() => {
              setSelectedTags([]);
              setWithoutTags(false);
              setQuery('');
            }} style={styles.button}>
              <Text style={styles.clearBtnText}>Limpar</Text>
            </Pressable>
          )}
        </View>
        {!!allPhotos && !loadError && (
          <>
            <TagSearch value={query} onChange={setQuery} />
            <TagPager
              key={query}
              tags={visibleTags}
              emptyMessage={query.trim() ? 'Nenhuma tag encontrada.' : 'Nenhuma tag nas fotos.'}
              renderTag={(tag) => <TagBadge compact name={tag} selected={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />}
            />
            <View style={styles.filterHeader}>
              <TagBadge name="Sem tags" selected={withoutTags} onPress={() => {
                setWithoutTags(!withoutTags);
                setSelectedTags([]);
              }} />
              {withoutTags && filteredPhotos.length > 0 && (
                <Pressable accessibilityRole="button" onPress={() => navigation.navigate('UntaggedPhotos')} style={styles.button}>
                  <Text style={styles.clearBtnText}>Selecionar fotos</Text>
                </Pressable>
              )}
            </View>
          </>
        )}
        {allPhotos && !loadError && (
          <Text style={styles.resultCount}>{filteredPhotos.length === 1 ? '1 foto' : `${filteredPhotos.length} fotos`}</Text>
        )}
      </View>

      {loadError ? (
        <View style={styles.message}>
          <Ionicons name="alert-circle-outline" size={25} color={colors.blue} />
          <Text style={styles.resultCount}>Não foi possível carregar as fotos.</Text>
          <Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} style={styles.button}>
            <Text style={styles.clearBtnText}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : allPhotos ? (
        <PhotoGrid
          photos={filteredPhotos}
          onOpen={(photo) => navigation.navigate('Swipe', {
            initialPhotoId: photo.id,
            folderName: 'Resultados',
            filterTags: selectedTags,
            withoutTags,
          })}
          emptyMessage={withoutTags ? 'Nenhuma foto sem tags.' : 'Nenhuma foto encontrada com as tags selecionadas.'}
        />
      ) : <ActivityIndicator style={styles.message} size="large" color={colors.blue} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 38,
  },
  filterTitle: {
    color: colors.blueDark,
    fontSize: 16,
    fontWeight: '700',
  },
  button: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  clearBtnText: {
    color: colors.blue,
    fontWeight: '700',
    fontSize: 13,
  },
  resultCount: {
    color: '#475569',
    fontSize: 13,
    marginVertical: 4,
  },
  message: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});
