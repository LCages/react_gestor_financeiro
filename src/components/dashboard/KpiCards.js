import {
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Layers,
  CreditCard,
} from "lucide-react";
import { formatarMoeda, mascararValor } from "../../utils/formatters";

export default function KpiCards({
  saldoTotal,
  saldoAdiantamento,
  receitasConvertidas,
  despesasConvertidas,
  moedaGlobal,
  saldoVisivel,
  onToggleSaldo,
  mesLabel,
  cartaoAtivo,
  cartoes = [],
}) {
  const saldoFormatado = formatarMoeda(saldoTotal, moedaGlobal);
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

          <button
            type="button"
            className="btn-toggle-saldo"
            onClick={onToggleSaldo}
            title={saldoVisivel ? "Ocultar saldo" : "Mostrar saldo"}
            aria-label={saldoVisivel ? "Ocultar saldo" : "Mostrar saldo"}
          >
            {saldoVisivel ? <Eye size={15} /> : <EyeOff size={15} />}
          </button>
        </div>

        <div style={{ marginTop: 14 }}>
          <div className="wallet-balance-label">Saldo Total</div>
          <div className="wallet-balance-value tabular-nums">
            {saldoVisivel ? saldoFormatado : mascararValor(saldoFormatado)}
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
            {formatarMoeda(receitasConvertidas, moedaGlobal)}
          </span>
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
            {formatarMoeda(Math.abs(despesasConvertidas), moedaGlobal)}
          </span>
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
        <span className="tabular-nums">
          {formatarMoeda(saldoAdiantamento, moedaGlobal)}
        </span>
      </div>
    </div>
  );
}
