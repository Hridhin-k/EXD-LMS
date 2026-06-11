/** Google OAuth uses `picture`; some providers use `avatar_url`. */
export function avatarFromUserMetadata(
  metadata: Record<string, unknown> | null | undefined
): string | null {
  if (!metadata) return null;
  const picture = metadata.picture;
  const avatarUrl = metadata.avatar_url;
  if (typeof picture === "string" && picture.trim()) return picture.trim();
  if (typeof avatarUrl === "string" && avatarUrl.trim()) return avatarUrl.trim();
  return null;
}
