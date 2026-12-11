import { useMemo } from "react";
import {
  AreaChart,
  Area,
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

function CustomTooltip({ active, payload, label, moeda, privacidade }) {
  if (!active || !payload || !payload.length) return null;
  const receita = payload.find((p) => p.dataKey === "receita")?.value || 0;
  const despesa = payload.find((p) => p.dataKey === "despesa")?.value || 0;
  const recFmt = formatarMoeda(receita, moeda);
  const despFmt = formatarMoeda(despesa, moeda);

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span className="chart-tooltip-dot" style={{ background: "#30d158" }} />
          Receita
        </span>
        <strong className="tabular-nums" style={{ color: "#30d158" }}>
          {privacidade ? mascararValor(recFmt) : recFmt}
        </strong>
      </div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span className="chart-tooltip-dot" style={{ background: "#ff453a" }} />
          Despesa
        </span>
        <strong className="tabular-nums" style={{ color: "#ff453a" }}>
          {privacidade ? mascararValor(despFmt) : despFmt}
        </strong>
      </div>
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
  const dadosMensais = useMemo(() => {
    const resumo = MESES_CURTOS.map((mes) => ({
      mes,
      receita: 0,
      despesa: 0,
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

    if (isMobile) {
      return semestre === 1 ? resumo.slice(0, 6) : resumo.slice(6, 12);
    }
    return resumo;
  }, [dados, isMobile, semestre]);

  return (
    <div style={{ width: "100%", height: 315 }}>
      <ResponsiveContainer>
        <AreaChart data={dadosMensais} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
          <CartesianGrid strokeDasharray="2 5" stroke="rgba(148,163,184,0.14)" vertical={false} />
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
          <Tooltip content={<CustomTooltip moeda={moeda} privacidade={privacidade} />} />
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
      </ResponsiveContainer>
    </div>
  );
}
