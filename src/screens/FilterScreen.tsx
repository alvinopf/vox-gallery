import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { PhotoGrid } from '../components/PhotoGrid';
import { TagBadge } from '../components/TagBadge';
import { filterPhotosByTags, getAllPhotos } from '../services/folderService';
import type { Photo } from '../services/folderService';
import type { RootStackNavigationProp } from '../types/navigation';

export function FilterScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const [allPhotos, setAllPhotos] = useState<Photo[] | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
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
    setSelectedTags((current) => current.includes(tag)
      ? current.filter((name) => name !== tag)
      : [...current, tag]);
  }

  const availableTags = [...new Set((allPhotos ?? []).flatMap((photo) => photo.tags))];
  const filteredPhotos = filterPhotosByTags(allPhotos ?? [], selectedTags);

  return (
    <View style={styles.container}>
      <View style={styles.filterCard}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Filtrar por tags</Text>
          {selectedTags.length > 0 && (
            <Pressable accessibilityRole="button" onPress={() => setSelectedTags([])} style={styles.button}>
              <Text style={styles.clearBtnText}>Limpar</Text>
            </Pressable>
          )}
        </View>
        {availableTags.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tags}>
            {availableTags.map((tag) => (
              <TagBadge key={tag} name={tag} selected={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />
            ))}
          </ScrollView>
        )}
        {allPhotos && !loadError && (
          <Text style={styles.resultCount}>{filteredPhotos.length === 1 ? '1 foto' : `${filteredPhotos.length} fotos`}</Text>
        )}
      </View>

      {loadError ? (
        <View style={styles.message}>
          <Ionicons name="alert-circle-outline" size={25} color="#1E6091" />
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
          })}
          emptyMessage="Nenhuma foto encontrada com as tags selecionadas."
        />
      ) : <ActivityIndicator style={styles.message} size="large" color="#1E6091" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F9',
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
    color: '#0F2942',
    fontSize: 16,
    fontWeight: '700',
  },
  button: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  clearBtnText: {
    color: '#1E6091',
    fontWeight: '700',
    fontSize: 13,
  },
  tags: {
    alignItems: 'center',
    gap: 8,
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
