import { useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { startRecording, stopRecordingAndTranscribe } from '../services/voiceService';

export function useVoiceTag() {
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState('');
  const lock = useRef(false);

  async function toggle() {
    if (lock.current || transcript !== null) return;
    Keyboard.dismiss();
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (listening) {
        setTranscript(await stopRecordingAndTranscribe());
        setListening(false);
      } else {
        await startRecording();
        setListening(true);
      }
    } catch (cause) {
      setListening(false);
      Alert.alert(
        listening ? 'Reconhecimento de voz' : 'Microfone',
        cause instanceof Error ? cause.message : 'Não foi possível processar a gravação.',
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function dismiss() {
    if (lock.current) return;
    setTranscript(null);
    setError('');
  }

  async function confirm(name: string, apply: (name: string) => void | Promise<void>) {
    const tag = name.trim();
    if (lock.current || !tag) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await apply(tag);
      setTranscript(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar a tag. Tente novamente.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { listening, busy, transcript, error, toggle, dismiss, confirm };
}
