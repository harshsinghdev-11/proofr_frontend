import { buildPdfFromManualProfile } from "./manualPdf";
import type {
  AuthUser,
  CreateTrackInput,
  DraftEmailErrorResponse,
  DraftEmailRequest,
  DraftEmailResponse,
  EmailTrack,
  FactsDto,
  ManualProfile,
  MatchErrorResponse,
  MatchPreferences,
  MatchResponse,
  TrackStatus,
} from "./types";

const MAX_CV_BYTES = 10 * 1024 * 1024; // 10 MB

export class ApiClientError extends Error {
  status: number;
  code: string;
  isColdStart: boolean;

  constructor(message: string, status = 0, code = "network_error") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.isColdStart = status === 503 || status === 504;
  }
}

export interface MatchCvOptions {
  topK?: number;
  minScore?: number;
  useEmbedding?: boolean;
  sectors?: string;
  companyNames?: string;
  signal?: AbortSignal;
}

function preferencesToOptions(
  preferences: MatchPreferences,
  signal?: AbortSignal
): MatchCvOptions {
  return {
    topK: preferences.topK ?? 10,
    minScore: preferences.minScore ?? 0.0,
    useEmbedding: preferences.useEmbedding ?? true,
    sectors: (preferences.sectors ?? []).join(", "),
    companyNames: (preferences.companyNames ?? []).join(", "),
    signal,
  };
}

export async function uploadCvForMatching(
  file: File,
  options: MatchCvOptions = {}
): Promise<MatchResponse> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    throw new ApiClientError("Please select a valid .pdf file.", 400, "invalid_file_type");
  }
  if (file.size === 0) {
    throw new ApiClientError("The selected PDF file is empty.", 400, "empty_file");
  }
  if (file.size > MAX_CV_BYTES) {
    throw new ApiClientError(
      "PDF file size must be 10 MB or smaller.",
      413,
      "file_too_large"
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("top_k", String(options.topK ?? 10));
  formData.append("min_score", String(options.minScore ?? 0.0));
  formData.append("use_embedding", String(options.useEmbedding ?? true));
  formData.append("sectors", options.sectors ?? "");
  formData.append("company_names", options.companyNames ?? "");

  let response: Response;
  try {
    // Do NOT set Content-Type manually; browser sets multipart boundary automatically.
    response = await fetch("/api/match", {
      method: "POST",
      body: formData,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiClientError(
      "Could not reach /api/match. Check your internet connection and retry.",
      0,
      "network_error"
    );
  }

  let data: MatchResponse | MatchErrorResponse | null = null;
  try {
    data = (await response.json()) as MatchResponse | MatchErrorResponse;
  } catch {
    throw new ApiClientError(
      `Unexpected server response (${response.status}).`,
      response.status,
      "invalid_response"
    );
  }

  if (!response.ok || (data && "error" in data && data.error)) {
    let errorMessage = `Request failed with status ${response.status}`;
    let errorCode = response.status === 503 ? "gpu_waking_up" : "match_failed";

    if (data && "error" in data && data.error) {
      if (typeof data.error === "string") {
        errorMessage = data.error;
      } else {
        if (data.error.code) errorCode = data.error.code;
        if (data.error.message) errorMessage = data.error.message;
      }
    }
    throw new ApiClientError(errorMessage, response.status, errorCode);
  }

  return data as MatchResponse;
}

export async function matchWithCv(params: {
  file: File;
  preferences: MatchPreferences;
  signal?: AbortSignal;
}): Promise<MatchResponse> {
  return uploadCvForMatching(
    params.file,
    preferencesToOptions(params.preferences, params.signal)
  );
}

export async function matchWithManualProfile(params: {
  manualProfile: ManualProfile;
  preferences: MatchPreferences;
  signal?: AbortSignal;
}): Promise<MatchResponse> {
  const pdfFile = buildPdfFromManualProfile(params.manualProfile);
  const result = await uploadCvForMatching(
    pdfFile,
    preferencesToOptions(params.preferences, params.signal)
  );
  return {
    ...result,
    source: "manual",
  };
}

export async function matchWithExistingProfile(params: {
  profileId: string;
  preferences: MatchPreferences;
  factsOverride?: FactsDto;
  fullName?: string;
  signal?: AbortSignal;
}): Promise<MatchResponse> {
  const facts: FactsDto = params.factsOverride ?? {
    education: [],
    companies: [],
    skills: [],
    interests: [],
  };
  const pdfFile = buildPdfFromManualProfile(
    { ...facts, fullName: params.fullName },
    `profile-${params.profileId.slice(0, 8)}.pdf`
  );
  return uploadCvForMatching(
    pdfFile,
    preferencesToOptions(params.preferences, params.signal)
  );
}

export async function draftPersonalizedEmail(
  params: DraftEmailRequest & { signal?: AbortSignal }
): Promise<DraftEmailResponse> {
  let response: Response;
  try {
    response = await fetch("/api/draft-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profileId: params.profileId,
        founderId: params.founderId,
        tone: params.tone ?? "concise",
        customNote: params.customNote ?? "",
        senderName: params.senderName ?? "",
      }),
      signal: params.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiClientError(
      "Could not reach /api/draft-email. Check your connection and retry.",
      0,
      "network_error"
    );
  }

  let data: DraftEmailResponse | DraftEmailErrorResponse | null = null;
  try {
    data = (await response.json()) as DraftEmailResponse | DraftEmailErrorResponse;
  } catch {
    throw new ApiClientError(
      `Unexpected email draft response (${response.status}).`,
      response.status,
      "invalid_response"
    );
  }

  if (!response.ok || (data && "error" in data && data.error)) {
    const message =
      data && "error" in data && typeof data.error === "string"
        ? data.error
        : `Draft request failed with status ${response.status}`;
    throw new ApiClientError(
      message,
      response.status,
      response.status === 503 ? "gpu_waking_up" : "draft_failed"
    );
  }

  return data as DraftEmailResponse;
}

type ApiErrorBody = {
  error?: string | { code?: string; message?: string };
  message?: string;
};

async function requestJson<T>(
  url: string,
  init: RequestInit = {},
  fallbackError = "Request failed."
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      credentials: "include",
      ...init,
      headers: {
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiClientError(
      `Could not reach ${url}. Check your connection and retry.`,
      0,
      "network_error"
    );
  }

  let data: (T & ApiErrorBody) | null = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text) as T & ApiErrorBody;
    } catch {
      if (!response.ok) {
        throw new ApiClientError(
          `Unexpected server response (${response.status}).`,
          response.status,
          "invalid_response"
        );
      }
    }
  }

  if (!response.ok) {
    let errorMessage = `${fallbackError} (${response.status})`;
    let errorCode = "request_failed";

    if (data?.error) {
      if (typeof data.error === "string") {
        errorMessage = data.error;
      } else {
        if (data.error.message) errorMessage = data.error.message;
        if (data.error.code) errorCode = data.error.code;
      }
    } else if (data?.message) {
      errorMessage = data.message;
    }

    throw new ApiClientError(errorMessage, response.status, errorCode);
  }

  return (data ?? ({} as T)) as T;
}

function unwrapUser(data: AuthUser | { user: AuthUser }): AuthUser {
  if (data && typeof data === "object" && "user" in data && data.user) {
    return data.user;
  }
  return data as AuthUser;
}

function unwrapTrack(data: EmailTrack | { track: EmailTrack }): EmailTrack {
  if (data && typeof data === "object" && "track" in data && data.track) {
    return data.track;
  }
  return data as EmailTrack;
}

export type SignupInput = {
  fullName: string;
  email: string;
  password: string;
  currentRole?: string;
  latestProfileId?: string;
  facts?: FactsDto;
  lastMatchResult?: MatchResponse | null;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type UpdateProfilePatch = {
  fullName?: string;
  currentRole?: string;
  latestProfileId?: string;
  facts?: FactsDto;
  lastMatchResult?: MatchResponse | null;
};

export type TrackFilters = {
  status?: TrackStatus | "all";
  search?: string;
};

export async function signupUser(input: SignupInput): Promise<AuthUser> {
  const data = await requestJson<AuthUser | { user: AuthUser }>(
    "/api/auth/signup",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "Could not create account"
  );
  return unwrapUser(data);
}

export async function loginUser(input: LoginInput): Promise<AuthUser> {
  const data = await requestJson<AuthUser | { user: AuthUser }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "Could not sign in"
  );
  return unwrapUser(data);
}

export async function logoutUser(): Promise<void> {
  await requestJson<{ ok?: boolean }>(
    "/api/auth/logout",
    {
      method: "POST",
    },
    "Could not sign out"
  );
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await requestJson<AuthUser | { user: AuthUser | null } | null>(
      "/api/auth/me",
      { method: "GET" },
      "Could not check session"
    );
    if (!data) return null;
    if (typeof data === "object" && "user" in data) {
      return data.user ?? null;
    }
    return data as AuthUser;
  } catch (err) {
    if (err instanceof ApiClientError && err.status === 401) {
      return null;
    }
    throw err;
  }
}

export async function fetchUserProfile(): Promise<AuthUser> {
  const data = await requestJson<AuthUser | { user: AuthUser }>(
    "/api/profile",
    { method: "GET" },
    "Could not load profile"
  );
  return unwrapUser(data);
}

export async function updateUserProfile(patch: UpdateProfilePatch): Promise<AuthUser> {
  const data = await requestJson<AuthUser | { user: AuthUser }>(
    "/api/profile",
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    },
    "Could not update profile"
  );
  return unwrapUser(data);
}

export async function fetchEmailTracks(filters?: TrackFilters): Promise<EmailTrack[]> {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters?.search?.trim()) {
    params.set("search", filters.search.trim());
  }
  const qs = params.toString();
  const url = qs ? `/api/tracks?${qs}` : "/api/tracks";

  const data = await requestJson<EmailTrack[] | { tracks: EmailTrack[] }>(
    url,
    { method: "GET" },
    "Could not load outreach tracks"
  );
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.tracks) ? data.tracks : [];
}

export async function createEmailTrack(input: CreateTrackInput): Promise<EmailTrack> {
  const data = await requestJson<EmailTrack | { track: EmailTrack }>(
    "/api/tracks",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "Could not log outreach email"
  );
  return unwrapTrack(data);
}

export async function updateEmailTrackStatus(
  trackId: string,
  status: TrackStatus
): Promise<EmailTrack> {
  const data = await requestJson<EmailTrack | { track: EmailTrack }>(
    `/api/tracks/${encodeURIComponent(trackId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    "Could not update outreach status"
  );
  return unwrapTrack(data);
}

export async function deleteEmailTrack(trackId: string): Promise<void> {
  await requestJson<{ ok?: boolean }>(
    `/api/tracks/${encodeURIComponent(trackId)}`,
    {
      method: "DELETE",
    },
    "Could not delete outreach record"
  );
}
