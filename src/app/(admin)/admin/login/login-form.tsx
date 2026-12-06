"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { login, type LoginState } from "./actions";

const field =
  "w-full min-h-12 rounded-2xl border border-white/10 bg-white/[0.06] ps-11 pe-4 text-[15px] text-white outline-none transition placeholder:text-white/35 focus:border-white/30 focus:bg-white/[0.09] focus:ring-4 focus:ring-white/10";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-white/60">E-Mail</span>
        <span className="relative block">
          <Mail className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-white/40" />
          <input name="email" type="email" required autoComplete="username" placeholder="name@wirida.de" className={field} />
        </span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-white/60">Passwort</span>
        <span className="relative block">
          <Lock className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-white/40" />
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••" className={`${field} pe-12`} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Passwort verbergen" : "Passwort anzeigen"} className="absolute end-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-white/50 hover:text-white">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </label>
      {state.error && (
        <p role="alert" className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-white to-[#d9dbdf] font-semibold text-black shadow-[0_12px_40px_-14px_rgb(255_255_255/0.5)] transition hover:brightness-110 disabled:opacity-70"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Anmelden
      </button>
    </form>
  );
}
