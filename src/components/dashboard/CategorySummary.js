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

function CategoryCell({ name, gasto, teto, moedaGlobal, saldoVisivel }) {
  const Icon = CATEGORIA_ICONS[name] || MoreHorizontal;
  const temTeto = teto > 0;
  const pct = temTeto ? (gasto / teto) * 100 : 0;
  const corBarra = getBudgetColor(pct);

  const exibir = (v) => {
    const fmt = formatarMoeda(v, moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  return (
    <div>
      <span className="cat-name-cell">
        <span className="cat-icon-pill">
          <Icon size={13} />
        </span>
        {name}
      </span>
      {temTeto && (
        <div className="budget-meta">
          <div className="budget-bar-track">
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
              {pct >= 100 ? " · Excedido" : pct >= 95 ? " · No limite" : ""}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CategorySummary({
  anoSelecionado,
  onChangeAno,
  mesSelecionado,
  onChangeMes,
  anosDisponiveis,
  resumoCategorias,
  gastosCategorias = {},
  orcamentosConvertidos = {},
  onOpenOrcamentos,
  moedaGlobal,
  saldoVisivel = true,
  isMobile,
}) {
  const entries = Object.entries(resumoCategorias);
  const pares = entries.reduce((acc, curr, i, arr) => {
    if (i % 2 === 0) acc.push([curr, arr[i + 1]]);
    return acc;
  }, []);

  const anosLista = anosDisponiveis.length ? anosDisponiveis : [anoSelecionado];

  const renderValor = (val) => {
    const fmt = formatarMoeda(Math.abs(val), moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  return (
    <section className="main-tab-categorias">
      <div className="section-bar">
        <div className="section-heading">
          <LayoutGrid size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Categorias</h2>
          <span className="section-heading-badge">
            {MESES_COMPLETOS[mesSelecionado - 1]} · {anoSelecionado}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="action-btn"
            style={{ height: 36, fontSize: 12 }}
            onClick={onOpenOrcamentos}
          >
            <Target size={14} style={{ color: "var(--apple-blue)" }} />
            Definir Tetos
          </button>

          <div className="button-mm-yy">
            <select
              value={anoSelecionado}
              onChange={(e) => onChangeAno(Number(e.target.value))}
              aria-label="Selecionar ano das categorias"
            >
              {anosLista.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <select
              value={mesSelecionado}
              onChange={(e) => onChangeMes(Number(e.target.value))}
              aria-label="Selecionar mês das categorias"
            >
              {MESES_COMPLETOS.map((nome, i) => (
                <option key={i + 1} value={i + 1}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="tabela-categorias-card">
        <table className="tabela-categorias">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Total</th>
              {!isMobile && (
                <>
                  <th>Categoria</th>
                  <th>Total</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {isMobile
              ? entries.map(([cat, val]) => (
                  <tr key={cat}>
                    <td>
                      <CategoryCell
                        name={cat}
                        gasto={gastosCategorias[cat] || 0}
                        teto={orcamentosConvertidos[cat] || 0}
                        moedaGlobal={moedaGlobal}
                        saldoVisivel={saldoVisivel}
                      />
                    </td>
                    <td
                      className="tabular-nums"
                      style={{
                        color: val >= 0 ? "var(--color-receita)" : "var(--color-despesa)",
                        fontWeight: 600,
                      }}
                    >
                      {renderValor(val)}
                    </td>
                  </tr>
                ))
              : pares.map((par, i) => (
                  <tr key={i}>
                    <td>
                      <CategoryCell
                        name={par[0][0]}
                        gasto={gastosCategorias[par[0][0]] || 0}
                        teto={orcamentosConvertidos[par[0][0]] || 0}
                        moedaGlobal={moedaGlobal}
                        saldoVisivel={saldoVisivel}
                      />
                    </td>
                    <td
                      className="tabular-nums"
                      style={{
                        color:
                          par[0][1] >= 0 ? "var(--color-receita)" : "var(--color-despesa)",
                        fontWeight: 600,
                      }}
                    >
                      {renderValor(par[0][1])}
                    </td>
                    {par[1] ? (
                      <>
                        <td>
                          <CategoryCell
                            name={par[1][0]}
                            gasto={gastosCategorias[par[1][0]] || 0}
                            teto={orcamentosConvertidos[par[1][0]] || 0}
                            moedaGlobal={moedaGlobal}
                            saldoVisivel={saldoVisivel}
                          />
                        </td>
                        <td
                          className="tabular-nums"
                          style={{
                            color:
                              par[1][1] >= 0
                                ? "var(--color-receita)"
                                : "var(--color-despesa)",
                            fontWeight: 600,
                          }}
                        >
                          {renderValor(par[1][1])}
                        </td>
                      </>
                    ) : (
                      <>
                        <td />
                        <td />
                      </>
                    )}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
