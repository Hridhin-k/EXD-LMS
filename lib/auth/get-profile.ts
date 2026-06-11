import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types/database";
import { avatarFromUserMetadata } from "@/lib/utils/avatar";

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile = data as Profile | null;
  if (!profile) return null;

  if (!profile.avatar_url) {
    const avatarUrl = avatarFromUserMetadata(user.user_metadata);
    if (avatarUrl) {
      await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", user.id);
      return { ...profile, avatar_url: avatarUrl };
    }
  }

  return profile;
}

export async function getProfileRole(
  userId: string
): Promise<Profile["role"] | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return (data as Pick<Profile, "role"> | null)?.role ?? null;
}
