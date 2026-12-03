import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackNavigationProp, TabParamList } from '../types/navigation';
import { getFolderPhotos, getFolders, addTagToFolder } from '../services/folderService';
import type { Folder, Photo } from '../services/folderService';
import { CardFolder } from '../components/CardFolder';
import { VoiceButton } from '../components/VoiceButton';
import { VoiceTagReview } from '../components/VoiceTagReview';
import { useVoiceTag } from '../hooks/useVoiceTag';
import { colors } from '../theme';

export function FoldersScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const { params } = useRoute<RouteProp<TabParamList, 'Pastas'>>();
  const simulationId = params?.simulateErrorId;
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedFolderForVoice, setSelectedFolderForVoice] = useState<Folder | null>(null);
  const [folderPhotos, setFolderPhotos] = useState<Photo[] | null>(null);
  const [folderLoadError, setFolderLoadError] = useState(false);
  const voice = useVoiceTag();

  useEffect(() => {
    loadFolders(simulationId !== undefined);
  }, [simulationId]);

  useEffect(() => {
    if (!selectedFolderForVoice) return;
    let active = true;
    getFolderPhotos(selectedFolderForVoice.id, selectedFolderForVoice.name).then((photos) => {
      if (active) setFolderPhotos(photos);
    }).catch(() => {
      if (active) setFolderLoadError(true);
    });
    return () => { active = false; };
  }, [selectedFolderForVoice]);

  async function loadFolders(simulateError = false) {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getFolders(simulateError);
      setFolders(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  }

  function handleOpenFolder(folder: Folder) {
    navigation.navigate('Album', {
      folderId: folder.id,
      folderName: folder.name,
    });
  }

  function openVoiceModalForFolder(folder: Folder) {
    setFolderPhotos(null);
    setFolderLoadError(false);
    setSelectedFolderForVoice(folder);
  }

  function closeVoiceModal() {
    if (voice.busy || voice.listening) return;
    voice.dismiss();
    setSelectedFolderForVoice(null);
  }

  const targetCount = folderPhotos?.length ?? 0;
  const targetLabel = targetCount === 1 ? '1 foto' : `${targetCount} fotos`;

  return (
    <View style={styles.container}>
      <View style={styles.topControlBar}>
        <View>
          <Text style={styles.mainTitle}>Vox Gallery</Text>
          <Text style={styles.subTitle}>Álbuns e Pastas Inteligentes</Text>
        </View>
      </View>

      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1E6091" />
          <Text style={styles.loadingText}>Carregando pastas e fotos do dispositivo...</Text>
        </View>
      )}

      {errorMessage && !loading && (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={42} color="#C53030" style={styles.errorIcon} />
          <Text style={styles.errorTitle}>Ops! Algo deu errado.</Text>
          <Text style={styles.errorMessage}>{errorMessage}</Text>
          <Pressable
            style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
            onPress={() => loadFolders(false)}
          >
            <Text style={styles.retryButtonText}>Tentar Novamente</Text>
          </Pressable>
        </View>
      )}

      {!loading && !errorMessage && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.gridContainer}>
            {folders.map((folder) => (
              <View key={folder.id} style={styles.folderWrapper}>
                <CardFolder
                  title={folder.name}
                  photoCount={folder.photoCount}
                  icon={folder.isNativeAlbum ? 'images-outline' : 'folder-outline'}
                  onPress={() => handleOpenFolder(folder)}
                />
                <Pressable
                  style={styles.micQuickAction}
                  accessibilityRole="button"
                  accessibilityLabel={`Gravar tag para ${folder.name}`}
                  onPress={() => openVoiceModalForFolder(folder)}
                >
                  <Ionicons name="mic-outline" size={18} color={colors.blue} />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {selectedFolderForVoice && (
        <Modal visible transparent animationType="fade" onRequestClose={closeVoiceModal}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
            {voice.transcript !== null && folderPhotos ? (
              <VoiceTagReview
                transcript={voice.transcript}
                error={voice.error}
                saving={voice.busy}
                description={`Aplicar a ${targetLabel} do álbum ${selectedFolderForVoice.name}.`}
                onCancel={closeVoiceModal}
                onConfirm={(name) => voice.confirm(name, async (tag) => {
                  const count = await addTagToFolder(selectedFolderForVoice, tag, folderPhotos);
                  if (!count) throw new Error('Nenhuma foto encontrada.');
                  setSelectedFolderForVoice(null);
                })}
              />
            ) : <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Taguear Pasta em Lote</Text>
            <Text style={styles.modalDesc}>
              Pasta selecionada: <Text style={styles.boldText}>{selectedFolderForVoice?.name}</Text>
            </Text>
            <Text style={styles.modalInstruction}>
              {folderLoadError ? 'Não foi possível carregar as fotos do álbum.'
                : folderPhotos === null ? 'Contando as fotos…'
                : !targetCount ? 'Nenhuma foto encontrada neste álbum.'
                : voice.listening ? 'Fale o nome da tag e toque no botão para parar.'
                : `A tag será aplicada a ${targetLabel} após a revisão.`}
            </Text>

            <View style={styles.voiceBtnContainer}>
              <VoiceButton
                title="Gravar Tag p/ a Pasta"
                isListening={voice.listening}
                disabled={!targetCount}
                busy={voice.busy}
                onPress={voice.toggle}
              />
            </View>

            <Pressable
              style={styles.modalCloseBtn}
              onPress={closeVoiceModal}
              disabled={voice.listening || voice.busy}
            >
              <Text style={styles.modalCloseText}>Fechar</Text>
            </Pressable>
            </View>}
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F2942',
  },
  subTitle: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#4A5568',
    fontWeight: '500',
  },
  errorIcon: {
    marginBottom: 8,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E53E3E',
    marginBottom: 6,
  },
  errorMessage: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#1E6091',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonPressed: {
    backgroundColor: '#184E77',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  folderWrapper: {
    width: '48%',
    position: 'relative',
  },
  micQuickAction: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EBF8FF',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BEE3F8',
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.blueDark,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 6,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#1E6091',
  },
  modalInstruction: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 16,
  },
  voiceBtnContainer: {
    width: '100%',
    marginBottom: 12,
  },
  modalCloseBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  modalCloseText: {
    color: '#718096',
    fontSize: 13,
    fontWeight: '600',
  },
});
