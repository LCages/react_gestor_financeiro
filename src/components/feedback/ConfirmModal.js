import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({
  titulo = "Confirmar ação",
  mensagem,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  perigoso = true,
  onConfirm,
  onCancel,
}) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <AlertTriangle
              size={18}
              style={{ color: perigoso ? "var(--color-despesa)" : "var(--color-warning)" }}
            />
            {titulo}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: "var(--font-md)", color: "var(--color-muted)", lineHeight: 1.55 }}>
          {mensagem}
        </p>

        <div className="modal-actions">
          <button type="button" className="modal-btn-cancel" onClick={onCancel}>
            {textoCancelar}
          </button>
          <button
            type="button"
            className={perigoso ? "modal-btn-danger" : "modal-btn-confirm"}
            onClick={onConfirm}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
