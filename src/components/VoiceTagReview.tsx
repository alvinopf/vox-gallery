import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

type ReviewProps = {
  transcript: string;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (name: string) => void;
  confirmLabel?: string;
  description?: string;
};

export function VoiceTagReview({ transcript, saving, error, onCancel, onConfirm, confirmLabel = 'Salvar tag', description }: ReviewProps) {
  const [name, setName] = useState(transcript);
  const canConfirm = !!name.trim() && !saving;

  return (
    <View style={styles.form} accessibilityViewIsModal>
      <Text style={styles.title}>Tag de voz salva</Text>
      <Text style={styles.summary}>Confira e corrija o texto antes de confirmar.</Text>
      {!!description && <Text style={styles.summary}>{description}</Text>}
      <TextInput
        accessibilityLabel="Texto reconhecido"
        style={styles.input}
        value={name}
        onChangeText={setName}
        editable={!saving}
        returnKeyType="done"
        onSubmitEditing={() => { if (canConfirm) onConfirm(name); }}
      />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={saving} onPress={onCancel} style={styles.button}>
          <Text style={styles.cancel}>Cancelar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!canConfirm} onPress={() => onConfirm(name)} style={[styles.button, styles.confirm, !canConfirm && styles.disabled]}>
          <Text style={styles.confirmText}>{saving ? 'Salvando…' : confirmLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function VoiceTagReviewModal(props: ReviewProps) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={props.onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <VoiceTagReview {...props} />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: colors.overlay },
  form: { alignSelf: 'center', width: '100%', maxWidth: 450, backgroundColor: colors.white, borderRadius: 16, padding: 18, gap: 10 },
  title: { color: colors.blueDark, fontSize: 20, fontWeight: '700' },
  summary: { color: colors.muted, fontSize: 14 },
  input: { minHeight: 48, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.border, color: colors.blueDark },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 44, paddingHorizontal: 12, borderRadius: 8, justifyContent: 'center' },
  cancel: { color: colors.blue, fontWeight: '700' },
  confirm: { backgroundColor: colors.blue },
  confirmText: { color: colors.white, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  error: { color: '#9B2C2C' },
});
