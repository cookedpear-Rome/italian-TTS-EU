
import React, { useState, useRef, useEffect } from 'react';
import { generateSpeech } from './services/geminiService';
import { decodeBase64, createWavBlob } from './utils/audioUtils';
import { ITALIAN_VOICES, TONE_OPTIONS, AudioState } from './types';

const App: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [selectedVoice, setSelectedVoice] = useState<string>(ITALIAN_VOICES[0].id);
  const [selectedTone, setSelectedTone] = useState<string>(TONE_OPTIONS[0].id);
  const [audioState, setAudioState] = useState<AudioState>({
    blob: null,
    url: null,
    status: 'idle',
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setAudioState(prev => ({ ...prev, status: 'generating', errorMessage: undefined }));

    try {
      const base64Pcm = await generateSpeech(text, selectedVoice, selectedTone);
      const pcmData = decodeBase64(base64Pcm);
      const blob = createWavBlob(pcmData);
      const url = URL.createObjectURL(blob);

      if (audioState.url) {
        URL.revokeObjectURL(audioState.url);
      }

      setAudioState({
        blob,
        url,
        status: 'ready',
      });
    } catch (error) {
      console.error('Generazione fallita:', error);
      setAudioState({
        blob: null,
        url: null,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Errore sconosciuto',
      });
    }
  };

  const handleDownload = () => {
    if (!audioState.url) return;
    
    const link = document.createElement('a');
    link.href = audioState.url;
    link.download = `gemini-voce-italiana-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    return () => {
      if (audioState.url) {
        URL.revokeObjectURL(audioState.url);
      }
    };
  }, [audioState.url]);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center bg-slate-950">
      <div className="w-full max-w-4xl bg-slate-900/40 backdrop-blur-2xl border border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
          <h1 className="text-4xl font-black tracking-tighter text-white mb-2 italic">VOICE STUDIO</h1>
          <p className="text-white/80 text-sm font-medium uppercase tracking-widest">
            AI Text-to-Speech Italiano
          </p>
        </div>

        <div className="p-8 space-y-8">
          {/* Text Area */}
          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Testo da trasformare
              </label>
              <span className="text-[10px] text-slate-600 font-mono bg-slate-800/50 px-2 py-1 rounded-md">
                {text.length} CHARS
              </span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Scrivi qui il tuo testo... ad esempio: Ciao, come posso aiutarti oggi?"
              className="w-full h-40 bg-slate-950/50 border border-slate-800 rounded-2xl p-6 text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none text-lg leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Voice Selection */}
            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Scegli la Voce
              </label>
              <div className="grid grid-cols-1 gap-3">
                {ITALIAN_VOICES.map((voice) => (
                  <button
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice.id)}
                    className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                      selectedVoice === voice.id
                        ? 'bg-purple-500/10 border-purple-500 shadow-lg shadow-purple-500/10'
                        : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                      selectedVoice === voice.id ? 'bg-purple-500 text-white' : 'bg-slate-800 group-hover:bg-slate-700'
                    }`}>
                      {voice.id === 'bambina' && '👧'}
                      {voice.id === 'donna' && '👩'}
                      {voice.id === 'uomo' && '👨'}
                    </div>
                    <div className="text-left">
                      <p className={`font-bold text-sm ${selectedVoice === voice.id ? 'text-purple-100' : 'text-slate-300'}`}>
                        {voice.name}
                      </p>
                      <p className="text-xs opacity-60 italic">{voice.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Tone Selection */}
            <div className="space-y-4">
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Personalizza il Tono
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {TONE_OPTIONS.map((tone) => (
                    <button
                      key={tone.id}
                      onClick={() => setSelectedTone(tone.id)}
                      className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all text-left flex justify-between items-center ${
                        selectedTone === tone.id
                          ? 'bg-indigo-500 text-white border-indigo-400'
                          : 'bg-slate-900/30 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                      }`}
                    >
                      {tone.label}
                      {selectedTone === tone.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleGenerate}
                  disabled={!text.trim() || audioState.status === 'generating'}
                  className={`w-full py-5 rounded-2xl font-black text-lg uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${
                    !text.trim() || audioState.status === 'generating'
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xl active:scale-[0.98]'
                  }`}
                >
                  {audioState.status === 'generating' ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Generando...</span>
                    </div>
                  ) : (
                    <span>Genera Audio</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Area */}
          {(audioState.status === 'ready' || audioState.status === 'error') && (
            <div className="mt-8 animate-in fade-in slide-in-from-top-4 duration-500">
              {audioState.status === 'ready' && audioState.url && (
                <div className="p-6 bg-slate-950/80 rounded-[2rem] border border-slate-800 shadow-inner space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em]">Pronto per l'ascolto</span>
                    <div className="flex gap-1">
                      <div className="w-1 h-3 bg-purple-500/40 rounded-full animate-pulse" />
                      <div className="w-1 h-5 bg-purple-500/60 rounded-full animate-pulse delay-75" />
                      <div className="w-1 h-2 bg-purple-500/40 rounded-full animate-pulse delay-150" />
                    </div>
                  </div>
                  <audio
                    ref={audioRef}
                    src={audioState.url}
                    controls
                    className="w-full h-12 filter brightness-125 saturate-150"
                  />
                  <button
                    onClick={handleDownload}
                    className="group w-full py-4 px-6 bg-white text-slate-950 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-100 transition-all active:scale-[0.98] shadow-lg shadow-white/5"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    SCARICA FILE AUDIO (.WAV)
                  </button>
                </div>
              )}

              {audioState.status === 'error' && (
                <div className="p-6 bg-rose-500/10 border border-rose-500/30 rounded-[2rem] flex items-center gap-4 text-rose-300">
                  <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center text-2xl">⚠️</div>
                  <div>
                    <p className="font-black uppercase text-xs tracking-widest mb-1">Errore di Sistema</p>
                    <p className="text-sm opacity-80">{audioState.errorMessage}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Footer Info */}
        <div className="px-8 py-5 bg-black/20 border-t border-slate-800/50 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
              Gemini 2.5 Flash
            </div>
            <div className="px-2 py-1 bg-blue-500/10 border border-blue-500/20 rounded text-[10px] text-blue-400 font-bold uppercase tracking-wider">
              Italian TTS
            </div>
          </div>
          <div className="text-[10px] text-slate-600 font-medium tracking-widest uppercase">
            Qualità Studio • 24kHz • 16-bit
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
