
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...fetchOptions } = options
  
  const url = new URL(`${API_BASE_URL}${path}`)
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
      },
      credentials: "include"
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
      throw new Error(`API unavailable: ${API_BASE_URL}${path}`)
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