
import React, { useState, useCallback } from 'react';
import { analyzeText } from './services/geminiService';
import type { AnalysisResult, TextStatistics, OverallAssessment, CriterionAnalysis, ReadabilityIndices, WortligaAnalysis } from './types';

const Loader: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4 p-8 bg-slate-800 rounded-lg">
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-400"></div>
    <p className="text-slate-300 text-lg">Analysiere Text...</p>
    <p className="text-slate-400 text-sm">Dies kann einen Moment dauern.</p>
  </div>
);

const DocumentIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a.375.375 0 0 1-.375-.375V6.75A3.75 3.75 0 0 0 9 3H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z" clipRule="evenodd" />
        <path d="M12.971 1.816A5.23 5.23 0 0 1 15.75 1.5h.75a3.75 3.75 0 0 1 3.75 3.75v.75c0 1.506-.73 2.858-1.882 3.752-1.371.996-3.21.996-4.582 0a5.193 5.193 0 0 1-1.882-3.752V5.25a3.75 3.75 0 0 1 1.03-2.573.375.375 0 0 1 .633.318v1.875c0 .621.504 1.125 1.125 1.125h1.875a1.125 1.125 0 0 0 1.125-1.125V3.375a.375.375 0 0 1-.214-.665L12.97 1.816Z" />
    </svg>
);


const LevelBadge: React.FC<{ level: string }> = ({ level }) => {
  const levelColorMap: { [key: string]: string } = {
    'A1': 'bg-green-600/20 text-green-300 border-green-500/50',
    'A2': 'bg-lime-600/20 text-lime-300 border-lime-500/50',
    'B1': 'bg-yellow-600/20 text-yellow-300 border-yellow-500/50',
    'B2': 'bg-orange-600/20 text-orange-300 border-orange-500/50',
    'C1': 'bg-red-600/20 text-red-300 border-red-500/50',
    'C2': 'bg-purple-600/20 text-purple-300 border-purple-500/50',
  };
  const color = levelColorMap[level.toUpperCase()] || 'bg-gray-600/20 text-gray-300 border-gray-500/50';
  return <span className={`px-3 py-1 text-sm font-bold rounded-full border ${color}`}>{level.toUpperCase()}</span>;
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700 overflow-hidden">
        <h2 className="text-xl font-bold p-4 bg-slate-900/50 border-b border-slate-700 text-cyan-300">{title}</h2>
        <div className="p-6">{children}</div>
    </div>
);

const StatisticsCard: React.FC<{ stats: TextStatistics }> = ({ stats }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
        {Object.entries(stats).map(([key, value]) => {
            const labelMap: { [key: string]: string } = {
                words: 'Wörter',
                sentences: 'Sätze',
                averageSentenceLength: 'Ø Satzlänge',
                letters: 'Buchstaben',
                characters: 'Zeichen',
                paragraphs: 'Absätze',
            };
            return (
                <div key={key} className="bg-slate-900/70 p-4 rounded-lg text-center border border-slate-700">
                    {/* FIX: Cast value to number to address 'toFixed' does not exist on type 'unknown' error. */}
                    <p className="text-3xl font-bold text-cyan-400">{(value as number).toFixed(1)}</p>
                    <p className="text-sm text-slate-400">{labelMap[key]}</p>
                </div>
            );
        })}
    </div>
);

const ReadabilityTable: React.FC<{ indices: ReadabilityIndices }> = ({ indices }) => {
    const labelMap: { [key: string]: string } = {
        fleschIndex: 'Flesch-Index',
        fleschKincaidGradeLevel: 'Flesch-Kincaid-Grade-Level',
        gunningFogIndex: 'Gunning-Fog-Index',
        wienerSachtextformel: 'Wiener Sachtextformel',
        lix: 'Lix',
    };
    return (
        <div className="space-y-3">
            {Object.entries(indices).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-md">
                    <span className="font-medium text-slate-300">{labelMap[key]}</span>
                    <span className="font-mono text-cyan-400 text-lg">{value.toFixed(2)}</span>
                </div>
            ))}
        </div>
    );
};

const WortligaGrid: React.FC<{ analysis: WortligaAnalysis }> = ({ analysis }) => (
     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(analysis).map(([key, value]) => {
            const labelMap: { [key: string]: string } = {
                sentenceLength: 'Satzlänge',
                fillerWords: 'Füllwörter',
                passiveConstructions: 'Passivkonstruktionen',
                nominalStyle: 'Nominalstil',
                abstractTerms: 'Abstrakte Begriffe',
                foreignWords: 'Fremdwörter / Fachsprache',
                wordRepetitions: 'Wortwiederholungen',
            };
            return (
                <div key={key} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <h4 className="font-semibold text-cyan-400 mb-1">{labelMap[key]}</h4>
                    <p className="text-slate-300 text-sm">{value}</p>
                </div>
            );
        })}
    </div>
);


const AnalysisReport: React.FC<{ result: AnalysisResult }> = ({ result }) => {
    return (
        <div className="space-y-8 mt-8">
            <Section title="Gesamteinschätzung">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <LevelBadge level={result.overallAssessment.level} />
                    <p className="text-slate-300">{result.overallAssessment.justification}</p>
                </div>
            </Section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <Section title="Text-Statistik">
                        <StatisticsCard stats={result.textStatistics} />
                    </Section>
                    <Section title="Lesbarkeitsanalyse">
                        <ReadabilityTable indices={result.readabilityAnalysis} />
                    </Section>
                </div>
                <div className="space-y-8">
                    <Section title="Einzelbewertungen pro Kriterium">
                         <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-900/70">
                                    <tr>
                                        <th className="p-3">Kriterium</th>
                                        <th className="p-3 text-center">Niveau</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.detailedAnalysis.map((item, index) => (
                                        <tr key={index} className="border-b border-slate-700 last:border-0">
                                            <td className="p-3 font-medium">{item.criterion}</td>
                                            <td className="p-3 text-center"><LevelBadge level={item.level} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                     <Section title="Wortliga.de-Analyse">
                        <WortligaGrid analysis={result.wortligaAnalysis} />
                    </Section>
                </div>
            </div>

            <Section title="Detaillierte Analyse">
                <div className="space-y-6">
                    {result.detailedAnalysis.map((item, index) => (
                        <div key={index} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <div className="flex items-center gap-4 mb-2">
                                <h3 className="text-lg font-semibold text-cyan-400">{item.criterion}</h3>
                                <LevelBadge level={item.level} />
                            </div>
                            <p className="text-slate-300 whitespace-pre-wrap">{item.justification}</p>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Empfehlungen">
                <p className="text-slate-300">{result.recommendations}</p>
            </Section>
        </div>
    );
};


export default function App() {
  const [text, setText] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!text.trim()) {
      setError('Bitte geben Sie einen Text ein.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysisResult = await analyzeText(text);
      setResult(analysisResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
    }
  }, [text]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <DocumentIcon className="w-10 h-10 text-cyan-400" />
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
              German CEFR Text Analyzer
            </h1>
          </div>
          <p className="text-slate-400">
            Analysieren Sie deutsche Texte auf ihr Sprachniveau nach dem Gemeinsamen Europäischen Referenzrahmen.
          </p>
        </header>

        <main>
          <div className="bg-slate-800/50 rounded-xl shadow-lg border border-slate-700 p-6 space-y-4">
            <label htmlFor="text-input" className="block text-lg font-medium text-slate-300">
              Text zur Analyse
            </label>
            <textarea
              id="text-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Fügen Sie hier Ihren deutschen Text ein..."
              className="w-full h-64 p-4 bg-slate-900 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-y transition-colors text-slate-200 placeholder-slate-500"
              disabled={isLoading}
            />
            <div className="flex justify-end">
              <button
                onClick={handleAnalyze}
                disabled={isLoading || !text.trim()}
                className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold rounded-lg shadow-md hover:from-cyan-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {isLoading ? 'Analysiere...' : 'Analyse starten'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-8 bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
              <strong>Fehler:</strong> {error}
            </div>
          )}

          <div className="mt-8">
            {isLoading && <Loader />}
            {result && <AnalysisReport result={result} />}
          </div>
        </main>
      </div>
    </div>
  );
}
