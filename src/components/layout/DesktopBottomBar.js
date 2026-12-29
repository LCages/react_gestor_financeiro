import { useEffect, useRef, useState } from "react";
import {
  ChevronUp,
  Mail,
  Phone,
  Lock,
  LogOut,
} from "lucide-react";

const MOEDAS = [
  { code: "BRL", label: "Real", short: "R$" },
  { code: "USD", label: "Dollar", short: "US$" },
  { code: "EUR", label: "Euro", short: "€" },
];

export default function DesktopBottomBar({
  moedaGlobal,
  onChangeMoeda,
  usuario,
  onOpenPerfil,
  onLogout,
}) {
  const [menuAberto, setMenuAberto] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuAberto) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAberto(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setMenuAberto(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuAberto]);

  const primeiroNome = (usuario?.nome || "Perfil").split(" ")[0];
  const inicial = (usuario?.nome || "P").trim().charAt(0).toUpperCase();

  return (
    <div className="desktop-bottom-dock" role="region" aria-label="Barra inferior">
      {/* Moedas */}
      <div className="currency-buttons" role="group" aria-label="Selecionar moeda">
        {MOEDAS.map((m) => (
          <button
            key={m.code}
            type="button"
            className={moedaGlobal === m.code ? "active" : ""}
            onClick={() => onChangeMoeda(m.code)}
          >
            {m.short} {m.label}
          </button>
        ))}
      </div>

      <span className="desktop-dock-divider" />

      {/* Perfil + Menu (E-mail, Telefone/WhatsApp, Senha, Sair) */}
      <div className="header-menu-wrap" ref={menuRef}>
        <button
          type="button"
          className={`profile-trigger-btn ${menuAberto ? "active" : ""}`}
          onClick={() => setMenuAberto((v) => !v)}
          aria-expanded={menuAberto}
          aria-haspopup="menu"
        >
          <span className="header-user-avatar">{inicial}</span>
          <span>{primeiroNome}</span>
          <ChevronUp
            size={14}
            style={{
              opacity: 0.7,
              transform: menuAberto ? "rotate(180deg)" : "none",
              transition: "transform 0.18s ease",
            }}
          />
        </button>

        {menuAberto && (
          <div className="header-popover upward" role="menu">
            <div className="profile-popover-header">
              <span className="profile-popover-name">{usuario?.nome}</span>
              <span className="profile-popover-sub">{usuario?.email}</span>
              <span className="profile-popover-sub" style={{ marginTop: 2 }}>
                WhatsApp:{" "}
                {usuario?.telefone ? usuario.telefone : "Não cadastrado"}
              </span>
            </div>

            <div className="header-popover-divider" />
            <div className="header-popover-label">Conta & Contato</div>

            <button
              type="button"
              role="menuitem"
              className="header-popover-item"
              onClick={() => {
                setMenuAberto(false);
                onOpenPerfil("contato");
              }}
            >
              <span className="header-popover-item-left">
                <Mail size={15} style={{ color: "var(--apple-blue)" }} />
                <span>Alterar e-mail</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="header-popover-item"
              onClick={() => {
                setMenuAberto(false);
                onOpenPerfil("contato");
              }}
            >
              <span className="header-popover-item-left">
                <Phone size={15} style={{ color: "var(--color-receita)" }} />
                <span>
                  {usuario?.telefone
                    ? "Alterar WhatsApp"
                    : "Adicionar WhatsApp"}
                </span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="header-popover-item"
              onClick={() => {
                setMenuAberto(false);
                onOpenPerfil("senha");
              }}
            >
              <span className="header-popover-item-left">
                <Lock size={15} style={{ color: "var(--color-warning)" }} />
                <span>Alterar senha</span>
              </span>
            </button>

            <div className="header-popover-divider" />

            <button
              type="button"
              role="menuitem"
              className="header-popover-item danger"
              onClick={() => {
                setMenuAberto(false);
                onLogout();
              }}
            >
              <span className="header-popover-item-left">
                <LogOut size={15} />
                <span>Sair</span>
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
