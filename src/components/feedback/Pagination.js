import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagina, totalPaginas, onChange }) {
  if (totalPaginas <= 1) return null;

  const inicio = Math.max(1, pagina - 2);
  const fim = Math.min(totalPaginas, pagina + 2);
  const visiveis = Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);

  return (
    <div className="pagination-pill">
      <button
        type="button"
        className="pagination-btn"
        disabled={pagina === 1}
        onClick={() => onChange(pagina - 1)}
        aria-label="Página anterior"
      >
        <ChevronLeft size={16} />
      </button>

      {inicio > 1 && (
        <>
          <button type="button" className="pagination-btn" onClick={() => onChange(1)}>
            1
          </button>
          {inicio > 2 && (
            <span style={{ color: "var(--color-muted)", fontSize: "var(--font-sm)", padding: "0 4px" }}>
              …
            </span>
          )}
        </>
      )}

      {visiveis.map((p) => (
        <button
          key={p}
          type="button"
          className={`pagination-btn ${p === pagina ? "active" : ""}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      {fim < totalPaginas && (
        <>
          {fim < totalPaginas - 1 && (
            <span style={{ color: "var(--color-muted)", fontSize: "var(--font-sm)", padding: "0 4px" }}>
              …
            </span>
          )}
          <button
            type="button"
            className="pagination-btn"
            onClick={() => onChange(totalPaginas)}
          >
            {totalPaginas}
          </button>
        </>
      )}

      <button
        type="button"
        className="pagination-btn"
        disabled={pagina === totalPaginas}
        onClick={() => onChange(pagina + 1)}
        aria-label="Próxima página"
      >
        <ChevronRight size={16} />
      </button>

      <span
        style={{
          color: "var(--color-muted)",
          fontSize: "var(--font-xs)",
          padding: "0 10px",
          borderLeft: "var(--glass-border)",
          marginLeft: 2,
          whiteSpace: "nowrap",
        }}
      >
        {pagina} / {totalPaginas}
      </span>
    </div>
  );
}
