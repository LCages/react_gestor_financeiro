import { useMemo } from "react";
import {
  PiggyBank,
  Flame,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import {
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

    const saldoMes = receitas - despesas;
    const taxaPoupanca =
      receitas > 0 ? (saldoMes / receitas) * 100 : null;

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

    const mediaDiaria = ehFuturo ? 0 : despesas / diasCorridos;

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
    <section aria-label="Insights do mês">
      <div className="insights-strip">
        {/* 1. Taxa de Poupança */}
        <div className="insight-cell">
          <div className="insight-head">
            <span className="insight-label">Taxa de poupança</span>
            <PiggyBank size={14} style={{ color: "var(--color-receita)" }} />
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
              ? "Sem receitas no mês"
              : insights.taxaPoupanca >= 20
              ? `${exibir(insights.saldoMes)} retidos`
              : insights.taxaPoupanca >= 0
              ? `Superávit de ${exibir(insights.saldoMes)}`
              : `Déficit de ${exibir(Math.abs(insights.saldoMes))}`}
          </div>
        </div>

        {/* 2. Maior Categoria de Gasto */}
        <div
          className={`insight-cell ${insights.maiorCat ? "clickable" : ""}`}
          onClick={
            insights.maiorCat
              ? () => onSelectCategoria?.(insights.maiorCat.nome)
              : undefined
          }
          title={
            insights.maiorCat
              ? `Clique para filtrar lançamentos por ${insights.maiorCat.nome}`
              : undefined
          }
        >
          <div className="insight-head">
            <span className="insight-label">Maior gasto</span>
            <Flame size={14} style={{ color: "var(--color-despesa)" }} />
          </div>
          <div className="insight-value" style={{ fontSize: 17 }}>
            {insights.maiorCat ? insights.maiorCat.nome : "Sem despesas"}
          </div>
          <div className="insight-foot tabular-nums">
            {insights.maiorCat
              ? `${exibir(insights.maiorCat.valor)} · ${insights.maiorCat.pct.toFixed(0)}% do mês`
              : "Nenhum gasto registrado"}
          </div>
        </div>

        {/* 3. Média Diária de Despesas */}
        <div className="insight-cell">
          <div className="insight-head">
            <span className="insight-label">Média diária</span>
            <CalendarDays size={14} style={{ color: "var(--apple-blue)" }} />
          </div>
          <div className="insight-value tabular-nums">
            {exibir(insights.mediaDiaria)}
          </div>
          <div className="insight-foot">
            {insights.ehMesAtual
              ? `Nos ${insights.diasCorridos} dias corridos`
              : insights.ehFuturo
              ? "Período futuro"
              : `Média em ${insights.diasNoMes} dias`}
          </div>
        </div>

        {/* 4. Projeção de Fechamento */}
        <div className="insight-cell">
          <div className="insight-head">
            <span className="insight-label">
              {insights.ehMesAtual ? "Projeção do mês" : "Resultado do mês"}
            </span>
            <Sparkles size={14} style={{ color: "var(--color-adiantamento)" }} />
          </div>
          <div
            className="insight-value tabular-nums"
            style={{ color: corProjecao }}
          >
            {exibir(insights.fechamentoProjetado)}
          </div>
          <div className="insight-foot tabular-nums">
            {insights.ehMesAtual
              ? `Ritmo de ${exibir(insights.despesaProjetada)} em gastos`
              : "Saldo líquido do período"}
          </div>
        </div>
      </div>
    </section>
  );
}
