import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhotoGrid } from '../components/PhotoGrid';
import { PhotoTagEditor } from '../components/PhotoTagEditor';
import { changePhotoTags, filterPhotosByTags, getAllPhotos, getFolderPhotos, getMediaFolders } from '../services/folderService';
import type { Folder, Photo } from '../services/folderService';
import { colors } from '../theme';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Album'>
  | NativeStackScreenProps<RootStackParamList, 'AssignTag'>
  | NativeStackScreenProps<RootStackParamList, 'UntaggedPhotos'>;

export function PhotoCollectionScreen({ navigation, route }: Props) {
  const folder = route.name === 'Album' ? route.params : undefined;
  const tagName = route.name === 'AssignTag' ? route.params.tagName : undefined;
  const untagged = route.name === 'UntaggedPhotos';
  const [album, setAlbum] = useState<Folder>();
  const [albums, setAlbums] = useState<Folder[]>();
  const [showAlbums, setShowAlbums] = useState(false);
  const [albumError, setAlbumError] = useState(false);
  const folderId = folder?.folderId ?? album?.id;
  const folderName = folder?.folderName ?? album?.name;
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selection, setSelection] = useState<Map<string, Photo>>(new Map());
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoadError(false);
    const request = folderId !== undefined && folderName !== undefined ? getFolderPhotos(folderId, folderName) : getAllPhotos();
    request.then((items) => {
      if (active) setPhotos(untagged ? filterPhotosByTags(items, [], true) : items);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [folderId, folderName, retry, untagged]));

  usePreventRemove(saving, () => {});

  const isAssigning = tagName !== undefined;
  const isSelecting = selecting || isAssigning || untagged;
  const visiblePhotos = useMemo(() => new Map(photos?.map((photo) => [photo.id, photo])), [photos]);
  const selectedIds = useMemo(() => new Set(selection.keys()), [selection]);
  const selectedPhotos = [...selection.values()].map((photo) => visiblePhotos.get(photo.id) ?? photo)
    .filter((photo) => !tagName || !photo.tags.includes(tagName));

  function togglePhoto(id: string) {
    const photo = visiblePhotos.get(id);
    if (!photo) return;
    setSelection((current) => {
      const updated = new Map(current);
      if (updated.has(id)) updated.delete(id);
      else updated.set(id, photo);
      return updated;
    });
  }

  function startSelection(id: string) {
    const photo = visiblePhotos.get(id);
    if (!photo) return;
    setSelection(new Map([[id, photo]]));
    setSelecting(true);
  }

  function cancelSelection() {
    setSelection(new Map());
    setSelecting(false);
  }

  function openPhoto(photo: Photo) {
    if (folder) navigation.navigate('Swipe', { ...folder, initialPhotoId: photo.id });
  }

  async function openAlbumPicker() {
    setShowAlbums(true);
    if (albums) return;
    setAlbumError(false);
    try {
      setAlbums(await getMediaFolders());
    } catch {
      setAlbumError(true);
    }
  }

  function chooseAlbum(next?: Folder) {
    setShowAlbums(false);
    if (album?.id === next?.id) return;
    setPhotos(null);
    setAlbum(next);
  }

  async function applyTag() {
    if (!tagName || saving || !selectedPhotos.length) return;
    setSaving(true);
    try {
      const updated = await changePhotoTags(selectedPhotos, [tagName]);
      setSelection(new Map());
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
          <Text style={styles.title} numberOfLines={1}>{isAssigning ? tagName : untagged ? 'Escolha as fotos para etiquetar' : 'Fotos do álbum'}</Text>
          <Text style={styles.caption}>
            {isAssigning
              ? 'Toque nas fotos para aplicar esta tag.'
              : photos && `${photos.length} ${photos.length === 1 ? 'foto' : 'fotos'}`}
          </Text>
        </View>
        {isAssigning && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Filtrar por álbum. ${album?.name ?? 'Todos os álbuns'}`} disabled={saving} onPress={openAlbumPicker} style={styles.textButton}>
            <Ionicons name="albums-outline" size={18} color={colors.blue} />
            <Text numberOfLines={1} style={styles.textButtonLabel}>Álbum</Text>
          </Pressable>
        )}
        {!isAssigning && !untagged && !!photos?.length && (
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
      {isAssigning && <Text numberOfLines={1} style={styles.albumCaption}>{album?.name ?? 'Todos os álbuns'}</Text>}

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
          selectedIds={selectedIds}
          assignedTag={tagName}
          selectionDisabled={saving}
          onSelect={isSelecting ? togglePhoto : undefined}
          onOpen={isSelecting ? undefined : openPhoto}
          onStartSelection={isSelecting ? undefined : startSelection}
          emptyMessage={untagged ? 'Nenhuma foto sem tags.' : 'Nenhuma foto encontrada.'}
        />
      ) : <ActivityIndicator style={styles.message} size="large" color={colors.blue} />}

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
            setPhotos((current) => {
              if (!current) return null;
              const refreshed = current.map((photo) => ({ ...photo, tags: updated[photo.id] ?? photo.tags }));
              return untagged ? filterPhotosByTags(refreshed, [], true) : refreshed;
            });
            setEditing(false);
            cancelSelection();
          }}
        />
      )}
      {showAlbums && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setShowAlbums(false)}>
          <View style={styles.overlay}>
            <View style={styles.albumPicker} accessibilityViewIsModal>
              <View style={styles.albumHeading}>
                <Text style={styles.title}>Filtrar por álbum</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setShowAlbums(false)} style={styles.textButton}>
                  <Ionicons name="close-outline" size={24} color={colors.blue} />
                </Pressable>
              </View>
              <ScrollView>
                {[undefined, ...(albums ?? [])].map((option) => {
                  const active = album?.id === option?.id;
                  return (
                    <Pressable
                      key={option?.id ?? 'all'}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => chooseAlbum(option)}
                      style={[styles.albumOption, active && styles.albumActive]}
                    >
                      <Text style={styles.albumName}>{option?.name ?? 'Todos os álbuns'}</Text>
                      {active && <Ionicons name="checkmark" size={20} color={colors.blue} />}
                    </Pressable>
                  );
                })}
                {albumError ? (
                  <Pressable accessibilityRole="button" onPress={openAlbumPicker} style={styles.textButton}>
                    <Text style={styles.textButtonLabel}>Tentar carregar álbuns novamente</Text>
                  </Pressable>
                ) : !albums && <ActivityIndicator color={colors.blue} style={styles.albumLoading} />}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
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
  textButtonLabel: { color: colors.blue, fontWeight: '700' },
  albumCaption: { paddingHorizontal: 14, paddingBottom: 8, color: colors.blueDark, backgroundColor: colors.white },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 20 },
  albumPicker: { alignSelf: 'center', width: '100%', maxWidth: 450, maxHeight: '75%', padding: 14, borderRadius: 16, backgroundColor: colors.white },
  albumHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  albumOption: { flexDirection: 'row', alignItems: 'center', minHeight: 46, gap: 8, paddingHorizontal: 10, borderRadius: 8 },
  albumActive: { backgroundColor: colors.blueLight },
  albumName: { flex: 1, color: colors.blueDark, fontSize: 14 },
  albumLoading: { margin: 12 },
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
    backgroundColor: colors.blue,
  },
  primaryLabel: { color: '#FFFFFF', fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
