import { useState } from "react";
import { CreditCard, X, Check, Loader2, AlertCircle, Wifi } from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";

const CORES_SUGERIDAS = [
  "#5e5ce6",
  "#30d158",
  "#0a84ff",
  "#ff453a",
  "#ff9f0a",
  "#1c1c1e",
  "#bf5af2",
];

export default function AddCartao({ onClose, onCreated }) {
  const [nome, setNome] = useState("");
  const [cor, setCor] = useState("#5e5ce6");
  const [moeda, setMoeda] = useState("BRL");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function cadastrar(e) {
    e.preventDefault();
    setErro("");
    setSalvando(true);

    try {
      const res = await apiFetch(`${API_URL}/cartoes`, {
        method: "POST",
        body: JSON.stringify({ nome, cor, moeda }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErro(data.error || "Erro ao criar cartão.");
        setSalvando(false);
        return;
      }

      await onCreated();
      onClose();
    } catch (error) {
      console.error("Erro ao criar cartão:", error);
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
            Novo Cartão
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
                background: "linear-gradient(135deg, rgba(255,255,255,0.48), rgba(255,255,255,0.16))",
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
            <AlertCircle size={15} />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={cadastrar}>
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
              <option value="BRL">Real (BRL)</option>
              <option value="USD">Dólar (USD)</option>
              <option value="EUR">Euro (EUR)</option>
            </select>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-btn-cancel"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="modal-btn-confirm"
              disabled={salvando}
            >
              {salvando ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
              {salvando ? "Criando..." : "Criar Cartão"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
