import Link from "next/link";
import { site } from "@/config/site";

const nav = [
  { href: "/arte", label: "Arte" },
  { href: "/objetos-de-diseno", label: "Objetos" },
  { href: "/muebles", label: "Muebles" },
  { href: "/antiguedades", label: "Antigüedades" },
  { href: "/narrativas", label: "Narrativas" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-tinta">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-4 py-3 md:px-8">
        <Link href="/" className="text-2xl font-bold tracking-[-0.06em]" aria-label={`${site.name}, ir al inicio`}>
          {site.name}
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-6 text-[0.95rem]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:underline hover:decoration-cobalto hover:decoration-2 hover:underline-offset-4">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-5 text-[0.95rem]">
          <Link href="/buscar" className="hover:underline">Buscar</Link>
          <Link href="/cesta" className="hover:underline">Cesta</Link>
        </div>
      </div>
      {/* Navegación móvil: desplazable, siempre visible */}
      <nav aria-label="Principal móvil" className="overflow-x-auto border-t border-tinta md:hidden">
        <ul className="flex gap-5 whitespace-nowrap px-4 py-2 text-sm">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href}>{n.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
