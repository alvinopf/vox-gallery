import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { changePhotoTags, getCatalogTags } from '../services/folderService';
import type { Photo } from '../services/folderService';
import { TagBadge } from './TagBadge';

type PhotoTagEditorProps = {
  photos: Photo[];
  onClose: () => void;
  onSaved: (photoTags: Record<string, string[]>) => void;
};

export function PhotoTagEditor({ photos, onClose, onSaved }: PhotoTagEditorProps) {
  const [catalog, setCatalog] = useState<string[]>([]);
  const [additions, setAdditions] = useState<string[]>([]);
  const [removals, setRemovals] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getCatalogTags().then((tags) => {
      if (active) setCatalog(tags);
    }).catch(() => {
      if (active) setError('Não foi possível carregar as tags salvas.');
    });
    return () => { active = false; };
  }, []);

  const appliedTags = [...new Set(photos.flatMap((photo) => photo.tags))];
  const displayedTags = [...new Set([...appliedTags, ...additions])];
  const remainingTags = catalog.filter((tag) => !displayedTags.includes(tag));
  const canSave = !saving && !!(additions.length || removals.length || text.trim());

  function addTag(tag: string) {
    if (!tag) return;
    setAdditions((current) => [...new Set([...current, tag])]);
    setRemovals((current) => current.filter((name) => name !== tag));
  }

  function removeTag(tag: string) {
    setAdditions((current) => current.filter((name) => name !== tag));
    if (appliedTags.includes(tag)) setRemovals((current) => [...new Set([...current, tag])]);
  }

  function addTypedTag() {
    addTag(text.trim());
    setText('');
  }

  async function save() {
    const typedTag = text.trim();
    setSaving(true);
    setError('');
    try {
      const changes = typedTag ? [...additions, typedTag] : additions;
      const updated = await changePhotoTags(photos, changes, removals);
      onSaved(updated);
    } catch {
      setError('Não foi possível salvar as tags. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => { if (!saving) onClose(); }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.heading}>
            <View style={styles.headingText}>
              <Text style={styles.title}>Editar tags</Text>
              <Text style={styles.secondary}>{photos.length === 1 ? '1 foto selecionada' : `${photos.length} fotos selecionadas`}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" disabled={saving} onPress={onClose} style={styles.close}>
              <Ionicons name="close" size={24} color="#475569" />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sections}>
            <Text style={styles.label}>Tags das fotos</Text>
            {displayedTags.length === 0 && <Text style={styles.secondary}>Nenhuma tag aplicada.</Text>}
            <View style={styles.chips}>
              {displayedTags.map((tag) => {
                const removed = removals.includes(tag);
                const count = additions.includes(tag) ? photos.length : photos.filter((photo) => photo.tags.includes(tag)).length;
                const name = count < photos.length ? `${tag} (${count}/${photos.length})` : tag;
                return (
                  <TagBadge
                    key={tag}
                    name={removed ? `${tag} · remover` : name}
                    selected={!removed && count === photos.length}
                    onPress={!saving && (removed || count < photos.length) ? () => addTag(tag) : undefined}
                    onRemove={!saving && !removed ? () => removeTag(tag) : undefined}
                  />
                );
              })}
            </View>
            {remainingTags.length > 0 && (
              <>
                <Text style={styles.label}>Adicionar uma tag existente</Text>
                <View style={styles.chips}>
                  {remainingTags.map((tag) => (
                    <TagBadge key={tag} name={tag} onPress={saving ? undefined : () => addTag(tag)} />
                  ))}
                </View>
              </>
            )}
            <Text style={styles.label}>Nova tag</Text>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Nome da nova tag"
                value={text}
                onChangeText={setText}
                onSubmitEditing={addTypedTag}
                editable={!saving}
                placeholder="Digite o nome"
                placeholderTextColor="#64748B"
                returnKeyType="done"
                style={styles.input}
              />
              <Pressable accessibilityRole="button" accessibilityLabel="Adicionar tag" onPress={addTypedTag} disabled={!text.trim() || saving} style={styles.close}>
                <Ionicons name="add-circle-outline" size={25} color="#1E6091" />
              </Pressable>
            </View>
          </ScrollView>
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <Pressable
            accessibilityRole="button"
            disabled={!canSave}
            onPress={save}
            style={({ pressed }) => [
              styles.save,
              (pressed || !canSave) && styles.dimmed,
            ]}
          >
            <Text style={styles.saveText}>{saving ? 'Salvando…' : 'Salvar tags'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(15, 41, 66, 0.55)',
  },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 450,
    maxHeight: '90%',
    padding: 18,
    gap: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headingText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F2942',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F2942',
  },
  secondary: {
    marginTop: 3,
    color: '#475569',
  },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sections: {
    gap: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    color: '#0F2942',
  },
  error: {
    color: '#9B2C2C',
  },
  save: {
    alignItems: 'center',
    padding: 13,
    borderRadius: 8,
    backgroundColor: '#1E6091',
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dimmed: {
    opacity: 0.6,
  },
});
