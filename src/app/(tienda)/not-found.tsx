import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-24 md:px-8">
      <h1 className="manifiesto">Esta pieza no está aquí</h1>
      <p className="prosa mt-6">Puede que se haya vendido o que el enlace esté mal escrito.</p>
      <Link href="/" className="mt-6 inline-block underline underline-offset-4">Volver a la portada</Link>
    </div>
  );
}
