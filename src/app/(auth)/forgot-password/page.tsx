import { RecoveryForm } from "@/components/auth/recovery-form";

export default async function ForgotPasswordPage({ searchParams }: {
  searchParams: Promise<{ expired?: string }>;
}) {
  return <RecoveryForm expired={(await searchParams).expired === "1"} />;
}
