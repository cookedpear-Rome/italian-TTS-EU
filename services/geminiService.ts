
import { GoogleGenAI, Modality } from "@google/genai";
import { ITALIAN_VOICES, TONE_OPTIONS } from "../types";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API key non configurata.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export async function generateSpeech(
  text: string, 
  voiceId: string, 
  toneId: string
): Promise<string> {
  const ai = getAIClient();
  
  const voice = ITALIAN_VOICES.find(v => v.id === voiceId) || ITALIAN_VOICES[0];
  const tone = TONE_OPTIONS.find(t => t.id === toneId) || TONE_OPTIONS[0];

  // Costruiamo un prompt che istruisce il modello sul profilo vocale e il tono
  const fullPrompt = `${voice.instruction} ${tone.instruction} In lingua italiana, leggi il seguente testo: ${text}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: fullPrompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice.baseVoice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!base64Audio) {
    throw new Error("Impossibile generare il contenuto audio.");
  }

  return base64Audio;
}
