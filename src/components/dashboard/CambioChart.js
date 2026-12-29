import { useEffect, useState, useCallback, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { ArrowLeftRight, Loader2 } from "lucide-react";
import { formatarDataCurta } from "../../utils/formatters";

function CambioTooltip({ active, payload, label, par }) {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0]?.value;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-label">
          1 {par.from} em {par.to}
        </span>
        <strong className="tabular-nums" style={{ color: "#0a84ff" }}>
          {Number(val).toFixed(4)}
        </strong>
      </div>
    </div>
  );
}

export default function CambioChart({ moedasAtivas = ["BRL", "USD", "EUR"] }) {
  const listaMoedas = useMemo(() => {
    const unicas = [...new Set(moedasAtivas)];
    return unicas.length >= 2 ? unicas : ["EUR", "BRL", "USD"];
  }, [moedasAtivas]);

  const [from, setFrom] = useState(() =>
    listaMoedas.includes("EUR") ? "EUR" : listaMoedas[0]
  );
  const [to, setTo] = useState(() =>
    listaMoedas.includes("BRL")
      ? "BRL"
      : listaMoedas.find((m) => m !== from) || listaMoedas[1]
  );
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!listaMoedas.includes(from)) {
      setFrom(listaMoedas[0]);
    }
    if (!listaMoedas.includes(to) || to === from) {
      const outra = listaMoedas.find((m) => m !== from);
      if (outra) setTo(outra);
    }
  }, [listaMoedas, from, to]);

  const buscarDados = useCallback(() => {
    if (!from || !to || from === to) return;
    setLoading(true);
    const hoje = new Date();
    const passado = new Date();
    passado.setDate(hoje.getDate() - 30);
    const formatar = (d) => d.toISOString().split("T")[0];

    const url = `https://api.frankfurter.dev/v1/${formatar(passado)}..${formatar(hoje)}?from=${from}&to=${to}`;

    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (!json.rates) {
          setData([]);
          setLoading(false);
          return;
        }
        const formatted = Object.keys(json.rates).map((date) => ({
          date,
          dateLabel: formatarDataCurta(date),
          value: json.rates[date][to],
        }));
        setData(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [from, to]);

  useEffect(() => {
    buscarDados();
    const interval = setInterval(buscarDados, 24 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [buscarDados]);

  const ultimoValor = data.length ? data[data.length - 1].value : null;
  const primeiroValor = data.length ? data[0].value : null;
  const variacao =
    ultimoValor && primeiroValor
      ? ((ultimoValor - primeiroValor) / primeiroValor) * 100
      : null;

  return (
    <div>
      <div className="cambio-header">
        <div className="button-mm-yy" style={{ gap: 4 }}>
          <select
            value={from}
            onChange={(e) => {
              const novaOrigem = e.target.value;
              setFrom(novaOrigem);
              if (novaOrigem === to) {
                const outra = listaMoedas.find((m) => m !== novaOrigem);
                if (outra) setTo(outra);
              }
            }}
            aria-label="Moeda de origem"
          >
            {listaMoedas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn-toggle-saldo"
            style={{ width: 26, height: 26 }}
            title="Inverter moedas"
            onClick={() => {
              const temp = from;
              setFrom(to);
              setTo(temp);
            }}
          >
            <ArrowLeftRight size={12} />
          </button>

          <select
            value={to}
            onChange={(e) => {
              const novoDestino = e.target.value;
              setTo(novoDestino);
              if (novoDestino === from) {
                const outra = listaMoedas.find((m) => m !== novoDestino);
                if (outra) setFrom(outra);
              }
            }}
            aria-label="Moeda de destino"
          >
            {listaMoedas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {ultimoValor !== null && (
          <div className="cambio-stats">
            <span className="cambio-stat-pill tabular-nums">
              {Number(ultimoValor).toFixed(4)} {to}
            </span>
            {variacao !== null && (
              <span
                className="cambio-stat-pill tabular-nums"
                style={{
                  color:
                    variacao >= 0
                      ? "var(--color-receita)"
                      : "var(--color-despesa)",
                }}
              >
                {variacao >= 0 ? "+" : ""}
                {variacao.toFixed(2)}%
              </span>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div
          style={{
            height: 270,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            color: "var(--color-muted)",
          }}
        >
          <Loader2 size={18} className="spin" />
          Carregando câmbio...
        </div>
      ) : data.length === 0 ? (
        <div
          style={{
            height: 270,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-muted)",
          }}
        >
          Nenhum dado de câmbio encontrado.
        </div>
      ) : (
        <div style={{ width: "100%", height: 270 }}>
          <ResponsiveContainer>
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradCambio" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0a84ff" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#0a84ff" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="2 5"
                stroke="rgba(148,163,184,0.14)"
                vertical={false}
              />
              <XAxis
                dataKey="dateLabel"
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={{ stroke: "var(--hairline)" }}
                tickLine={false}
                minTickGap={22}
              />
              <YAxis
                domain={["auto", "auto"]}
                tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v) => Number(v).toFixed(2)}
              />
              <Tooltip content={<CambioTooltip par={{ from, to }} />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0a84ff"
                strokeWidth={2.5}
                fill="url(#gradCambio)"
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
