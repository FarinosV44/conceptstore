import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Acceso al panel", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        <p className="text-3xl font-bold tracking-[-0.06em]">OBJETA</p>
        <h1 className="mt-2 mb-8 text-lg">Panel privado</h1>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
