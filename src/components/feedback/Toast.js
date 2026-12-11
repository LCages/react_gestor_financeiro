import { useEffect } from "react";
import { Check, X, Info } from "lucide-react";

const CORES = {
  sucesso: {
    bg: "rgba(36, 138, 61, 0.88)",
    border: "rgba(48, 209, 88, 0.48)",
    Icon: Check,
  },
  erro: {
    bg: "rgba(215, 0, 21, 0.88)",
    border: "rgba(255, 69, 58, 0.48)",
    Icon: X,
  },
  info: {
    bg: "rgba(10, 132, 255, 0.88)",
    border: "rgba(90, 200, 250, 0.48)",
    Icon: Info,
  },
};

export default function Toast({ mensagem, tipo = "sucesso", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const { bg, border, Icon } = CORES[tipo] || CORES.sucesso;

  return (
    <div
      className="gf-toast"
      style={{ background: bg, border: `1px solid ${border}` }}
      role="status"
      aria-live="polite"
    >
      <span
        style={{
          display: "grid",
          placeItems: "center",
          width: 26,
          height: 26,
          borderRadius: "50%",
          background: "rgba(255, 255, 255, 0.18)",
          flexShrink: 0,
        }}
      >
        <Icon size={14} strokeWidth={2.6} />
      </span>
      <span style={{ flex: 1 }}>{mensagem}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar notificação"
        style={{
          background: "none",
          border: "none",
          color: "rgba(255,255,255,0.75)",
          cursor: "pointer",
          padding: 2,
          display: "grid",
          placeItems: "center",
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
