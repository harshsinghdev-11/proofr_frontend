import type {
  ApiErrorPayload,
  FactsDto,
  HealthResponse,
  ManualProfile,
  MatchPreferences,
  MatchRequestJson,
  MatchResponse,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8000/api/v1";

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 0, code = "network_error") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  let code = "http_error";
  let message = `Request failed with status ${res.status}.`;
  try {
    const data = (await res.json()) as ApiErrorPayload;
    if (data?.error?.code) code = data.error.code;
    if (data?.error?.message) message = data.error.message;
  } catch {
    // Keep fallback error info
  }
  return new ApiClientError(message, res.status, code);
}

export async function checkApiHealth(): Promise<HealthResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) {
      throw await parseErrorResponse(res);
    }
    return (await res.json()) as HealthResponse;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    throw new ApiClientError(
      "Could not reach the Proofr backend at " + API_BASE_URL,
      0,
      "network_error"
    );
  }
}

export async function matchWithCv(params: {
  file: File;
  preferences: MatchPreferences;
  factsOverride?: FactsDto;
}): Promise<MatchResponse> {
  const formData = new FormData();
  formData.append("cv", params.file);
  formData.append("preferences", JSON.stringify(params.preferences));
  if (params.factsOverride) {
    formData.append("factsOverride", JSON.stringify(params.factsOverride));
  }

  try {
    const res = await fetch(`${API_BASE_URL}/match`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      throw await parseErrorResponse(res);
    }
    return (await res.json()) as MatchResponse;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    throw new ApiClientError(
      "Unable to connect to the matching API. Make sure `uv run proofr-api` is running in backend/.",
      0,
      "network_error"
    );
  }
}

export async function matchWithManualProfile(params: {
  manualProfile: ManualProfile;
  preferences: MatchPreferences;
}): Promise<MatchResponse> {
  const payload: MatchRequestJson = {
    source: "manual",
    manualProfile: params.manualProfile,
    preferences: params.preferences,
  };

  return postJsonMatch(payload);
}

export async function matchWithExistingProfile(params: {
  profileId: string;
  preferences: MatchPreferences;
  factsOverride?: FactsDto;
}): Promise<MatchResponse> {
  const payload: MatchRequestJson = {
    source: "existing",
    profileId: params.profileId,
    preferences: params.preferences,
    ...(params.factsOverride ? { factsOverride: params.factsOverride } : {}),
  };

  return postJsonMatch(payload);
}

async function postJsonMatch(payload: MatchRequestJson): Promise<MatchResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/match`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw await parseErrorResponse(res);
    }
    return (await res.json()) as MatchResponse;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    throw new ApiClientError(
      "Unable to connect to the matching API. Make sure `uv run proofr-api` is running in backend/.",
      0,
      "network_error"
    );
  }
}
