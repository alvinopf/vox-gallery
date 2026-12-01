import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, usePreventRemove, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhotoTagEditor } from '../components/PhotoTagEditor';
import { TagBadge } from '../components/TagBadge';
import { VoiceButton } from '../components/VoiceButton';
import { changePhotoTags, filterPhotosByTags, getAllPhotos, getFolderPhotos } from '../services/folderService';
import type { Photo } from '../services/folderService';
import { startRecording, stopRecordingAndTranscribe } from '../services/voiceService';
import type { SwipeScreenRouteProp } from '../types/navigation';

export function SwipeScreen() {
  const { params } = useRoute<SwipeScreenRouteProp>();
  const { folderId, folderName, filterTags, initialPhotoId } = params;
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const gallery = useRef<FlatList<Photo>>(null);
  const initialIndex = useRef(0);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [processingVoice, setProcessingVoice] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoadError(false);

    const request = folderId === undefined
      ? getAllPhotos().then((items) => filterPhotosByTags(items, filterTags ?? []))
      : getFolderPhotos(folderId, folderName);
    request.then((items) => {
      if (!active) return;
      initialIndex.current = Math.max(0, items.findIndex((photo) => photo.id === initialPhotoId));
      setCurrentIndex(initialIndex.current);
      setPhotos(items);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [folderId, folderName, filterTags, initialPhotoId, retry]);

  const currentPhoto = photos?.[currentIndex];
  const voiceInProgress = isListening || processingVoice;

  usePreventRemove(voiceInProgress, () => {
    Alert.alert('Gravação de tag', 'Finalize a gravação antes de sair da foto.');
  });

  function goToPhoto(index: number) {
    if (!photos || index < 0 || index >= photos.length || voiceInProgress) return;
    gallery.current?.scrollToIndex({ index, animated: true });
  }

  function handleSwipe(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!photos?.length) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(Math.max(0, Math.min(index, photos.length - 1)));
  }

  function refreshTags(updated: Record<string, string[]>) {
    setPhotos((current) => current?.map((photo) => ({ ...photo, tags: updated[photo.id] ?? photo.tags })) ?? null);
  }

  async function handleToggleVoiceTag() {
    if (!currentPhoto || processingVoice) return;

    setProcessingVoice(true);
    try {
      if (isListening) {
        const recognizedTag = await stopRecordingAndTranscribe();
        refreshTags(await changePhotoTags([currentPhoto], [recognizedTag]));
        Alert.alert('Tag de voz salva', `Etiqueta "${recognizedTag}" aplicada à foto.`);
      } else {
        await startRecording();
      }
      setIsListening(!isListening);
    } catch (error) {
      setIsListening(false);
      Alert.alert(
        isListening ? 'Reconhecimento de voz' : 'Microfone',
        error instanceof Error ? error.message : 'Não foi possível processar a gravação.',
      );
    } finally {
      setProcessingVoice(false);
    }
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => navigation.goBack()} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={25} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>{folderName}</Text>
        <Text style={styles.counterText}>{photos?.length ? `${currentIndex + 1}/${photos.length}` : ''}</Text>
      </View>

      {loadError ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Não foi possível carregar as fotos.</Text>
          <Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} style={styles.manualBtn}>
            <Text style={styles.manualBtnText}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : photos === null ? (
        <ActivityIndicator style={styles.emptyContainer} size="large" color="#FFFFFF" />
      ) : currentPhoto ? (
        <>
          <View style={styles.viewer}>
            <FlatList
              ref={gallery}
              style={styles.viewer}
              data={photos}
              horizontal
              pagingEnabled
              scrollEnabled={!voiceInProgress}
              scrollEventThrottle={32}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(photo) => photo.id}
              initialScrollIndex={initialIndex.current}
              initialNumToRender={3}
              maxToRenderPerBatch={3}
              windowSize={5}
              getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
              onScroll={handleSwipe}
              renderItem={({ item }) => (
                <View style={[styles.imageCard, { width }]}>
                  <Image source={{ uri: item.uri }} style={styles.photo} accessibilityLabel={item.title} />
                </View>
              )}
            />
          </View>
          <View style={styles.details}>
            <View style={styles.navRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Foto anterior"
                style={[styles.iconButton, (currentIndex === 0 || voiceInProgress) && styles.disabled]}
                disabled={currentIndex === 0 || voiceInProgress}
                onPress={() => goToPhoto(currentIndex - 1)}
              >
                <Ionicons name="chevron-back" size={23} color="#FFFFFF" />
              </Pressable>
              <View style={styles.photoInfo}>
                <Text numberOfLines={1} style={styles.photoTitle}>{currentPhoto.title}</Text>
                <Text numberOfLines={1} style={styles.photoMeta}>
                  {currentPhoto.date}{currentPhoto.location ? ` · ${currentPhoto.location}` : ''}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Próxima foto"
                style={[styles.iconButton, (currentIndex === photos.length - 1 || voiceInProgress) && styles.disabled]}
                disabled={currentIndex === photos.length - 1 || voiceInProgress}
                onPress={() => goToPhoto(currentIndex + 1)}
              >
                <Ionicons name="chevron-forward" size={23} color="#FFFFFF" />
              </Pressable>
            </View>
            {currentPhoto.tags.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tagsScroll}>
                {currentPhoto.tags.map((tag) => <TagBadge key={tag} name={tag} />)}
              </ScrollView>
            )}
            <View style={styles.actionsBox}>
              <Pressable
                accessibilityRole="button"
                style={[styles.manualBtn, voiceInProgress && styles.disabled]}
                onPress={() => setEditing(true)}
                disabled={voiceInProgress}
              >
                <Ionicons name="create-outline" size={19} color="#FFFFFF" />
                <Text style={styles.manualBtnText}>Editar tags</Text>
              </Pressable>
              <View style={styles.voiceAction}>
                <VoiceButton
                  title="Gravar tag"
                  isListening={isListening}
                  disabled={processingVoice}
                  onPress={handleToggleVoiceTag}
                />
              </View>
            </View>
          </View>
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhuma foto encontrada.</Text>
        </View>
      )}

      {editing && currentPhoto && (
        <PhotoTagEditor
          photos={[currentPhoto]}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            refreshTags(updated);
            setEditing(false);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F2942',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  counterText: {
    color: '#CBD5E0',
    fontSize: 13,
    fontWeight: '600',
    minWidth: 44,
    textAlign: 'center',
  },
  viewer: {
    flex: 1,
  },
  imageCard: {
    height: '100%',
    backgroundColor: '#091D2F',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  details: {
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  photoInfo: {
    flex: 1,
    alignItems: 'center',
  },
  photoTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  photoMeta: {
    color: '#CBD5E0',
    fontSize: 12,
    marginTop: 2,
  },
  disabled: {
    opacity: 0.4,
  },
  tagsScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  actionsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  voiceAction: {
    flex: 1,
  },
  manualBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  manualBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: '#CBD5E0',
    fontSize: 16,
  },
});
