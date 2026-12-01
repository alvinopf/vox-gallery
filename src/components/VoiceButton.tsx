import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';

interface VoiceButtonProps {
  title?: string;
  isListening?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function VoiceButton({
  title = 'Falar Tag',
  isListening = false,
  disabled = false,
  onPress,
}: VoiceButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isListening ? styles.buttonListening : styles.buttonDefault,
        (pressed || disabled) && styles.buttonPressed,
      ]}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
    >
      <Ionicons name={isListening ? 'stop-circle-outline' : 'mic-outline'} size={20} color="#FFFFFF" />
      <Text style={styles.text}>{isListening ? 'Parar gravação' : title}</Text>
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
    backgroundColor: '#1E6091',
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
