export function isCronRequestAuthorized(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return request.headers.get("authorization")?.startsWith("Bearer ") ?? false;
}
