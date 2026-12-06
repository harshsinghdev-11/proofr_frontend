export type FactsDto = {
  education: string[];
  companies: string[];
  skills: string[];
  interests: string[];
};

export type MatchPreferences = {
  topK?: number;
  minScore?: number;
  useEmbedding?: boolean;
  sectors?: string[];
  companyNames?: string[];
  excludeFounderIds?: string[];
};

export type ManualProfile = FactsDto & { fullName?: string };

export type MatchRequestJson =
  | { source: "manual"; manualProfile: ManualProfile; preferences: MatchPreferences }
  | {
      source: "existing";
      profileId: string;
      factsOverride?: FactsDto;
      preferences: MatchPreferences;
    };

export type FounderMatchDto = {
  founderId: string;
  fullName: string;
  companyName: string;
  domain: string;
  sector: string;
  scores: { final: number; fact: number; embed: number };
  overlapCounts: Record<string, number>;
  evidence: string[];
  rank: number;
};

export type MatchResponse = {
  profileId: string;
  source: "cv" | "manual" | "existing";
  matchVersion: string;
  warnings: string[];
  appliedPreferences: MatchPreferences;
  factsUsed: FactsDto;
  founders: FounderMatchDto[];
  meta: {
    totalCandidates: number;
    returned: number;
    filteredOutByPreferences: number;
  };
};

export type HealthResponse = {
  status: string;
  matchVersion: string;
  warehouse: string;
};

export type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
  };
};

export type OnboardingMode = "cv" | "manual";

export type QuestionMetadata = {
  currentRole: string;
  primaryIndustry: string;
  connectionGoals: string[];
  topics: string[];
};
