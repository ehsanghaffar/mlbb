/**
 * Mock Next.js server utilities for testing
 * Provides mock implementations of NextRequest and NextResponse
 */

export class NextRequest {
  url: string
  method: string
  headers: Headers
  body: unknown
  nextUrl: {
    searchParams: URLSearchParams
  }
  json: () => Promise<unknown>

  constructor(
    input: string | URL | Request,
    init?: RequestInit
  ) {
    this.url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    this.method = init?.method || 'GET'
    this.headers = new Headers(init?.headers)

    // Parse URL to extract search params
    const url = new URL(this.url, 'http://localhost')
    this.nextUrl = {
      searchParams: url.searchParams,
    }

    this.body = null

    // Default json implementation - can be overridden in tests
    this.json = async () => {
      if (this.body) {
        return Promise.resolve(this.body)
      }
      return Promise.resolve({})
    }
  }

  async text() {
    return Promise.resolve('')
  }
}

// Extend the type to allow jest mocks
declare module 'next/server' {
  interface NextRequest {
    json: jest.Mock<Promise<unknown>> | (() => Promise<unknown>)
  }
}

export class NextResponse {
  body: unknown
  status: number
  headers: Headers
  statusText: string

  constructor(body?: unknown, init?: ResponseInit) {
    this.body = body
    this.status = init?.status || 200
    this.statusText = init?.statusText || 'OK'
    this.headers = new Headers(init?.headers)
  }

  async json() {
    return Promise.resolve(this.body)
  }

  static json(body: unknown, init?: ResponseInit) {
    return new NextResponse(body, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    })
  }

  static redirect(url: string | URL, status?: number) {
    return new NextResponse(null, {
      status: status || 307,
      headers: {
        Location: typeof url === 'string' ? url : url.href,
      },
    })
  }
}

