import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata = { title: "Anmelden" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="adm-glass relative overflow-hidden rounded-[32px] p-8 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)] backdrop-blur-2xl sm:p-10">
          <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          <Logo slogan className="h-auto w-56" />
          <h1 className="mt-9 font-wide text-3xl font-semibold tracking-[-0.02em] uppercase"><span className="text-chrome">Admin-Panel</span></h1>
          <p className="mt-2 text-sm text-white/60">Anfragen, Inhalte, Blog und SEO verwalten.</p>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-white/40">© WIRIDA GmbH</p>
      </div>
    </main>
  );
}
