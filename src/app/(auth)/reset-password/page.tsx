import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { RecoveryForm } from "@/components/auth/recovery-form";

export default async function ResetPasswordPage() {
  if (!(await getSessionUser(false))) redirect("/forgot-password?expired=1");
  return <RecoveryForm reset />;
}
