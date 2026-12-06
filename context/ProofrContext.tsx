"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  FactsDto,
  ManualProfile,
  MatchPreferences,
  MatchResponse,
  OnboardingMode,
  QuestionMetadata,
} from "@/lib/types";

const SESSION_STORAGE_KEY = "proofr_flow_state_v1";
const PROFILE_ID_STORAGE_KEY = "proofr_profile_id";

const DEFAULT_MANUAL_PROFILE: ManualProfile = {
  fullName: "",
  education: [],
  companies: [],
  skills: [],
  interests: [],
};

const DEFAULT_PREFERENCES: MatchPreferences = {
  topK: 10,
  minScore: 0.0,
  useEmbedding: true,
  sectors: [],
  companyNames: [],
  excludeFounderIds: [],
};

const DEFAULT_QUESTION_META: QuestionMetadata = {
  currentRole: "",
  primaryIndustry: "All Sectors",
  connectionGoals: [],
  topics: [],
};

type PersistedState = {
  mode: OnboardingMode;
  cvFileMeta: { name: string; size: number } | null;
  manualProfile: ManualProfile;
  preferences: MatchPreferences;
  questionMeta: QuestionMetadata;
  matchResult: MatchResponse | null;
  isDemoMode: boolean;
};

const DEFAULT_PERSISTED_STATE: PersistedState = {
  mode: "cv",
  cvFileMeta: null,
  manualProfile: DEFAULT_MANUAL_PROFILE,
  preferences: DEFAULT_PREFERENCES,
  questionMeta: DEFAULT_QUESTION_META,
  matchResult: null,
  isDemoMode: false,
};

let cachedClientState: PersistedState | null = null;
const listeners = new Set<() => void>();

function readPersistedState(): PersistedState {
  if (cachedClientState) return cachedClientState;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      cachedClientState = {
        mode: parsed.mode === "manual" ? "manual" : "cv",
        cvFileMeta: parsed.cvFileMeta ?? null,
        manualProfile: { ...DEFAULT_MANUAL_PROFILE, ...parsed.manualProfile },
        preferences: { ...DEFAULT_PREFERENCES, ...parsed.preferences },
        questionMeta: { ...DEFAULT_QUESTION_META, ...parsed.questionMeta },
        matchResult: parsed.matchResult ?? null,
        isDemoMode: Boolean(parsed.isDemoMode),
      };
      return cachedClientState;
    }
  } catch {
    // Ignore corrupt session storage
  }
  cachedClientState = DEFAULT_PERSISTED_STATE;
  return cachedClientState;
}

function writePersistedState(updater: (prev: PersistedState) => PersistedState) {
  const prev = readPersistedState();
  const next = updater(prev);
  cachedClientState = next;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
    if (next.matchResult?.profileId && !next.isDemoMode) {
      window.localStorage.setItem(PROFILE_ID_STORAGE_KEY, next.matchResult.profileId);
    }
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED_STATE;
}

const emptySubscribe = () => () => {};

type ProofrContextValue = {
  hydrated: boolean;
  mode: OnboardingMode;
  setMode: (mode: OnboardingMode) => void;
  cvFile: File | null;
  cvFileMeta: { name: string; size: number } | null;
  setCvFile: (file: File | null) => void;
  manualProfile: ManualProfile;
  setManualProfile: React.Dispatch<React.SetStateAction<ManualProfile>>;
  preferences: MatchPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<MatchPreferences>>;
  questionMeta: QuestionMetadata;
  setQuestionMeta: React.Dispatch<React.SetStateAction<QuestionMetadata>>;
  matchResult: MatchResponse | null;
  setMatchResult: (result: MatchResponse | null, isDemo?: boolean) => void;
  isDemoMode: boolean;
  updateFactsUsed: (facts: FactsDto) => void;
  resetFlow: () => void;
};

const ProofrContext = createContext<ProofrContextValue | null>(null);

export function ProofrProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const state = useSyncExternalStore(
    subscribeStore,
    readPersistedState,
    getServerSnapshot
  );

  // File objects cannot be serialized in sessionStorage, so keep the File reference in memory
  const [cvFile, setCvFileState] = useState<File | null>(null);

  const setMode = useCallback((nextMode: OnboardingMode) => {
    writePersistedState((prev) => ({ ...prev, mode: nextMode }));
  }, []);

  const setCvFile = useCallback((file: File | null) => {
    setCvFileState(file);
    writePersistedState((prev) => ({
      ...prev,
      cvFileMeta: file ? { name: file.name, size: file.size } : null,
    }));
  }, []);

  const setManualProfile: React.Dispatch<React.SetStateAction<ManualProfile>> = useCallback(
    (action) => {
      writePersistedState((prev) => ({
        ...prev,
        manualProfile:
          typeof action === "function" ? action(prev.manualProfile) : action,
      }));
    },
    []
  );

  const setPreferences: React.Dispatch<React.SetStateAction<MatchPreferences>> = useCallback(
    (action) => {
      writePersistedState((prev) => ({
        ...prev,
        preferences:
          typeof action === "function" ? action(prev.preferences) : action,
      }));
    },
    []
  );

  const setQuestionMeta: React.Dispatch<React.SetStateAction<QuestionMetadata>> = useCallback(
    (action) => {
      writePersistedState((prev) => ({
        ...prev,
        questionMeta:
          typeof action === "function" ? action(prev.questionMeta) : action,
      }));
    },
    []
  );

  const setMatchResult = useCallback((result: MatchResponse | null, isDemo = false) => {
    writePersistedState((prev) => ({
      ...prev,
      matchResult: result,
      isDemoMode: isDemo,
    }));
  }, []);

  const updateFactsUsed = useCallback((facts: FactsDto) => {
    writePersistedState((prev) => ({
      ...prev,
      matchResult: prev.matchResult
        ? { ...prev.matchResult, factsUsed: facts }
        : prev.matchResult,
    }));
  }, []);

  const resetFlow = useCallback(() => {
    setCvFileState(null);
    cachedClientState = DEFAULT_PERSISTED_STATE;
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    listeners.forEach((listener) => listener());
  }, []);

  return (
    <ProofrContext.Provider
      value={{
        hydrated,
        mode: state.mode,
        setMode,
        cvFile,
        cvFileMeta: state.cvFileMeta,
        setCvFile,
        manualProfile: state.manualProfile,
        setManualProfile,
        preferences: state.preferences,
        setPreferences,
        questionMeta: state.questionMeta,
        setQuestionMeta,
        matchResult: state.matchResult,
        setMatchResult,
        isDemoMode: state.isDemoMode,
        updateFactsUsed,
        resetFlow,
      }}
    >
      {children}
    </ProofrContext.Provider>
  );
}

export function useProofr() {
  const ctx = useContext(ProofrContext);
  if (!ctx) {
    throw new Error("useProofr must be used inside ProofrProvider");
  }
  return ctx;
}
