// API Gateway base URL. Set NEXT_PUBLIC_API_URL in .env.local (gateway host port: 3006).
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3006"
).replace(/\/+$/, "");

type QueryValue = string | number | undefined;

interface ApiRequestOptions {
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

// Services report errors either as `error: { code, message }` or as a top-level `message` (analytics-service).
interface ApiErrorBody {
  success?: boolean;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string | undefined,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Sends a GET request to the gateway and returns the whole JSON body (`data` plus any `meta`).
// Throws ApiError for non-2xx or `success: false` responses. Its message is the server message or empty.
export async function apiGet<T>(
  path: string,
  { query, signal }: ApiRequestOptions = {},
): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal,
  });

  const body = (await response.json().catch(() => null)) as
    | (ApiErrorBody & T)
    | null;

  if (!response.ok || !body?.success) {
    throw new ApiError(
      response.status,
      body?.error?.code,
      body?.error?.message ?? body?.message ?? "",
    );
  }

  return body;
}
