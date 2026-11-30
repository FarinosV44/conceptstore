"use client";

import { useActionState } from "react";
import { submitInquiry, type InquiryState } from "@/domains/commerce/inquiry";

const field = "mt-1 w-full border border-tinta bg-white px-3 py-3";

export function InquiryForm({ productId, assisted }: { productId: string; assisted: boolean }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, null);
  if (state?.ok) return <p role="status" className="border border-tinta bg-white p-4">{state.message}</p>;
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="productId" value={productId} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div>
        <label htmlFor="inq-name">Nombre</label>
        <input id="inq-name" name="name" required autoComplete="name" className={field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-email">Correo</label>
          <input id="inq-email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="inq-phone">Teléfono (opcional)</label>
          <input id="inq-phone" name="phone" type="tel" autoComplete="tel" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="inq-msg">{assisted ? "Qué te gustaría saber de la obra" : "Ciudad de envío o comentarios (opcional)"}</label>
        <textarea id="inq-msg" name="message" rows={3} className={field} />
      </div>
      <label className="flex gap-3 text-sm">
        <input type="checkbox" name="privacy" required className="mt-1" />
        <span>Acepto que OBJETA use estos datos solo para contestar a esta solicitud.</span>
      </label>
      {state?.ok === false && <p role="alert" className="text-red-700">{state.message}</p>}
      <button disabled={pending} className="bg-tinta py-4 text-lg text-marfil hover:bg-cobalto disabled:opacity-50">
        {pending ? "Enviando…" : assisted ? "Enviar consulta" : "Enviar solicitud"}
      </button>
    </form>
  );
}
