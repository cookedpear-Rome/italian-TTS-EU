
export interface VoiceOption {
  id: string;
  name: string;
  description: string;
  baseVoice: string;
  instruction: string;
}

export interface ToneOption {
  id: string;
  label: string;
  instruction: string;
}

export const ITALIAN_VOICES: VoiceOption[] = [
  { 
    id: 'bambina', 
    name: 'Bambina', 
    description: 'Voce dolce e vivace', 
    baseVoice: 'Puck',
    instruction: 'Agisci come una bambina piccola.'
  },
  { 
    id: 'donna', 
    name: 'Donna', 
    description: 'Voce chiara e professionale', 
    baseVoice: 'Kore',
    instruction: 'Agisci come una donna adulta.'
  },
  { 
    id: 'uomo', 
    name: 'Uomo', 
    description: 'Voce profonda e sicura', 
    baseVoice: 'Fenrir',
    instruction: 'Agisci come un uomo adulto.'
  },
];

export const TONE_OPTIONS: ToneOption[] = [
  { id: 'standard', label: 'Standard', instruction: 'Usa un tono naturale.' },
  { id: 'felice', label: 'Felice/Entusiasta', instruction: 'Parla con un tono molto allegro, felice ed entusiasta.' },
  { id: 'serio', label: 'Serio/Formale', instruction: 'Parla con un tono serio, professionale, autorevole e formale.' },
  { id: 'calmo', label: 'Calmo/Dolce', instruction: 'Parla con un tono calmo, lento, dolce e rilassante.' },
  { id: 'triste', label: 'Triste/Malinconico', instruction: 'Parla con un tono triste, cupo e malinconico.' },
];

export interface AudioState {
  blob: Blob | null;
  url: string | null;
  status: 'idle' | 'generating' | 'ready' | 'error';
  errorMessage?: string;
}
