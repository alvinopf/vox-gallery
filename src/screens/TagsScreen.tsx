import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Alert, View, Text, StyleSheet, Pressable, ScrollView, TextInput, Modal } from 'react-native';
import { createCatalogTag, deleteCatalogTag, getCatalogTags, renameCatalogTag } from '../services/folderService';
import type { RootStackNavigationProp } from '../types/navigation';
import { colors } from '../theme';

export function TagsScreen() {
  const navigation = useNavigation<RootStackNavigationProp>();
  const [tags, setTags] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [newTagText, setNewTagText] = useState<string>('');
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    getCatalogTags().then((catalog) => {
      if (active) setTags(catalog);
    }).catch(() => {
      if (active) Alert.alert('Erro ao carregar', 'Não foi possível carregar as tags.');
    });
    return () => { active = false; };
  }, []));

  function openTagEditor(tag: string | null) {
    setFormError('');
    setEditingTag(tag);
    setNewTagText(tag ?? '');
    setModalVisible(true);
  }

  async function handleSaveTag() {
    const name = newTagText.trim();
    if (!name || saving) return;

    setSaving(true);
    setFormError('');
    try {
      const updated = editingTag === null ? await createCatalogTag(name) : await renameCatalogTag(editingTag, name);
      setTags(updated);
      setModalVisible(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível salvar a tag.');
    } finally {
      setSaving(false);
    }
  }

  function confirmDeleteTag(tag: string) {
    Alert.alert('Excluir tag do catálogo', `Excluir a tag "${tag}" da lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            setTags(await deleteCatalogTag(tag));
          } catch {
            Alert.alert('Erro ao excluir', 'Não foi possível excluir a tag.');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Gestão de Tags</Text>
          <Text style={styles.subtitle}>Toque em uma tag para escolher fotos.</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          accessibilityRole="button"
          onPress={() => openTagEditor(null)}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Nova</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {tags.map((tag) => (
          <View key={tag} style={styles.tagCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Escolher fotos para ${tag}`}
              style={styles.tagInfo}
              onPress={() => navigation.navigate('AssignTag', { tagName: tag })}
            >
              <Ionicons name="pricetag-outline" size={19} color={colors.blue} />
              <Text numberOfLines={1} style={styles.tagName}>{tag}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Editar tag ${tag}`}
              style={styles.iconButton}
              onPress={() => openTagEditor(tag)}
            >
              <Ionicons name="create-outline" size={20} color={colors.blue} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Excluir tag ${tag}`}
              style={styles.iconButton}
              onPress={() => confirmDeleteTag(tag)}
            >
              <Ionicons name="trash-outline" size={20} color={colors.blue} />
            </Pressable>
          </View>
        ))}
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => { if (!saving) setModalVisible(false); }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingTag === null ? 'Nova tag' : 'Editar tag'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome da tag (ex: Formatura)"
              value={newTagText}
              onChangeText={setNewTagText}
              onSubmitEditing={handleSaveTag}
              editable={!saving}
              returnKeyType="done"
              autoFocus
            />
            {!!formError && <Text accessibilityRole="alert" style={styles.errorText}>{formError}</Text>}
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtn, styles.cancelBtn]}
                disabled={saving}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, styles.confirmBtn, (saving || !newTagText.trim()) && styles.disabled]}
                disabled={saving || !newTagText.trim()}
                onPress={handleSaveTag}
              >
                <Text style={styles.confirmText}>{saving ? 'Salvando…' : 'Salvar'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.blueDark,
  },
  subtitle: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: colors.blue,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  addButtonPressed: {
    backgroundColor: '#184E77',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  listContainer: {
    paddingBottom: 24,
    gap: 10,
  },
  tagCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tagInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 4,
  },
  tagName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3748',
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F2942',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  cancelBtn: {
    backgroundColor: '#EDF2F7',
  },
  confirmBtn: {
    backgroundColor: colors.blue,
  },
  cancelText: {
    color: '#4A5568',
    fontWeight: '600',
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.5,
  },
  errorText: {
    color: '#9B2C2C',
    marginBottom: 12,
  },
});
