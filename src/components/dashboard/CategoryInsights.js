import { useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Target,
  Layers,
  Receipt,
} from "lucide-react";
import {
  CATEGORIAS_FIXAS,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";

export default function CategoryInsights({
  gastosCategorias = {},
  gastosMesAnterior = {},
  orcamentosConvertidos = {},
  qtdDespesasMes = 0,
  totalDespesasMes = 0,
  moedaGlobal,
  saldoVisivel = true,
  onSelectCategoria,
  onOpenOrcamentos,
}) {
  const resumo = useMemo(() => {
    const categoriasGasto = Object.entries(gastosCategorias)
      .filter(
        ([cat, val]) =>
          cat !== "Adiantamento" && cat !== "Transferencia" && val > 0
      )
      .sort((a, b) => b[1] - a[1]);

    // 1. Maior variação vs mês anterior
    let maiorVariacao = null;
    CATEGORIAS_FIXAS.forEach((cat) => {
      if (cat === "Adiantamento" || cat === "Transferencia") return;
      const atual = gastosCategorias[cat] || 0;
      const ant = gastosMesAnterior[cat] || 0;
      const diff = atual - ant;
      if (Math.abs(diff) <= 0) return;
      if (!maiorVariacao || Math.abs(diff) > Math.abs(maiorVariacao.diff)) {
        const pct = ant > 0 ? (diff / ant) * 100 : null;
        maiorVariacao = { cat, atual, ant, diff, pct };
      }
    });

    // 2. Status dos tetos configurados
    const tetosEntries = Object.entries(orcamentosConvertidos).filter(
      ([, limite]) => limite > 0
    );
    let tetosOk = 0;
    let tetosAlerta = 0;
    let tetosExcedidos = 0;
    let critico = null;

    tetosEntries.forEach(([cat, limite]) => {
      const gasto = gastosCategorias[cat] || 0;
      const pct = (gasto / limite) * 100;
      if (pct >= 100) tetosExcedidos += 1;
      else if (pct >= 70) tetosAlerta += 1;
      else tetosOk += 1;

      if (!critico || pct > critico.pct) {
        critico = { cat, gasto, limite, pct };
      }
    });

    // 3. Concentração Top 3
    const top3 = categoriasGasto.slice(0, 3);
    const somaTop3 = top3.reduce((acc, [, v]) => acc + v, 0);
    const pctTop3 =
      totalDespesasMes > 0 ? (somaTop3 / totalDespesasMes) * 100 : 0;

    // 4. Ticket médio de despesa
    const ticketMedio =
      qtdDespesasMes > 0 ? totalDespesasMes / qtdDespesasMes : 0;

    return {
      categoriasAtivasCount: categoriasGasto.length,
      maiorVariacao,
      tetosTotal: tetosEntries.length,
      tetosOk,
      tetosAlerta,
      tetosExcedidos,
      critico,
      top3Nomes: top3.map(([c]) => c),
      pctTop3,
      ticketMedio,
    };
  }, [
    gastosCategorias,
    gastosMesAnterior,
    orcamentosConvertidos,
    qtdDespesasMes,
    totalDespesasMes,
  ]);

  const exibir = (v) => {
    const fmt = formatarMoeda(v, moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  const v = resumo.maiorVariacao;
  const subiu = v ? v.diff > 0 : false;

  const corTeto =
    resumo.tetosTotal === 0
      ? "var(--apple-blue)"
      : resumo.tetosExcedidos > 0
      ? "var(--color-despesa)"
      : resumo.tetosAlerta > 0
      ? "var(--color-warning)"
      : "var(--color-receita)";

  return (
    <section aria-label="Insights das categorias">
      <div className="insights-strip">
        {/* 1. Maior variação vs mês anterior */}
        <div
          className={`insight-cell ${v ? "clickable" : ""}`}
          onClick={v ? () => onSelectCategoria?.(v.cat) : undefined}
          title={v ? `Clique para filtrar lançamentos de ${v.cat}` : undefined}
        >
          <div className="insight-head">
            <span className="insight-label">Variação no mês</span>
            {subiu ? (
              <TrendingUp size={14} style={{ color: "var(--color-despesa)" }} />
            ) : (
              <TrendingDown size={14} style={{ color: "var(--color-receita)" }} />
            )}
          </div>
          <div
            className="insight-value"
            style={{
              fontSize: 17,
              color: !v
                ? "var(--color-text)"
                : subiu
                ? "var(--color-despesa)"
                : "var(--color-receita)",
            }}
          >
            {v ? v.cat : "Estável"}
          </div>
          <div className="insight-foot tabular-nums">
            {v
              ? `${subiu ? "+" : "-"}${exibir(Math.abs(v.diff))}${
                  v.pct !== null
                    ? ` (${subiu ? "+" : ""}${v.pct.toFixed(0)}%)`
                    : " (novo)"
                } vs. mês ant.`
              : "Sem alteração em relação ao mês anterior"}
          </div>
        </div>

        {/* 2. Status dos Tetos */}
        <div
          className="insight-cell clickable"
          onClick={onOpenOrcamentos}
          title="Clique para gerenciar os tetos por categoria"
        >
          <div className="insight-head">
            <span className="insight-label">Tetos do mês</span>
            <Target size={14} style={{ color: corTeto }} />
          </div>
          <div
            className="insight-value tabular-nums"
            style={{ fontSize: 17, color: corTeto }}
          >
            {resumo.tetosTotal === 0
              ? "Sem tetos"
              : resumo.tetosExcedidos > 0
              ? `${resumo.tetosExcedidos} excedido${
                  resumo.tetosExcedidos > 1 ? "s" : ""
                }`
              : resumo.tetosAlerta > 0
              ? `${resumo.tetosAlerta} em atenção`
              : `${resumo.tetosOk}/${resumo.tetosTotal} no limite`}
          </div>
          <div className="insight-foot tabular-nums">
            {resumo.tetosTotal === 0
              ? "Clique para definir limites mensais"
              : resumo.critico
              ? `Maior uso: ${resumo.critico.cat} (${resumo.critico.pct.toFixed(0)}%)`
              : "Todos os tetos sob controle"}
          </div>
        </div>

        {/* 3. Concentração Top 3 */}
        <div className="insight-cell">
          <div className="insight-head">
            <span className="insight-label">Concentração Top 3</span>
            <Layers size={14} style={{ color: "var(--apple-blue)" }} />
          </div>
          <div className="insight-value tabular-nums">
            {!saldoVisivel
              ? "**%"
              : totalDespesasMes > 0
              ? `${resumo.pctTop3.toFixed(0)}%`
              : "0%"}
          </div>
          <div className="insight-foot">
            {resumo.top3Nomes.length > 0
              ? resumo.top3Nomes.join(" · ")
              : "Nenhuma despesa registrada"}
          </div>
        </div>

        {/* 4. Ticket Médio por Despesa */}
        <div className="insight-cell">
          <div className="insight-head">
            <span className="insight-label">Ticket médio</span>
            <Receipt size={14} style={{ color: "var(--color-adiantamento)" }} />
          </div>
          <div className="insight-value tabular-nums">
            {exibir(resumo.ticketMedio)}
          </div>
          <div className="insight-foot tabular-nums">
            {qtdDespesasMes > 0
              ? `${qtdDespesasMes} ${
                  qtdDespesasMes === 1 ? "despesa" : "despesas"
                } em ${resumo.categoriasAtivasCount} ${
                  resumo.categoriasAtivasCount === 1 ? "categoria" : "categorias"
                }`
              : "Sem despesas no período"}
          </div>
        </div>
      </div>
    </section>
  );
}
