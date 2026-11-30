"use client";

import { useActionState } from "react";
import { subscribe, type NewsletterState } from "@/domains/editorial/newsletter";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribe, null);
  return (
    <form action={action} className="max-w-xl">
      <label htmlFor="nl-email" className="block text-lg">
        Tu correo
      </label>
      <div className="mt-2 flex border-b-2 border-tinta">
        <input
          id="nl-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent py-3 text-xl outline-none placeholder:text-piedra"
          placeholder="nombre@dominio.es"
        />
        <button type="submit" disabled={pending} className="px-4 text-lg font-medium text-cobalto disabled:opacity-50">
          {pending ? "Guardando…" : "Avisadme"}
        </button>
      </div>
      {/* Honeypot: invisible para personas */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <p role="status" className={`mt-3 text-sm ${state?.ok === false ? "text-red-700" : "text-piedra"}`}>
        {state?.message ?? "Solo cuando entren piezas nuevas. Sin publicidad de terceros."}
      </p>
    </form>
  );
}
