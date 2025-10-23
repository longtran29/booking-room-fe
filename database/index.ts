export const NEXT_PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
  _isRetry?: boolean; // Internal flag to prevent infinite retry loops
}

/**
 * Refresh access token using httponly refresh cookie
 */
async function refreshAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${NEXT_PUBLIC_API_BASE_URL}/token/refresh-cookie/`, {
      method: 'POST',
      credentials: 'include', // Send cookies
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.access;
  } catch (error) {
    console.error('Token refresh failed:', error);
    return null;
  }
}

/**
 * Centralized API fetch function with 401 handling and token refresh
 * @param endpoint - API endpoint (e.g., '/rooms', '/bookings/')
 * @param options - Fetch options including requiresAuth flag
 * @returns Response object
 * @throws Error for non-401 errors
 */
export async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { requiresAuth = false, _isRetry = false, headers = {}, ...restOptions } = options;

  const fetchHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  // Add authorization header if required
  if (requiresAuth && typeof window !== 'undefined') {
    const token = localStorage.getItem("access_token");
    if (token) {
      fetchHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const url = `${NEXT_PUBLIC_API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...restOptions,
    headers: fetchHeaders,
    credentials: 'include', // Always include cookies for refresh token
  });

  // Handle 401 Unauthorized - try to refresh token
  if (response.status === 401 && requiresAuth && !_isRetry && typeof window !== 'undefined') {
    // Try to refresh the access token
    const newAccessToken = await refreshAccessToken();

    if (newAccessToken) {
      // Store new access token
      localStorage.setItem("access_token", newAccessToken);

      // Retry the original request with new token
      return apiFetch(endpoint, { ...options, _isRetry: true });
    } else {
      // Refresh failed - clear tokens and redirect to login
      localStorage.removeItem("access_token");
      localStorage.removeItem("is_staff");
      localStorage.removeItem("is_superuser");
      window.location.href = '/login';
      throw new Error("Unauthorized - redirecting to login");
    }
  }

  return response;
}