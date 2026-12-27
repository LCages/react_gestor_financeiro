import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  MESES_CURTOS,
  formatarMoeda,
  formatarMoedaCompacta,
  mascararValor,
} from "../../utils/formatters";

function CustomTooltip({ active, payload, label, moeda, privacidade, modo }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload || {};
  const receita = row.receita || 0;
  const despesa = row.despesa || 0;
  const liquido = row.liquido || 0;

  const fmt = (v) => {
    const s = formatarMoeda(v, moeda);
    return privacidade ? mascararValor(s) : s;
  };

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span className="chart-tooltip-dot" style={{ background: "#30d158" }} />
          Receita
        </span>
        <strong className="tabular-nums" style={{ color: "#30d158" }}>
          {fmt(receita)}
        </strong>
      </div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span className="chart-tooltip-dot" style={{ background: "#ff453a" }} />
          Despesa
        </span>
        <strong className="tabular-nums" style={{ color: "#ff453a" }}>
          {fmt(despesa)}
        </strong>
      </div>
      {modo === "liquido" && (
        <div
          className="chart-tooltip-row"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.10)",
            paddingTop: 5,
            marginTop: 6,
          }}
        >
          <span className="chart-tooltip-label">Saldo líquido</span>
          <strong
            className="tabular-nums"
            style={{ color: liquido >= 0 ? "#30d158" : "#ff453a" }}
          >
            {liquido > 0 && privacidade === false ? "+" : ""}
            {fmt(liquido)}
          </strong>
        </div>
      )}
    </div>
  );
}

export default function FinanceChart({
  dados,
  moeda = "BRL",
  isMobile,
  semestre,
  privacidade = false,
}) {
  const [subModo, setSubModo] = useState("fluxo"); // "fluxo" | "liquido"

  const dadosMensais = useMemo(() => {
    const resumo = MESES_CURTOS.map((mes) => ({
      mes,
      receita: 0,
      despesa: 0,
      liquido: 0,
    }));

    dados.forEach((item) => {
      if (!item.data) return;
      const [, mes] = item.data.split("T")[0].split("-");
      const mesNumero = Number(mes) - 1;
      const valor = Number(item.valorConvertido) || 0;
      if (mesNumero < 0 || mesNumero > 11) return;

      if (
        item.status === "receita" &&
        item.categoria !== "Adiantamento" &&
        item.categoria !== "Transferencia"
      ) {
        resumo[mesNumero].receita += valor;
      } else if (
        item.status === "despesa" &&
        item.categoria !== "Adiantamento" &&
        item.categoria !== "Transferencia"
      ) {
        resumo[mesNumero].despesa += valor;
      }
    });

    resumo.forEach((m) => {
      m.liquido = m.receita - m.despesa;
    });

    if (isMobile) {
      return semestre === 1 ? resumo.slice(0, 6) : resumo.slice(6, 12);
    }
    return resumo;
  }, [dados, isMobile, semestre]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 8,
        }}
      >
        <div className="currency-buttons" role="group" aria-label="Tipo de gráfico mensal">
          <button
            type="button"
            className={subModo === "fluxo" ? "active" : ""}
            onClick={() => setSubModo("fluxo")}
          >
            Receitas vs. Despesas
          </button>
          <button
            type="button"
            className={subModo === "liquido" ? "active" : ""}
            onClick={() => setSubModo("liquido")}
          >
            Saldo Líquido
          </button>
        </div>
      </div>

      <div style={{ width: "100%", height: isMobile ? 235 : 280 }}>
        <ResponsiveContainer>
          {subModo === "fluxo" ? (
            <AreaChart
              data={dadosMensais}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#30d158" stopOpacity={0.30} />
                  <stop offset="100%" stopColor="#30d158" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="gradDespesa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff453a" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#ff453a" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="2 5"
                stroke="rgba(148,163,184,0.14)"
                vertical={false}
              />
              <XAxis
                dataKey="mes"
                tick={{ fill: "var(--color-muted)", fontSize: 11.5 }}
                axisLine={{ stroke: "var(--hairline)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={62}
                tickFormatter={(v) =>
                  privacidade ? "••••" : formatarMoedaCompacta(v, moeda)
                }
              />
              <Tooltip
                content={
                  <CustomTooltip
                    moeda={moeda}
                    privacidade={privacidade}
                    modo="fluxo"
                  />
                }
              />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                formatter={(val) => (val === "receita" ? "Receitas" : "Despesas")}
              />
              <Area
                type="monotone"
                dataKey="receita"
                stroke="#30d158"
                strokeWidth={2.5}
                fill="url(#gradReceita)"
                dot={{ r: 3, fill: "#30d158", strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
              />
              <Area
                type="monotone"
                dataKey="despesa"
                stroke="#ff453a"
                strokeWidth={2.5}
                fill="url(#gradDespesa)"
                dot={{ r: 3, fill: "#ff453a", strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={dadosMensais}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="2 5"
                stroke="rgba(148,163,184,0.14)"
                vertical={false}
              />
              <XAxis
                dataKey="mes"
                tick={{ fill: "var(--color-muted)", fontSize: 11.5 }}
                axisLine={{ stroke: "var(--hairline)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={62}
                tickFormatter={(v) =>
                  privacidade ? "••••" : formatarMoedaCompacta(v, moeda)
                }
              />
              <ReferenceLine y={0} stroke="rgba(148,163,184,0.35)" />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                content={
                  <CustomTooltip
                    moeda={moeda}
                    privacidade={privacidade}
                    modo="liquido"
                  />
                }
              />
              <Bar dataKey="liquido" radius={[8, 8, 8, 8]} maxBarSize={34}>
                {dadosMensais.map((entry) => (
                  <Cell
                    key={entry.mes}
                    fill={entry.liquido >= 0 ? "#30d158" : "#ff453a"}
                    fillOpacity={0.86}
                  />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
