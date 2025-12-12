import type { NextRequest } from 'next/server'

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/public/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}

export default function proxy(request: NextRequest) {
    const reqUrl = new URL(request.url);
    console.log(reqUrl.pathname)
}
