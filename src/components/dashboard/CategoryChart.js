import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { formatarMoeda, mascararValor } from "../../utils/formatters";

const PALETA_APPLE = [
  "#0a84ff",
  "#30d158",
  "#ff9f0a",
  "#ff453a",
  "#bf5af2",
  "#64d2ff",
  "#ffd60a",
  "#ff375f",
  "#5e5ce6",
  "#32ade6",
];

function CatTooltip({ active, payload, moeda, privacidade }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const valorFmt = formatarMoeda(item.value, moeda);

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{item.name}</div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          <span className="chart-tooltip-dot" style={{ background: item.color }} />
          {item.percent.toFixed(1)}%
        </span>
        <strong className="tabular-nums">
          {privacidade ? mascararValor(valorFmt) : valorFmt}
        </strong>
      </div>
    </div>
  );
}

export default function CategoryChart({
  dadosPeriodo,
  moeda = "BRL",
  categoriaAtiva,
  onSelectCategoria,
  privacidade = false,
}) {
  const { itens, total } = useMemo(() => {
    const mapa = {};
    dadosPeriodo.forEach((item) => {
      if (
        item.status !== "despesa" ||
        !item.categoria ||
        item.categoria === "Adiantamento" ||
        item.categoria === "Transferencia"
      ) {
        return;
      }
      const v = Number(item.valorConvertido) || 0;
      if (v <= 0) return;
      mapa[item.categoria] = (mapa[item.categoria] || 0) + v;
    });

    const soma = Object.values(mapa).reduce((acc, v) => acc + v, 0);
    const ordenados = Object.entries(mapa)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value,
        percent: soma > 0 ? (value / soma) * 100 : 0,
        color: PALETA_APPLE[idx % PALETA_APPLE.length],
      }));

    return { itens: ordenados, total: soma };
  }, [dadosPeriodo]);

  if (itens.length === 0) {
    return (
      <div
        style={{
          height: 295,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          color: "var(--color-muted)",
        }}
      >
        <PieIcon size={28} style={{ opacity: 0.45 }} />
        <span>Nenhuma despesa registrada neste mês.</span>
      </div>
    );
  }

  const totalFmt = formatarMoeda(total, moeda);

  return (
    <div className="cat-chart-grid">
      <div className="cat-donut-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={itens}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={94}
              paddingAngle={3}
              cornerRadius={6}
              stroke="none"
              onClick={(entry) => onSelectCategoria?.(entry.name)}
              style={{ cursor: "pointer", outline: "none" }}
            >
              {itens.map((entry) => {
                const selecionado = categoriaAtiva === entry.name;
                const esmaecido =
                  categoriaAtiva &&
                  categoriaAtiva !== "todas" &&
                  !selecionado;
                return (
                  <Cell
                    key={entry.name}
                    fill={entry.color}
                    fillOpacity={esmaecido ? 0.28 : 0.95}
                  />
                );
              })}
            </Pie>
            <Tooltip
              content={<CatTooltip moeda={moeda} privacidade={privacidade} />}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="cat-donut-center">
          <span>Despesas do mês</span>
          <strong className="tabular-nums">
            {privacidade ? mascararValor(totalFmt) : totalFmt}
          </strong>
        </div>
      </div>

      <div className="cat-breakdown-list">
        {itens.map((item) => {
          const selecionado = categoriaAtiva === item.name;
          const valFmt = formatarMoeda(item.value, moeda);
          return (
            <button
              key={item.name}
              type="button"
              className={`cat-breakdown-item ${selecionado ? "active" : ""}`}
              onClick={() => onSelectCategoria?.(item.name)}
              title="Clique para filtrar lançamentos por esta categoria"
            >
              <div className="cat-breakdown-top">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      background: item.color,
                      flexShrink: 0,
                    }}
                  />
                  {item.name}
                </span>
                <span className="tabular-nums" style={{ fontWeight: 700 }}>
                  {privacidade ? mascararValor(valFmt) : valFmt}{" "}
                  <span style={{ color: "var(--color-muted)", fontWeight: 500, fontSize: 11 }}>
                    ({item.percent.toFixed(0)}%)
                  </span>
                </span>
              </div>
              <div className="cat-breakdown-bar">
                <div
                  className="cat-breakdown-bar-fill"
                  style={{
                    width: `${Math.max(4, item.percent)}%`,
                    background: item.color,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
