import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Cesta", robots: { index: false } };

// La cesta y el pago con Stripe Checkout se implementan en el issue #9.
export default function CartPage() {
  return (
    <div className="px-4 py-16 md:px-8">
      <h1 className="titular">Cesta</h1>
      <p className="prosa mt-4">Tu cesta está vacía.</p>
      <Link href="/" className="mt-6 inline-block underline underline-offset-4">Volver a la portada</Link>
    </div>
  );
}
