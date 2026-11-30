import Link from "next/link";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-tinta text-marfil">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <p className="text-4xl font-bold tracking-[-0.06em]">{site.name}</p>
          <p className="mt-3 max-w-sm text-marfil/70">{site.tagline}. Nombre y dominio provisionales.</p>
        </div>
        <nav aria-label="Tienda">
          <ul className="space-y-2">
            <li><Link href="/arte">Arte</Link></li>
            <li><Link href="/objetos-de-diseno">Objetos de diseño</Link></li>
            <li><Link href="/iluminacion">Iluminación</Link></li>
            <li><Link href="/libros">Libros</Link></li>
          </ul>
        </nav>
        <nav aria-label="Información">
          <ul className="space-y-2 text-marfil/70">
            {/* Textos legales pendientes de redacción y revisión profesional (issue #12) */}
            <li>Envíos y devoluciones</li>
            <li>Condiciones de compra</li>
            <li>Privacidad y cookies</li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
