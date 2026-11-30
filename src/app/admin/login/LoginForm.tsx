"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/domains/admin/auth";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className="block">Correo</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="mt-1 w-full border border-tinta bg-white px-3 py-3" />
      </div>
      <div>
        <label htmlFor="password" className="block">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-1 w-full border border-tinta bg-white px-3 py-3" />
      </div>
      {state?.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button disabled={pending} className="bg-tinta py-3 text-marfil disabled:opacity-50">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
