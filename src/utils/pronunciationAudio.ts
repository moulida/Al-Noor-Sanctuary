const audioCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

export interface PronunciationResult {
  stop: () => void;
}

export async function playArabicPronunciation(
  arabicText: string,
  playbackRate: number = 1.0,
  onEnd?: () => void
): Promise<PronunciationResult> {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }

  let dataUrl = audioCache.get(arabicText);
  if (!dataUrl) {
    const res = await fetch('/api/tts/pronounce', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: arabicText,
        style:
          'Calm, dignified, classical Arabic pronunciation with clear Tajwid articulation and natural pauses',
        voiceName: 'Charon',
      }),
    });

    const json = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!res.ok || !json.audioBase64) {
      throw new Error(json.error || 'Unable to generate pronunciation audio.');
    }

    dataUrl = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
    audioCache.set(arabicText, dataUrl);
  }

  const audio = new Audio(dataUrl);
  audio.playbackRate = playbackRate;
  activeAudioEl = audio;

  audio.onended = () => {
    if (activeAudioEl === audio) activeAudioEl = null;
    onEnd?.();
  };
  audio.onerror = () => {
    if (activeAudioEl === audio) activeAudioEl = null;
    onEnd?.();
  };

  await audio.play();

  return {
    stop: () => {
      audio.pause();
      audio.currentTime = 0;
      if (activeAudioEl === audio) activeAudioEl = null;
      onEnd?.();
    },
  };
}

export function stopActivePronunciation() {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
}
