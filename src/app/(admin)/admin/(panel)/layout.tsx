import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Sidebar } from "@/components/admin/sidebar";
import { logout } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const newCount = await prisma.inquiry.count({ where: { status: "NEW" } });
  return (
    <div className="min-h-dvh">
      <Sidebar user={user} newCount={newCount} logout={logout} />
      <main className="adm-main px-4 py-8 sm:px-6 lg:ms-[17.5rem] lg:px-10 lg:py-12 2xl:px-14">
        <div className="mx-auto max-w-[104rem]">{children}</div>
      </main>
    </div>
  );
}
