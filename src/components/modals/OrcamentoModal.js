import { useState } from "react";
import { Target, X, Check, Trash2, Loader2 } from "lucide-react";
import { CATEGORIAS_FIXAS } from "../../utils/formatters";

const CATEGORIAS_ORCAMENTO = CATEGORIAS_FIXAS.filter(
  (c) => c !== "Salário" && c !== "Adiantamento" && c !== "Transferencia"
);

export default function OrcamentoModal({
  orcamentos,
  moedaGlobal,
  onSaveAll,
  onClose,
}) {
  const [valores, setValores] = useState(() => {
    const map = {};
    CATEGORIAS_ORCAMENTO.forEach((cat) => {
      const item = orcamentos[cat];
      map[cat] = item ? String(item.limite) : "";
    });
    return map;
  });
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSalvando(true);
    await onSaveAll(valores);
    setSalvando(false);
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card gf-modal"
        style={{ width: 470 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>
            <Target size={18} style={{ color: "var(--apple-blue)" }} />
            Tetos por Categoria ({moedaGlobal})
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "var(--color-muted)" }}>
          Defina o limite mensal de gastos. Deixe vazio para remover o teto da categoria.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="budget-modal-list">
            {CATEGORIAS_ORCAMENTO.map((cat) => (
              <div key={cat} className="budget-modal-row">
                <span style={{ fontSize: 13, fontWeight: 600 }}>{cat}</span>
                <input
                  type="number"
                  className="gf-input"
                  style={{ height: 36, fontSize: 13 }}
                  placeholder="Sem teto"
                  min="0"
                  step="0.01"
                  value={valores[cat]}
                  onChange={(e) =>
                    setValores((prev) => ({ ...prev, [cat]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="modal-close-btn"
                  style={{ width: 28, height: 28 }}
                  title="Limpar teto"
                  onClick={() =>
                    setValores((prev) => ({ ...prev, [cat]: "" }))
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="modal-btn-confirm" disabled={salvando}>
              {salvando ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
              {salvando ? "Salvando..." : "Salvar Tetos"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
