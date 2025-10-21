
export interface TextStatistics {
  words: number;
  sentences: number;
  averageSentenceLength: number;
  letters: number;
  characters: number;
  paragraphs: number;
}

export interface OverallAssessment {
  level: string;
  justification: string;
}

export interface CriterionAnalysis {
  criterion: string;
  level: string;
  justification: string;
}

export interface ReadabilityIndices {
  fleschIndex: number;
  fleschKincaidGradeLevel: number;
  gunningFogIndex: number;
  wienerSachtextformel: number;
  lix: number;
}

export interface WortligaAnalysis {
  sentenceLength: string;
  fillerWords: string;
  passiveConstructions: string;
  nominalStyle: string;
  abstractTerms: string;
  foreignWords: string;
  wordRepetitions: string;
}

export interface AnalysisResult {
  textStatistics: TextStatistics;
  overallAssessment: OverallAssessment;
  detailedAnalysis: CriterionAnalysis[];
  readabilityAnalysis: ReadabilityIndices;
  wortligaAnalysis: WortligaAnalysis;
  recommendations: string;
}
