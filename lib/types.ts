export type FactsDto = {
  education: string[];
  companies: string[];
  skills: string[];
  interests: string[];
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  links?: string[];
  summary?: string;
  roles?: string[];
  projects?: string[];
  certifications?: string[];
  achievements?: string[];
  publications?: string[];
  languages?: string[];
  volunteering?: string[];
  otherSections?: Record<string, string[]>;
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

export type FounderMatchDto = {
  rank: number;
  founderId: string;
  fullName: string;
  role?: string;
  companyName: string;
  domain: string;
  sector: string;
  sourceUrl?: string;
  email?: string;
  emailLabel?: string;
  scores: { final: number; fact: number; embed: number };
  overlapCounts: Record<string, number>;
  evidence: string[];
};

export type MatchResponse = {
  profileId: string;
  fileName?: string;
  source: "cv" | "manual" | "existing" | string;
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

export type MatchErrorResponse = {
  error: string | { code?: string; message?: string };
  founders?: [];
};

export type DraftEmailTone = "concise" | "warm" | "technical";

export type DraftEmailRequest = {
  profileId: string;
  founderId: string;
  tone?: DraftEmailTone;
  customNote?: string;
  senderName?: string;
};

export type DraftEmailResponse = {
  profileId: string;
  founderId: string;
  founderName: string;
  founderRole: string;
  companyName: string;
  toEmail: string;
  emailLabel: string;
  subject: string;
  body: string;
  evidenceUsed: string[];
  model: string;
  usedFallback: boolean;
};

export type DraftEmailErrorResponse = {
  error: string;
};

export type OnboardingMode = "cv" | "manual";

export type QuestionMetadata = {
  currentRole: string;
  primaryIndustry: string;
  connectionGoals: string[];
  topics: string[];
};

export type AuthUser = {
  userId: string;
  email: string;
  fullName: string;
  currentRole: string;
  latestProfileId: string;
  facts: FactsDto;
  lastMatchResult: MatchResponse | null;
  createdAt: string;
  updatedAt: string;
};

export type TrackChannel = "gmail" | "mailto" | "copy" | "manual";

export type TrackStatus = "sent" | "replied" | "interview" | "archived";

export type EmailTrack = {
  trackId: string;
  userId: string;
  profileId: string;
  founderId: string;
  founderName: string;
  founderRole: string;
  companyName: string;
  sector: string;
  toEmail: string;
  subject: string;
  body: string;
  channel: TrackChannel;
  status: TrackStatus;
  sentAt: string;
  updatedAt: string;
};

export type CreateTrackInput = {
  profileId: string;
  founderId: string;
  founderName: string;
  founderRole?: string;
  companyName: string;
  sector?: string;
  toEmail: string;
  subject: string;
  body: string;
  channel: TrackChannel;
};
