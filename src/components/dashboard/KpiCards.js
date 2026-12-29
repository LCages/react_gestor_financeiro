import {
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Layers,
  CreditCard,
  Pencil,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { formatarMoeda, mascararValor } from "../../utils/formatters";

function DeltaBadge({ atual, anterior, inverterCor = false }) {
  if (anterior === 0 && atual === 0) return null;

  if (anterior === 0 && atual > 0) {
    return (
      <span className={`kpi-delta-pill ${inverterCor ? "down" : "up"}`}>
        Novo no mês
      </span>
    );
  }

  const pct = ((atual - anterior) / anterior) * 100;
  const sinal = pct > 0 ? "+" : "";
  const favoravel = inverterCor ? pct <= 0 : pct >= 0;

  return (
    <span className={`kpi-delta-pill ${favoravel ? "up" : "down"} tabular-nums`}>
      {pct >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {sinal}
      {pct.toFixed(1).replace(".", ",")}% vs. mês ant.
    </span>
  );
}

export default function KpiCards({
  saldoTotal,
  saldoAdiantamento,
  receitasConvertidas,
  despesasConvertidas,
  receitasMesAnterior = 0,
  despesasMesAnterior = 0,
  moedaGlobal,
  saldoVisivel,
  onToggleSaldo,
  mesLabel,
  cartaoAtivo,
  cartoes = [],
  onEditarCartao,
}) {
  const exibir = (valor) => {
    const fmt = formatarMoeda(valor, moedaGlobal);
    return saldoVisivel ? fmt : mascararValor(fmt);
  };

  const cartaoObj =
    cartaoAtivo && cartaoAtivo !== "todos"
      ? cartoes.find((c) => c.id === cartaoAtivo)
      : null;

  return (
    <div className="left">
      {/* Apple Wallet Hero Balance Card */}
      <div className="wallet-hero">
        <div className="wallet-hero-top">
          <div className="wallet-chip-row">
            <span className="wallet-card-badge">
              {cartaoObj ? (
                <>
                  <span
                    className="card-dot"
                    style={{
                      background: cartaoObj.cor || "var(--apple-blue)",
                      color: cartaoObj.cor || "var(--apple-blue)",
                    }}
                  />
                  {cartaoObj.nome}
                </>
              ) : (
                <>
                  <Layers size={12} style={{ color: "var(--apple-blue)" }} />
                  Consolidado
                </>
              )}
            </span>
          </div>

          <div className="wallet-actions-group">
            {cartaoObj && (
              <button
                type="button"
                className="btn-toggle-saldo"
                onClick={() => onEditarCartao?.(cartaoObj)}
                title={`Editar cartão ${cartaoObj.nome}`}
                aria-label={`Editar cartão ${cartaoObj.nome}`}
              >
                <Pencil size={13} />
              </button>
            )}
            <button
              type="button"
              className="btn-toggle-saldo"
              onClick={onToggleSaldo}
              title={
                saldoVisivel
                  ? "Modo privacidade (ocultar valores)"
                  : "Mostrar valores"
              }
              aria-label={saldoVisivel ? "Ocultar valores" : "Mostrar valores"}
            >
              {saldoVisivel ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div className="wallet-balance-label">
            {mesLabel ? `Saldo até ${mesLabel}` : "Saldo Total"}
          </div>
          <div className="wallet-balance-value tabular-nums">
            {exibir(saldoTotal)}
          </div>
        </div>

        <div className="wallet-hero-footer">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <CreditCard size={12} />
            {cartaoObj
              ? `Moeda nativa: ${cartaoObj.moeda || "BRL"}`
              : `${cartoes.length} ${cartoes.length === 1 ? "cartão" : "cartões"}`}
          </span>
          <span style={{ fontWeight: 600 }}>{moedaGlobal}</span>
        </div>
      </div>

      {/* Apple Bento 2-Up KPIs: Receitas & Despesas */}
      <div className="kpi-duo">
        <div className="apple-tile">
          <div className="apple-tile-head">
            <span className="apple-tile-label">Receitas</span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--color-receita-bg)",
                color: "var(--color-receita)",
              }}
            >
              <ArrowDownLeft size={16} />
            </span>
          </div>
          <span
            className="apple-tile-value tabular-nums"
            style={{ color: "var(--color-receita)" }}
          >
            {exibir(receitasConvertidas)}
          </span>
          <DeltaBadge
            atual={receitasConvertidas}
            anterior={receitasMesAnterior}
          />
          {mesLabel && <span className="apple-tile-sub">{mesLabel}</span>}
        </div>

        <div className="apple-tile">
          <div className="apple-tile-head">
            <span className="apple-tile-label">Despesas</span>
            <span
              className="apple-squircle-icon"
              style={{
                background: "var(--color-despesa-bg)",
                color: "var(--color-despesa)",
              }}
            >
              <ArrowUpRight size={16} />
            </span>
          </div>
          <span
            className="apple-tile-value tabular-nums"
            style={{ color: "var(--color-despesa)" }}
          >
            {exibir(Math.abs(despesasConvertidas))}
          </span>
          <DeltaBadge
            atual={Math.abs(despesasConvertidas)}
            anterior={Math.abs(despesasMesAnterior)}
            inverterCor
          />
          {mesLabel && <span className="apple-tile-sub">{mesLabel}</span>}
        </div>
      </div>

      {/* Adiantamento Pill */}
      <div className="box-adiantamento">
        <strong>
          <span
            className="apple-squircle-icon"
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              background: "var(--color-adiantamento-bg)",
              color: "var(--color-adiantamento)",
            }}
          >
            <Clock size={13} />
          </span>
          Adiantamento
        </strong>
        <span className="tabular-nums">{exibir(saldoAdiantamento)}</span>
      </div>
    </div>
  );
}
