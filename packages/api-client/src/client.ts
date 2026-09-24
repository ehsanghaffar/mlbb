
interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...fetchOptions } = options

  // Use relative path for same-origin requests.
  // In production, the API is served from the same domain (e.g. /api/v1/...).
  // In development, Next.js rewrites proxy /api/v1/* to the API server.
  const url = new URL(path, typeof window !== "undefined" ? window.location.origin : "http://localhost")
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })
  }

  try {
    const response = await fetch(url.toString(), {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...headers
      }
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }))
      throw new Error(error.error || `HTTP ${response.status}`)
    }

    if (response.status === 204) {
      return undefined as T
    }

    console.log("res", response.json())
    return response.json()
  } catch (error) {
    // Network error or other fetch failure - return a structured error
    if (error instanceof TypeError && error.message.includes("fetch failed")) {
      // Network error (ECONNREFUSED, etc.) - return a default error response
      throw new Error(`API unavailable: ${path}`)
    }
    throw error
  }
}

export const api = {
  get: <T>(path: string, params?: Record<string, string>) => 
    request<T>(path, { method: "GET", params }),
  
  post: <T>(path: string, body: unknown) => 
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  
  put: <T>(path: string, body: unknown) => 
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  
  patch: <T>(path: string, body: unknown) => 
    request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  
  delete: <T>(path: string) => 
    request<T>(path, { method: "DELETE" })
}