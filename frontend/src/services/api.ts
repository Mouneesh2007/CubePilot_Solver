const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: string[];

  constructor(message: string, status: number, details?: string[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError(
      'Unable to reach the CubePilot backend server. Please verify the backend is running on port 5000.',
      0
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      `Unexpected server response (HTTP ${response.status}).`,
      response.status
    );
  }

  if (!response.ok) {
    const errObj = data as { error?: string; errors?: string[]; message?: string };
    const message =
      errObj?.error ||
      errObj?.errors?.[0] ||
      errObj?.message ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, errObj?.errors);
  }

  return data as T;
}

export async function checkBackendHealth(): Promise<{
  status: string;
  solverReady: boolean;
}> {
  return apiRequest('/health');
}
