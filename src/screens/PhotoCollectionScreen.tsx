import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhotoGrid } from '../components/PhotoGrid';
import { PhotoTagEditor } from '../components/PhotoTagEditor';
import { changePhotoTags, getAllPhotos, getFolderPhotos } from '../services/folderService';
import type { Photo } from '../services/folderService';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Album'>
  | NativeStackScreenProps<RootStackParamList, 'AssignTag'>;

export function PhotoCollectionScreen({ navigation, route }: Props) {
  const folder = route.name === 'Album' ? route.params : undefined;
  const tagName = route.name === 'AssignTag' ? route.params.tagName : undefined;
  const folderId = folder?.folderId;
  const folderName = folder?.folderName;
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoadError(false);
    const request = folderId !== undefined && folderName !== undefined ? getFolderPhotos(folderId, folderName) : getAllPhotos();
    request.then((items) => {
      if (active) setPhotos(items);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [folderId, folderName, retry]));

  usePreventRemove(saving, () => {});

  const isAssigning = tagName !== undefined;
  const isSelecting = selecting || isAssigning;
  const selectedPhotos = (photos ?? []).filter((photo) => selection.has(photo.id) && (!tagName || !photo.tags.includes(tagName)));

  function togglePhoto(id: string) {
    setSelection((current) => {
      const updated = new Set(current);
      if (updated.has(id)) updated.delete(id);
      else updated.add(id);
      return updated;
    });
  }

  function startSelection(id: string) {
    setSelection(new Set([id]));
    setSelecting(true);
  }

  function cancelSelection() {
    setSelection(new Set());
    setSelecting(false);
  }

  function openPhoto(photo: Photo) {
    if (folder) navigation.navigate('Swipe', { ...folder, initialPhotoId: photo.id });
  }

  async function applyTag() {
    if (!tagName || saving || !selectedPhotos.length) return;
    setSaving(true);
    try {
      const updated = await changePhotoTags(selectedPhotos, [tagName]);
      setSelection(new Set());
      setPhotos((current) => current?.map((photo) => ({ ...photo, tags: updated[photo.id] ?? photo.tags })) ?? null);
      Alert.alert('Tag aplicada', selectedPhotos.length === 1
        ? 'A tag foi salva em 1 foto.'
        : `A tag foi salva em ${selectedPhotos.length} fotos.`);
    } catch {
      Alert.alert('Erro ao salvar', 'Não foi possível aplicar a tag. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView edges={['bottom']} style={styles.container}>
      <View style={styles.toolbar}>
        <View style={styles.toolbarText}>
          <Text style={styles.title} numberOfLines={1}>{isAssigning ? tagName : 'Fotos do álbum'}</Text>
          <Text style={styles.caption}>
            {isAssigning
              ? 'Toque nas fotos para aplicar esta tag.'
              : photos && `${photos.length} ${photos.length === 1 ? 'foto' : 'fotos'}`}
          </Text>
        </View>
        {!isAssigning && !!photos?.length && (
          <Pressable
            accessibilityRole="button"
            onPress={selecting ? cancelSelection : () => setSelecting(true)}
            style={styles.textButton}
          >
            <Ionicons name={selecting ? 'close-outline' : 'checkbox-outline'} size={19} color="#1E6091" />
            <Text style={styles.textButtonLabel}>{selecting ? 'Cancelar' : 'Selecionar'}</Text>
          </Pressable>
        )}
      </View>

      {loadError ? (
        <View style={styles.message}>
          <Text style={styles.caption}>Não foi possível carregar as fotos.</Text>
          <Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : photos ? (
        <PhotoGrid
          photos={photos}
          selectedIds={selection}
          assignedTag={tagName}
          selectionDisabled={saving}
          onSelect={isSelecting ? togglePhoto : undefined}
          onOpen={isSelecting ? undefined : openPhoto}
          onStartSelection={isSelecting ? undefined : startSelection}
        />
      ) : <ActivityIndicator style={styles.message} size="large" color="#1E6091" />}

      {isSelecting && photos && !loadError && (
        <View style={styles.actions}>
          <Text style={styles.caption}>{selectedPhotos.length === 1 ? '1 selecionada' : `${selectedPhotos.length} selecionadas`}</Text>
          <Pressable
            accessibilityRole="button"
            disabled={saving || selectedPhotos.length === 0}
            onPress={isAssigning ? applyTag : () => setEditing(true)}
            style={[styles.primaryButton, (saving || selectedPhotos.length === 0) && styles.disabled]}
          >
            <Ionicons name={isAssigning ? 'pricetag-outline' : 'create-outline'} size={19} color="#FFFFFF" />
            <Text style={styles.primaryLabel}>{saving ? 'Salvando…' : isAssigning ? 'Aplicar tag' : 'Editar tags'}</Text>
          </Pressable>
        </View>
      )}

      {editing && (
        <PhotoTagEditor
          photos={selectedPhotos}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setPhotos((current) => current?.map((photo) => ({ ...photo, tags: updated[photo.id] ?? photo.tags })) ?? null);
            setEditing(false);
            cancelSelection();
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  toolbarText: { flex: 1 },
  title: { color: '#0F2942', fontSize: 17, fontWeight: '700' },
  caption: { color: '#475569', fontSize: 13 },
  textButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 6 },
  textButtonLabel: { color: '#1E6091', fontWeight: '700' },
  message: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#CBD5E0',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#1E6091',
  },
  primaryLabel: { color: '#FFFFFF', fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
