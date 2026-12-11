import { useMemo } from "react";
import {
  PiggyBank,
  Flame,
  CalendarDays,
  Sparkles,
  Activity,
} from "lucide-react";
import {
  MESES_COMPLETOS,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";

export default function MonthlyInsights({
  receitas = 0,
  despesas = 0,
  gastosCategorias = {},
  anoSelecionado,
  mesSelecionado,
  moedaGlobal,
  saldoVisivel = true,
  onSelectCategoria,
}) {
  const insights = useMemo(() => {
    const agora = new Date();
    const anoAtual = agora.getFullYear();
    const mesAtual = agora.getMonth() + 1;
    const ehMesAtual = anoSelecionado === anoAtual && mesSelecionado === mesAtual;
    const ehFuturo =
      anoSelecionado > anoAtual ||
      (anoSelecionado === anoAtual && mesSelecionado > mesAtual);

    const diasNoMes = new Date(anoSelecionado, mesSelecionado, 0).getDate();
    const diasCorridos = ehMesAtual
      ? Math.max(1, agora.getDate())
      : ehFuturo
      ? 1
      : diasNoMes;

    // 1. Taxa de poupança
    const saldoMes = receitas - despesas;
    const taxaPoupanca =
      receitas > 0 ? (saldoMes / receitas) * 100 : null;

    // 2. Maior categoria de gasto (excluindo Adiantamento e Transferencia)
    const despesasPorCat = Object.entries(gastosCategorias).filter(
      ([cat, val]) =>
        cat !== "Adiantamento" && cat !== "Transferencia" && val > 0
    );
    despesasPorCat.sort((a, b) => b[1] - a[1]);
    const maiorCat = despesasPorCat[0]
      ? {
          nome: despesasPorCat[0][0],
          valor: despesasPorCat[0][1],
          pct: despesas > 0 ? (despesasPorCat[0][1] / despesas) * 100 : 0,
        }
      : null;

    // 3. Média diária de despesas
    const mediaDiaria = ehFuturo ? 0 : despesas / diasCorridos;

    // 4. Projeção de fechamento do mês (ou fechamento real em meses passados)
    const despesaProjetada = ehMesAtual
      ? (despesas / diasCorridos) * diasNoMes
      : despesas;
    const fechamentoProjetado = receitas - despesaProjetada;

    return {
      ehMesAtual,
      ehFuturo,
      diasCorridos,
      diasNoMes,
      taxaPoupanca,
      saldoMes,
      maiorCat,
      mediaDiaria,
      despesaProjetada,
      fechamentoProjetado,
    };
  }, [receitas, despesas, gastosCategorias, anoSelecionado, mesSelecionado]);

  const exibir = (v) => {
    const fmt = formatarMoeda(v, moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  const corTaxa =
    insights.taxaPoupanca === null
      ? "var(--color-muted)"
      : insights.taxaPoupanca >= 20
      ? "var(--color-receita)"
      : insights.taxaPoupanca >= 0
      ? "var(--color-warning)"
      : "var(--color-despesa)";

  const corProjecao =
    insights.fechamentoProjetado >= 0
      ? "var(--color-receita)"
      : "var(--color-despesa)";

  return (
    <section className="insights-section" aria-label="Insights do mês">
      <div className="section-bar" style={{ marginBottom: 12 }}>
        <div className="section-heading">
          <Activity size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Insights do Mês</h2>
          <span className="section-heading-badge">
            {MESES_COMPLETOS[mesSelecionado - 1]} · {anoSelecionado}
          </span>
        </div>
      </div>

      <div className="insights-grid">
        {/* 1. Taxa de Poupança */}
        <div className="insight-card">
          <div className="insight-head">
            <span className="insight-label">Taxa de poupança</span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--color-receita-bg)",
                color: "var(--color-receita)",
              }}
            >
              <PiggyBank size={15} />
            </span>
          </div>
          <div className="insight-value tabular-nums" style={{ color: corTaxa }}>
            {insights.taxaPoupanca === null
              ? "—"
              : !saldoVisivel
              ? "**%"
              : `${insights.taxaPoupanca.toFixed(1).replace(".", ",")}%`}
          </div>
          <div className="insight-foot">
            {insights.taxaPoupanca === null
              ? "Sem receitas registradas no mês"
              : insights.taxaPoupanca >= 20
              ? `Ótimo ritmo: ${exibir(insights.saldoMes)} retidos`
              : insights.taxaPoupanca >= 0
              ? `Superávit de ${exibir(insights.saldoMes)} no mês`
              : `Déficit de ${exibir(Math.abs(insights.saldoMes))} sobre a receita`}
          </div>
        </div>

        {/* 2. Maior Categoria de Gasto */}
        <div
          className="insight-card"
          onClick={
            insights.maiorCat
              ? () => onSelectCategoria?.(insights.maiorCat.nome)
              : undefined
          }
          style={insights.maiorCat ? { cursor: "pointer" } : undefined}
          title={
            insights.maiorCat
              ? `Clique para filtrar por ${insights.maiorCat.nome}`
              : undefined
          }
        >
          <div className="insight-head">
            <span className="insight-label">Maior gasto</span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--color-despesa-bg)",
                color: "var(--color-despesa)",
              }}
            >
              <Flame size={15} />
            </span>
          </div>
          <div className="insight-value" style={{ fontSize: 17 }}>
            {insights.maiorCat ? insights.maiorCat.nome : "Sem despesas"}
          </div>
          <div className="insight-foot tabular-nums">
            {insights.maiorCat
              ? `${exibir(insights.maiorCat.valor)} (${insights.maiorCat.pct.toFixed(0)}% das despesas)`
              : "Nenhuma despesa lançada neste período"}
          </div>
        </div>

        {/* 3. Média Diária de Despesas */}
        <div className="insight-card">
          <div className="insight-head">
            <span className="insight-label">Média diária</span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--apple-blue-soft)",
                color: "var(--apple-blue)",
              }}
            >
              <CalendarDays size={15} />
            </span>
          </div>
          <div className="insight-value tabular-nums">
            {exibir(insights.mediaDiaria)}
          </div>
          <div className="insight-foot">
            {insights.ehMesAtual
              ? `Baseado nos ${insights.diasCorridos} dias corridos do mês`
              : insights.ehFuturo
              ? "Período futuro"
              : `Média ao longo dos ${insights.diasNoMes} dias do mês`}
          </div>
        </div>

        {/* 4. Projeção de Fechamento */}
        <div className="insight-card">
          <div className="insight-head">
            <span className="insight-label">
              {insights.ehMesAtual ? "Projeção de fechamento" : "Resultado do mês"}
            </span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--color-adiantamento-bg)",
                color: "var(--color-adiantamento)",
              }}
            >
              <Sparkles size={15} />
            </span>
          </div>
          <div
            className="insight-value tabular-nums"
            style={{ color: corProjecao }}
          >
            {exibir(insights.fechamentoProjetado)}
          </div>
          <div className="insight-foot tabular-nums">
            {insights.ehMesAtual
              ? `Ritmo projeta ${exibir(insights.despesaProjetada)} em despesas`
              : "Saldo líquido consolidado do período"}
          </div>
        </div>
      </div>
    </section>
  );
}
