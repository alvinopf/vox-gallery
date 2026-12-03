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
import { useVoiceTag } from '../hooks/useVoiceTag';
import { changePhotoTags, getSuggestedTags } from '../services/folderService';
import type { Photo } from '../services/folderService';
import { colors } from '../theme';
import { TagBadge } from './TagBadge';
import { matchTags, TagPager, TagSearch } from './TagPager';
import { VoiceButton } from './VoiceButton';
import { VoiceTagReview } from './VoiceTagReview';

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
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const voice = useVoiceTag();
  const editingDisabled = saving || voice.listening || voice.busy;

  useEffect(() => {
    let active = true;
    getSuggestedTags().then((tags) => {
      if (active) setCatalog(tags);
    }).catch(() => {
      if (active) setError('Não foi possível carregar as tags salvas.');
    });
    return () => { active = false; };
  }, []);

  const tagCounts = new Map<string, number>();
  for (const photo of photos) {
    for (const tag of photo.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const appliedTags = [...tagCounts.keys()];
  const displayedTags = [...new Set([...appliedTags, ...additions])];
  const tags = matchTags([...new Set([...displayedTags, ...catalog])], query);
  const canSave = !editingDisabled && !!(additions.length || removals.length || text.trim());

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
    if (editingDisabled || !text.trim()) return;
    addTag(text.trim());
    setText('');
    setQuery('');
  }

  async function save() {
    if (!canSave) return;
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

  function close() {
    if (editingDisabled) return;
    if (voice.transcript !== null) voice.dismiss();
    else onClose();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        {voice.transcript !== null ? (
          <VoiceTagReview
            transcript={voice.transcript}
            saving={voice.busy}
            error={voice.error}
            onCancel={voice.dismiss}
            onConfirm={(name) => voice.confirm(name, (tag) => { addTag(tag); setQuery(''); })}
            confirmLabel="Adicionar ao editor"
            description="A tag será aplicada ao tocar em Salvar tags."
          />
        ) : <View style={styles.card}>
          <View style={styles.heading}>
            <View style={styles.headingText}>
              <Text style={styles.title}>Editar tags</Text>
              <Text style={styles.secondary}>{photos.length === 1 ? '1 foto selecionada' : `${photos.length} fotos selecionadas`}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" disabled={editingDisabled} onPress={close} style={styles.close}>
              <Ionicons name="close" size={24} color="#475569" />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sections}>
            <Text style={styles.label}>Nova tag</Text>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Nome da nova tag"
                value={text}
                onChangeText={setText}
                onSubmitEditing={addTypedTag}
                editable={!editingDisabled}
                placeholder="Digite o nome"
                placeholderTextColor="#64748B"
                returnKeyType="done"
                style={styles.input}
              />
              <Pressable accessibilityRole="button" accessibilityLabel="Adicionar tag" onPress={addTypedTag} disabled={!text.trim() || editingDisabled} style={styles.close}>
                <Ionicons name="add-circle-outline" size={25} color={colors.blue} />
              </Pressable>
            </View>
            <VoiceButton title="Gravar tag por voz" isListening={voice.listening} busy={voice.busy} disabled={saving} onPress={voice.toggle} />
            <Text style={styles.label}>Tags das fotos e do catálogo</Text>
            <TagSearch value={query} onChange={setQuery} />
            <TagPager
              key={query}
              tags={tags}
              emptyMessage={query.trim() ? 'Nenhuma tag encontrada.' : 'Nenhuma tag disponível.'}
              renderTag={(tag) => {
                const removed = removals.includes(tag);
                const count = additions.includes(tag) ? photos.length : tagCounts.get(tag) ?? 0;
                const name = count > 0 && count < photos.length ? `${tag} (${count}/${photos.length})` : tag;
                return (
                  <TagBadge
                    compact
                    name={removed ? `${tag} · remover` : name}
                    selected={!removed && count > 0}
                    onPress={!editingDisabled && (removed || count < photos.length) ? () => addTag(tag) : undefined}
                    onRemove={!editingDisabled && !removed && count > 0 ? () => removeTag(tag) : undefined}
                  />
                );
              }}
            />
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
        </View>}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.overlay,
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
    color: colors.blueDark,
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
    backgroundColor: colors.blue,
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dimmed: {
    opacity: 0.6,
  },
});
