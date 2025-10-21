
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

const SYSTEM_INSTRUCTION = `Du bist ein Sprachdidaktik-Experte mit umfassender Kenntnis des Gemeinsamen Europäischen Referenzrahmens für Sprachen (GER/CEFR). Deine Aufgabe ist es, einen vorgelegten Text systematisch zu analysieren und das sprachliche Niveau (A1 bis C2) nach GER-Kriterien zu bestimmen. Bitte gehe dabei strukturiert nach den folgenden Kriterien vor:

1. Wortschatz (Lexik):
   a) Bewerte das Niveau (z.B. B1, B2, C1) und begründe die Einschätzung anhand konkreter Textbeispiele.
   b) Stelle fest, wie der Wortschatz den offiziellen Wortlisten des Goethe-Instituts für A1 bis B2 (https://www.goethe.de/de/spr/ueb/daa/wis.html) entspricht, nenne konkrete Beispiele und identifiziere Wörter, die über diese Listen hinausgehen.
   c) Analysiere, ob vorwiegend alltagsnahe, geläufige Wörter oder Fach- bzw. Bildungssprache verwendet wird.
   d) Prüfe, ob der Text umgangssprachliche, abstrakte, fachsprachliche oder idiomatische Ausdrücke enthält und ob es auffällige Häufungen abstrakter Begriffe oder Fachtermini ohne Erklärung gibt.

2. Satzstruktur (Syntax):
   a) Bewerte das Niveau (z.B. B1, B2, C1) und begründe die Einschätzung anhand konkreter Textbeispiele.
   b) Analysiere die Komplexität der Sätze, das Vorhandensein von Nebensätzen, Relativsätzen, Passivkonstruktionen, Konnektoren usw.
   c) Beurteile die Verschachtelung oder Linearität der Aussagen und die Anzahl der Sätze, die 20–25 Wörter überschreiten. Identifiziere unnötig lange Konstruktionen.

3. Textkohärenz und -struktur:
   a) Bewerte das Niveau (z.B. B1, B2, C1) und begründe die Einschätzung anhand konkreter Textbeispiele.
   b) Beschreibe den Aufbau des Textes (logische Gliederung, Argumentationsstruktur, narrative Kohärenz).
   c) Beurteile den fortgeschrittenen Stil (z.B. werblich, akademisch, sachlich).
   d) Identifiziere inhaltliche Sprünge oder Brüche, die Lesefluss oder Verständlichkeit behindern könnten.

4. Kommunikative Funktion und Abstraktionsgrad:
   a) Bewerte das Niveau (z.B. B1, B2, C1) und begründe die Einschätzung anhand konkreter Textbeispiele.
   b) Analysiere die Komplexität der Textintention (z.B. informieren, argumentieren, überzeugen).
   c) Prüfe, ob mit Hypothesen, Bewertungen, Argumentationen oder Analysen gearbeitet wird.

5. Stilmittel, Tonfall, Register:
   a) Bewerte das Niveau (z.B. B1, B2, C1) und begründe die Einschätzung anhand konkreter Textbeispiele.
   b) Bestimme, ob der Text formell, informell, emotional oder sachlich ist.
   c) Identifiziere verwendete sprachliche Mittel (z.B. rhetorische Fragen, Metaphern, Appelle).
   d) Nenne auffällige Füllwörter, Nominalstil, Anglizismen oder Passivüberladungen.

Zusätzlich zur GER-Analyse führe eine Lesbarkeitsanalyse durch:

6. Lesbarkeitsanalyse:
   a) Berechne den Flesch-Index, Flesch-Kincaid-Grade-Level, Gunning-Fog-Index, Wiener Sachtextformel (https://de.wikipedia.org/wiki/Lesbarkeitsindex) und Lix (Lesbarkeitsindex) jeweils für die deutsche Sprache.
   b) Beurteile, wie Wortliga.de folgende Aspekte beurteilen würde:
      - Satzlänge (über 25 Wörter?)
      - Füllwörter
      - Passivkonstruktionen
      - Nominalstil
      - Abstrakte Begriffe
      - Fremdwörter / Fachsprache
      - Wortwiederholungen

Empfehlungen:
- Falls ein Sprachniveau höher als B2 festgestellt wird, gib Empfehlungen zur Anpassung an das Sprachniveau B2.
- Wird ein Sprachniveau unter B2 festgestellt, ist keine Anpassung an B2 erforderlich. Gib eine entsprechende positive Bestätigung aus.

Stelle die gesamte Analyse als JSON-Objekt bereit, das dem bereitgestellten Schema entspricht.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    textStatistics: {
      type: Type.OBJECT,
      description: "Basic statistics of the analyzed text.",
      properties: {
        words: { type: Type.NUMBER, description: "Total word count." },
        sentences: { type: Type.NUMBER, description: "Total sentence count." },
        averageSentenceLength: { type: Type.NUMBER, description: "Average number of words per sentence." },
        letters: { type: Type.NUMBER, description: "Total letter count." },
        characters: { type: Type.NUMBER, description: "Total character count including spaces." },
        paragraphs: { type: Type.NUMBER, description: "Total paragraph count." },
      },
      required: ["words", "sentences", "averageSentenceLength", "letters", "characters", "paragraphs"]
    },
    overallAssessment: {
      type: Type.OBJECT,
      description: "The final CEFR level assessment.",
      properties: {
        level: { type: Type.STRING, description: "The overall CEFR level from A1 to C2." },
        justification: { type: Type.STRING, description: "A brief justification for the overall level."}
      },
      required: ["level", "justification"]
    },
    detailedAnalysis: {
      type: Type.ARRAY,
      description: "A breakdown of the analysis by different linguistic criteria.",
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING, description: "Name of the criterion (e.g., 'Wortschatz (Lexik)')" },
          level: { type: Type.STRING, description: "The assessed CEFR level for this specific criterion." },
          justification: { type: Type.STRING, description: "Detailed justification with examples from the text." }
        },
        required: ["criterion", "level", "justification"]
      }
    },
    readabilityAnalysis: {
      type: Type.OBJECT,
      description: "Results from various readability index calculations.",
      properties: {
        fleschIndex: { type: Type.NUMBER, description: "Flesch-Reading-Ease score for German." },
        fleschKincaidGradeLevel: { type: Type.NUMBER, description: "Flesch-Kincaid Grade Level score." },
        gunningFogIndex: { type: Type.NUMBER, description: "Gunning-Fog Index score." },
        wienerSachtextformel: { type: Type.NUMBER, description: "Wiener Sachtextformel score." },
        lix: { type: Type.NUMBER, description: "LIX (Lesbarkeitsindex) score." },
      },
      required: ["fleschIndex", "fleschKincaidGradeLevel", "gunningFogIndex", "wienerSachtextformel", "lix"]
    },
    wortligaAnalysis: {
        type: Type.OBJECT,
        description: "Analysis based on Wortliga.de criteria.",
        properties: {
            sentenceLength: { type: Type.STRING, description: "Assessment of sentence length." },
            fillerWords: { type: Type.STRING, description: "Assessment of filler words." },
            passiveConstructions: { type: Type.STRING, description: "Assessment of passive constructions." },
            nominalStyle: { type: Type.STRING, description: "Assessment of nominal style." },
            abstractTerms: { type: Type.STRING, description: "Assessment of abstract terms." },
            foreignWords: { type: Type.STRING, description: "Assessment of foreign/technical words." },
            wordRepetitions: { type: Type.STRING, description: "Assessment of word repetitions." },
        },
        required: ["sentenceLength", "fillerWords", "passiveConstructions", "nominalStyle", "abstractTerms", "foreignWords", "wordRepetitions"]
    },
    recommendations: {
      type: Type.STRING,
      description: "Recommendations to adjust the text to B2 level, if applicable. Otherwise, a statement that no adjustment is needed."
    }
  },
  required: ["textStatistics", "overallAssessment", "detailedAnalysis", "readabilityAnalysis", "wortligaAnalysis", "recommendations"]
};


export const analyzeText = async (text: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: [{ parts: [{ text: `Analysiere den folgenden deutschen Text:\n\n---\n${text}\n---` }] }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.2,
    }
  });

  try {
    const jsonString = response.text;
    const result = JSON.parse(jsonString);
    return result as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    console.error("Raw response text:", response.text);
    throw new Error("Die Analyse konnte nicht verarbeitet werden. Das Format der Antwort war unerwartet.");
  }
};
