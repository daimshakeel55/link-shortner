import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { Earnings } from "@/components/dashboard/earnings";

export default async function EarningsPage() {
  const session = await getSessionUser();
  if (!session || session.isDemo || session.id !== process.env.SHARKVAULT_OWNER_ID) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 md:p-8 xl:p-10">
      <Earnings />
    </div>
  );
}
