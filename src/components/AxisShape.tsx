// Cada eje curatorial tiene una forma propia. Son parte de la identidad de la marca.
type Props = { shape: string; className?: string; color?: string };

export function AxisShape({ shape, className, color = "currentColor" }: Props) {
  const common = { fill: color };
  const body = (() => {
    switch (shape) {
      case "horizonte": // Territorio: línea de tierra y sol bajo
        return (
          <>
            <rect x="4" y="58" width="92" height="10" {...common} />
            <path d="M28 58a22 22 0 0 1 44 0z" {...common} />
          </>
        );
      case "circulo": // Cuerpo
        return <circle cx="50" cy="50" r="38" {...common} />;
      case "arco": // Memoria
        return <path d="M12 88V50a38 38 0 0 1 76 0v38H70V50a20 20 0 0 0-40 0v38z" {...common} />;
      case "anillo": // Periferias: el centro vacío
        return <path fillRule="evenodd" d="M50 10a40 40 0 1 1 0 80 40 40 0 0 1 0-80zm0 24a16 16 0 1 0 0 32 16 16 0 0 0 0-32z" {...common} />;
      case "bloque": // Materia
        return <path d="M14 30l36-18 36 18v40L50 88 14 70z" {...common} />;
      case "par": // Diálogos
        return (
          <>
            <rect x="8" y="28" width="38" height="56" {...common} />
            <circle cx="70" cy="44" r="22" {...common} />
          </>
        );
      default:
        return <rect x="20" y="20" width="60" height="60" {...common} />;
    }
  })();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      {body}
    </svg>
  );
}
