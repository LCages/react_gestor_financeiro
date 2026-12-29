import { useState } from "react";
import { CreditCard, X, Check, Loader2, AlertCircle, Wifi } from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";
import { MOEDAS_DISPONIVEIS } from "../../utils/formatters";

const CORES_SUGERIDAS = [
  "#5e5ce6",
  "#30d158",
  "#0a84ff",
  "#ff453a",
  "#ff9f0a",
  "#1c1c1e",
  "#bf5af2",
];

export default function AddCartao({ cartaoParaEditar = null, onClose, onCreated }) {
  const modoEdicao = Boolean(cartaoParaEditar);
  const [nome, setNome] = useState(cartaoParaEditar?.nome || "");
  const [cor, setCor] = useState(cartaoParaEditar?.cor || "#5e5ce6");
  const [moeda, setMoeda] = useState(cartaoParaEditar?.moeda || "BRL");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    setSalvando(true);

    try {
      const url = modoEdicao
        ? `${API_URL}/cartoes/${cartaoParaEditar.id}`
        : `${API_URL}/cartoes`;
      const method = modoEdicao ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        body: JSON.stringify({ nome, cor, moeda }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErro(
          res.status === 404 && modoEdicao
            ? "Endpoint de edição ainda não publicado na API (faça push do back-end)."
            : data.error || "Erro ao salvar cartão."
        );
        setSalvando(false);
        return;
      }

      await onCreated();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar cartão:", error);
      setErro("Erro de conexão com o servidor.");
      setSalvando(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card gf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <CreditCard size={18} style={{ color: "var(--apple-blue)" }} />
            {modoEdicao ? "Editar Cartão" : "Novo Cartão"}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </div>

        {/* Apple Wallet Live Card Preview */}
        <div
          className="card-preview"
          style={{
            background: `linear-gradient(135deg, ${cor}f0, ${cor}99)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                width: 32,
                height: 22,
                borderRadius: 6,
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.48), rgba(255,255,255,0.16))",
                border: "1px solid rgba(255,255,255,0.35)",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Wifi size={15} style={{ transform: "rotate(90deg)", opacity: 0.85 }} />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.22)",
                }}
              >
                {moeda}
              </span>
            </div>
          </div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.02em" }}>
            {nome.trim() || "Nome do cartão"}
          </div>
        </div>

        {erro && (
          <div className="inline-alert" style={{ marginBottom: 14 }}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={salvar}>
          <div className="form-group">
            <label className="form-label">Nome do Cartão</label>
            <input
              type="text"
              className="gf-input"
              placeholder="Ex: Nubank, Wise..."
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cor do Cartão</label>
            <div className="color-swatches">
              {CORES_SUGERIDAS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${cor.toLowerCase() === c ? "active" : ""}`}
                  style={{ background: c }}
                  onClick={() => setCor(c)}
                  aria-label={`Selecionar cor ${c}`}
                />
              ))}
              <input
                type="color"
                className="gf-input color-picker-input"
                value={cor}
                onChange={(e) => setCor(e.target.value)}
                title="Escolher cor personalizada"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Moeda Principal</label>
            <select
              className="gf-select"
              value={moeda}
              onChange={(e) => setMoeda(e.target.value)}
            >
              {MOEDAS_DISPONIVEIS.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.symbol} {m.label} ({m.code})
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="modal-btn-confirm" disabled={salvando}>
              {salvando ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
              {salvando
                ? "Salvando..."
                : modoEdicao
                ? "Salvar Cartão"
                : "Criar Cartão"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
