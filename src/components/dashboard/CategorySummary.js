import { useState } from "react";
import {
  Home,
  ShoppingCart,
  Utensils,
  Car,
  HeartPulse,
  Repeat,
  ShoppingBag,
  Compass,
  Briefcase,
  Clock,
  ArrowLeftRight,
  MoreHorizontal,
  LayoutGrid,
  Target,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  MESES_COMPLETOS,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";

const CATEGORIA_ICONS = {
  Moradia: Home,
  Mercado: ShoppingCart,
  Restaurante: Utensils,
  Transporte: Car,
  "Saúde": HeartPulse,
  Assinaturas: Repeat,
  Compras: ShoppingBag,
  Passeio: Compass,
  "Salário": Briefcase,
  Adiantamento: Clock,
  Transferencia: ArrowLeftRight,
  Outros: MoreHorizontal,
};

function getBudgetColor(pct) {
  if (pct >= 95) return "var(--color-despesa)";
  if (pct >= 70) return "var(--color-warning)";
  return "var(--color-receita)";
}

export default function CategorySummary({
  anoSelecionado,
  mesSelecionado,
  resumoCategorias,
  gastosCategorias = {},
  orcamentosConvertidos = {},
  onOpenOrcamentos,
  onSelectCategoria,
  moedaGlobal,
  saldoVisivel = true,
}) {
  const [mostrarZeradas, setMostrarZeradas] = useState(false);

  const todas = Object.entries(resumoCategorias);
  const ativas = todas.filter(([cat, val]) => {
    const gasto = gastosCategorias[cat] || 0;
    const teto = orcamentosConvertidos[cat] || 0;
    return val !== 0 || gasto > 0 || teto > 0;
  });

  const exibidas =
    mostrarZeradas || ativas.length === 0 ? todas : ativas;
  const qtdOcultas = todas.length - ativas.length;

  const exibir = (v) => {
    const fmt = formatarMoeda(v, moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  return (
    <section className="main-tab-categorias" style={{ marginTop: 0 }}>
      <div className="section-bar">
        <div className="section-heading">
          <LayoutGrid size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Categorias & Tetos</h2>
          <span className="section-heading-badge">
            {MESES_COMPLETOS[mesSelecionado - 1]} · {anoSelecionado}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {qtdOcultas > 0 && ativas.length > 0 && (
            <button
              type="button"
              className="action-btn"
              style={{ height: 34, fontSize: 12 }}
              onClick={() => setMostrarZeradas((v) => !v)}
            >
              {mostrarZeradas ? <EyeOff size={13} /> : <Eye size={13} />}
              {mostrarZeradas
                ? "Ocultar zeradas"
                : `Mostrar todas (${todas.length})`}
            </button>
          )}

          <button
            type="button"
            className="action-btn btn-primary-pill"
            style={{ height: 34, fontSize: 12 }}
            onClick={onOpenOrcamentos}
          >
            <Target size={14} />
            Definir Tetos
          </button>
        </div>
      </div>

      <div className="tabela-categorias-card">
        {exibidas.map(([cat, val]) => {
          const Icon = CATEGORIA_ICONS[cat] || MoreHorizontal;
          const gasto = gastosCategorias[cat] || 0;
          const teto = orcamentosConvertidos[cat] || 0;
          const temTeto = teto > 0;
          const pct = temTeto ? (gasto / teto) * 100 : 0;
          const corBarra = getBudgetColor(pct);

          return (
            <div
              key={cat}
              className="cat-list-row"
              onClick={() => onSelectCategoria?.(cat)}
              style={{ cursor: "pointer" }}
              title={`Clique para ver lançamentos de ${cat}`}
            >
              <div className="cat-list-main">
                <div className="cat-list-header">
                  <span className="cat-name-cell">
                    <span className="cat-icon-pill">
                      <Icon size={13} />
                    </span>
                    {cat}
                  </span>
                </div>

                {temTeto && (
                  <div className="budget-meta" style={{ marginTop: 2 }}>
                    <div className="budget-bar-track" style={{ maxWidth: 320 }}>
                      <div
                        className="budget-bar-fill"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          background: corBarra,
                        }}
                      />
                    </div>
                    <div className="budget-label-row tabular-nums">
                      <span>
                        {exibir(gasto)} / {exibir(teto)}
                      </span>
                      <span style={{ color: corBarra, fontWeight: 700 }}>
                        {pct.toFixed(0)}%
                        {pct >= 100
                          ? " · Excedido"
                          : pct >= 95
                          ? " · No limite"
                          : ""}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <span
                className="tabular-nums"
                style={{
                  color:
                    val === 0
                      ? "var(--color-muted)"
                      : val > 0
                      ? "var(--color-receita)"
                      : "var(--color-despesa)",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {exibir(Math.abs(val))}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
