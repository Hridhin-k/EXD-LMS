import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("employee", "intern");
  return children;
}
