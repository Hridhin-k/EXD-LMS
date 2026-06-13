import { requireRole } from "@/lib/auth/require-role";

export default async function TeamLeadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("team_lead");
  return children;
}
