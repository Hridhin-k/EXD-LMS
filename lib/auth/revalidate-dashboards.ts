import { revalidatePath } from "next/cache";

/** Revalidate dashboard routes after leave/late mutations. */
export function revalidateAfterLeaveChange() {
  revalidatePath("/employee");
  revalidatePath("/employee/leaves");
  revalidatePath("/team-lead");
  revalidatePath("/team-lead/leaves");
  revalidatePath("/team-lead/approvals");
  revalidatePath("/manager");
  revalidatePath("/manager/leaves");
  revalidatePath("/manager/approvals");
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
}

export function revalidateAfterLateChange() {
  revalidatePath("/employee");
  revalidatePath("/employee/late");
  revalidatePath("/team-lead");
  revalidatePath("/team-lead/attendance");
  revalidatePath("/team-lead/late");
  revalidatePath("/team-lead/team");
  revalidatePath("/manager");
  revalidatePath("/manager/attendance");
  revalidatePath("/manager/late");
  revalidatePath("/admin");
  revalidatePath("/admin/late");
}
