/** Minimal shared-secret check for the admin area (replace with real auth for prod). */
export function isAdmin(req: Request): boolean {
  const provided = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD ?? "equinext-admin";
  return !!provided && provided === expected;
}
