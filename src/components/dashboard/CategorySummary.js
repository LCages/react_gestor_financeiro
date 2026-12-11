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
} from "lucide-react";
import { MESES_COMPLETOS, formatarMoeda } from "../../utils/formatters";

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

function CategoryLabel({ name }) {
  const Icon = CATEGORIA_ICONS[name] || MoreHorizontal;
  return (
    <span className="cat-name-cell">
      <span className="cat-icon-pill">
        <Icon size={13} />
      </span>
      {name}
    </span>
  );
}

export default function CategorySummary({
  anoSelecionado,
  onChangeAno,
  mesSelecionado,
  onChangeMes,
  anosDisponiveis,
  resumoCategorias,
  moedaGlobal,
  isMobile,
}) {
  const entries = Object.entries(resumoCategorias);
  const pares = entries.reduce((acc, curr, i, arr) => {
    if (i % 2 === 0) acc.push([curr, arr[i + 1]]);
    return acc;
  }, []);

  const anosLista = anosDisponiveis.length ? anosDisponiveis : [anoSelecionado];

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
                      <CategoryLabel name={cat} />
                    </td>
                    <td
                      className="tabular-nums"
                      style={{
                        color: val >= 0 ? "var(--color-receita)" : "var(--color-despesa)",
                        fontWeight: 600,
                      }}
                    >
                      {formatarMoeda(Math.abs(val), moedaGlobal)}
                    </td>
                  </tr>
                ))
              : pares.map((par, i) => (
                  <tr key={i}>
                    <td>
                      <CategoryLabel name={par[0][0]} />
                    </td>
                    <td
                      className="tabular-nums"
                      style={{
                        color:
                          par[0][1] >= 0 ? "var(--color-receita)" : "var(--color-despesa)",
                        fontWeight: 600,
                      }}
                    >
                      {formatarMoeda(Math.abs(par[0][1]), moedaGlobal)}
                    </td>
                    {par[1] ? (
                      <>
                        <td>
                          <CategoryLabel name={par[1][0]} />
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
                          {formatarMoeda(Math.abs(par[1][1]), moedaGlobal)}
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
