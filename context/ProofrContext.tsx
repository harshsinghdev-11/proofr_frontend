"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createEmailTrack,
  deleteEmailTrack,
  fetchCurrentUser,
  fetchEmailTracks,
  logoutUser,
  updateEmailTrackStatus,
  updateUserProfile,
} from "@/lib/api";
import type {
  AuthUser,
  CreateTrackInput,
  EmailTrack,
  FactsDto,
  ManualProfile,
  MatchPreferences,
  MatchResponse,
  OnboardingMode,
  QuestionMetadata,
  TrackStatus,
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

function syncLocalStateFromUser(authUser: AuthUser) {
  writePersistedState((prev) => {
    const hasLocalFacts =
      prev.manualProfile.education.length > 0 ||
      prev.manualProfile.companies.length > 0 ||
      prev.manualProfile.skills.length > 0 ||
      prev.manualProfile.interests.length > 0;

    const userFacts = authUser.facts ?? {
      education: [],
      companies: [],
      skills: [],
      interests: [],
    };

    return {
      ...prev,
      matchResult: prev.matchResult ?? authUser.lastMatchResult ?? null,
      isDemoMode: prev.matchResult ? prev.isDemoMode : false,
      manualProfile: {
        fullName: prev.manualProfile.fullName || authUser.fullName || "",
        education: hasLocalFacts ? prev.manualProfile.education : userFacts.education ?? [],
        companies: hasLocalFacts ? prev.manualProfile.companies : userFacts.companies ?? [],
        skills: hasLocalFacts ? prev.manualProfile.skills : userFacts.skills ?? [],
        interests: hasLocalFacts ? prev.manualProfile.interests : userFacts.interests ?? [],
      },
      questionMeta: {
        ...prev.questionMeta,
        currentRole: prev.questionMeta.currentRole || authUser.currentRole || "",
      },
    };
  });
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
  persistMatchResult: (result: MatchResponse | null, isDemo?: boolean) => void;
  isDemoMode: boolean;
  updateFactsUsed: (facts: FactsDto) => void;
  resetFlow: () => void;

  // Auth & Outreach Tracking state
  user: AuthUser | null;
  authChecked: boolean;
  tracks: EmailTrack[];
  tracksLoading: boolean;
  setAuthenticatedUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<AuthUser | null>;
  refreshTracks: () => Promise<void>;
  logEmailTrack: (input: CreateTrackInput) => Promise<EmailTrack | null>;
  changeTrackStatus: (trackId: string, status: TrackStatus) => Promise<EmailTrack | null>;
  removeTrack: (trackId: string) => Promise<void>;
  logout: () => Promise<void>;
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

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [tracks, setTracks] = useState<EmailTrack[]>([]);
  const [tracksLoading, setTracksLoading] = useState(false);

  const userRef = useRef<AuthUser | null>(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const loadTracksInternal = useCallback(async () => {
    setTracksLoading(true);
    try {
      const list = await fetchEmailTracks();
      setTracks(list);
    } catch {
      // Leave existing tracks intact on transient error
    } finally {
      setTracksLoading(false);
    }
  }, []);

  const refreshTracks = useCallback(async () => {
    if (!userRef.current) {
      setTracks([]);
      return;
    }
    await loadTracksInternal();
  }, [loadTracksInternal]);

  const setAuthenticatedUser = useCallback(
    (nextUser: AuthUser | null) => {
      userRef.current = nextUser;
      setUser(nextUser);
      if (nextUser) {
        syncLocalStateFromUser(nextUser);
        void loadTracksInternal();
      } else {
        setTracks([]);
      }
    },
    [loadTracksInternal]
  );

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const current = await fetchCurrentUser();
      userRef.current = current;
      setUser(current);
      if (current) {
        syncLocalStateFromUser(current);
        await loadTracksInternal();
      } else {
        setTracks([]);
      }
      return current;
    } catch {
      return null;
    } finally {
      setAuthChecked(true);
    }
  }, [loadTracksInternal]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = await fetchCurrentUser();
        if (!active) return;
        userRef.current = current;
        setUser(current);
        if (current) {
          syncLocalStateFromUser(current);
          await loadTracksInternal();
        }
      } catch {
        // Unauthenticated or backend unreachable
      } finally {
        if (active) setAuthChecked(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadTracksInternal]);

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

  const persistMatchResult = useCallback((result: MatchResponse | null, isDemo = false) => {
    writePersistedState((prev) => ({
      ...prev,
      matchResult: result,
      isDemoMode: isDemo,
    }));

    if (result && !isDemo && userRef.current) {
      void updateUserProfile({
        latestProfileId: result.profileId,
        facts: result.factsUsed,
        lastMatchResult: result,
      })
        .then((updatedUser) => {
          userRef.current = updatedUser;
          setUser(updatedUser);
        })
        .catch(() => {
          // Non-fatal sync error; local session state already updated
        });
    }
  }, []);

  const setMatchResult = persistMatchResult;

  const updateFactsUsed = useCallback((facts: FactsDto) => {
    writePersistedState((prev) => ({
      ...prev,
      matchResult: prev.matchResult
        ? { ...prev.matchResult, factsUsed: facts }
        : prev.matchResult,
    }));

    if (userRef.current) {
      void updateUserProfile({ facts })
        .then((updatedUser) => {
          userRef.current = updatedUser;
          setUser(updatedUser);
        })
        .catch(() => {
          // Non-fatal sync error
        });
    }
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

  const logEmailTrack = useCallback(
    async (input: CreateTrackInput): Promise<EmailTrack | null> => {
      if (!userRef.current) return null;
      const created = await createEmailTrack(input);
      setTracks((prev) => [
        created,
        ...prev.filter((item) => item.trackId !== created.trackId),
      ]);
      return created;
    },
    []
  );

  const changeTrackStatus = useCallback(
    async (trackId: string, status: TrackStatus): Promise<EmailTrack | null> => {
      const updated = await updateEmailTrackStatus(trackId, status);
      setTracks((prev) =>
        prev.map((item) => (item.trackId === trackId ? updated : item))
      );
      return updated;
    },
    []
  );

  const removeTrack = useCallback(async (trackId: string): Promise<void> => {
    await deleteEmailTrack(trackId);
    setTracks((prev) => prev.filter((item) => item.trackId !== trackId));
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } catch {
      // Clear local session even if request fails
    }
    userRef.current = null;
    setUser(null);
    setTracks([]);
    resetFlow();
    try {
      window.localStorage.removeItem(PROFILE_ID_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, [resetFlow]);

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
        persistMatchResult,
        isDemoMode: state.isDemoMode,
        updateFactsUsed,
        resetFlow,
        user,
        authChecked,
        tracks,
        tracksLoading,
        setAuthenticatedUser,
        refreshUser,
        refreshTracks,
        logEmailTrack,
        changeTrackStatus,
        removeTrack,
        logout,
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
