import { useState } from "react";
import { Trash2, X, AlertCircle, Loader2 } from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";

export default function RemoverCartao({ cartoes, onClose, onDeleted, onNotify }) {
  const [cartaoId, setCartaoId] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const [erro, setErro] = useState("");

  const cartaoSelecionado = cartoes.find((c) => String(c.id) === String(cartaoId));

  async function remover() {
    if (!cartaoId) {
      setErro("Selecione um cartão para remover.");
      return;
    }

    setErro("");
    setRemovendo(true);

    try {
      const res = await apiFetch(`${API_URL}/cartoes/${cartaoId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setErro(data.error || "Não foi possível remover o cartão.");
        setRemovendo(false);
        setConfirmando(false);
        return;
      }

      onNotify?.("Cartão removido com sucesso!", "info");
      onDeleted();
      onClose();
    } catch (err) {
      console.error(err);
      setErro("Erro ao remover cartão.");
      setRemovendo(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card gf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <Trash2 size={18} style={{ color: "var(--color-despesa)" }} />
            Remover Cartão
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

        {erro && (
          <div className="inline-alert" style={{ marginBottom: 14 }}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{erro}</span>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Selecione o cartão</label>
          <select
            className="gf-select"
            value={cartaoId}
            onChange={(e) => {
              setCartaoId(e.target.value);
              setConfirmando(false);
              setErro("");
            }}
          >
            <option value="">Selecione...</option>
            {cartoes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome} ({c.moeda || "BRL"})
              </option>
            ))}
          </select>
        </div>

        {confirmando && cartaoSelecionado && (
          <div
            className="inline-alert"
            style={{
              marginBottom: 8,
              background: "rgba(245, 158, 11, 0.14)",
              borderColor: "rgba(245, 158, 11, 0.35)",
              color: "#fcd34d",
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>
              Confirmar exclusão do cartão <strong>{cartaoSelecionado.nome}</strong>?
            </span>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="modal-btn-cancel" onClick={onClose}>
            Cancelar
          </button>

          {!confirmando ? (
            <button
              type="button"
              className="modal-btn-danger"
              disabled={!cartaoId}
              onClick={() => setConfirmando(true)}
            >
              <Trash2 size={15} />
              Excluir
            </button>
          ) : (
            <button
              type="button"
              className="modal-btn-danger"
              disabled={removendo}
              onClick={remover}
            >
              {removendo ? <Loader2 size={15} className="spin" /> : <Trash2 size={15} />}
              {removendo ? "Excluindo..." : "Confirmar Exclusão"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
