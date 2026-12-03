import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';
import { colors } from '../theme';

interface VoiceButtonProps {
  title?: string;
  isListening?: boolean;
  disabled?: boolean;
  busy?: boolean;
  onPress: () => void;
}

export function VoiceButton({
  title = 'Falar Tag',
  isListening = false,
  disabled = false,
  busy = false,
  onPress,
}: VoiceButtonProps) {
  const label = isListening
    ? busy ? 'Transcrevendo…' : 'Parar gravação'
    : busy ? 'Abrindo microfone…' : title;
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isListening ? styles.buttonListening : styles.buttonDefault,
        (pressed || disabled || busy) && styles.buttonPressed,
      ]}
      accessibilityRole="button"
      disabled={disabled || busy}
      onPress={onPress}
    >
      <Ionicons name={isListening ? 'stop-circle-outline' : 'mic-outline'} size={20} color="#FFFFFF" />
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDefault: {
    backgroundColor: colors.blue,
  },
  buttonListening: {
    backgroundColor: '#E53E3E',
  },
  buttonPressed: {
    opacity: 0.9,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
