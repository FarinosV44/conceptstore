import type { Metadata } from "next";
import Link from "next/link";
import { AxisShape } from "@/components/AxisShape";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { listAxes } from "@/domains/catalog/queries";

export const revalidate = 300;
export const metadata: Metadata = { title: "Narrativas", alternates: { canonical: "/narrativas" } };

export default async function NarrativasPage() {
  const axes = await listAxes();
  return (
    <div className="px-4 py-8 md:px-8">
      <Breadcrumbs items={[{ name: "Narrativas", href: "/narrativas" }]} />
      <h1 className="manifiesto mt-6 !text-[clamp(2.75rem,8vw,7rem)]">Narrativas</h1>
      <ul className="mt-12 divide-y divide-tinta border-y border-tinta">
        {axes.map((a) => (
          <li key={a.id}>
            <Link href={`/narrativas/${a.slug}`} className="eje grid items-center gap-6 py-8 md:grid-cols-[auto_1fr_2fr]">
              <AxisShape shape={a.shape} className="eje-forma h-16 w-16 text-cobalto" />
              <span className="titular">{a.name}</span>
              <span className="prosa">{a.intro}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
