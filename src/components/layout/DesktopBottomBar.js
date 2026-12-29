import { useEffect, useRef, useState } from "react";
import {
  ChevronUp,
  Mail,
  Phone,
  Lock,
  LogOut,
  Coins,
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { MOEDAS_DISPONIVEIS } from "../../utils/formatters";

export default function DesktopBottomBar({
  moedaGlobal,
  moedasAtivas = ["BRL", "USD", "EUR"],
  onChangeMoeda,
  onAddMoeda,
  onRemoveMoeda,
  usuario,
  onOpenPerfil,
  onLogout,
}) {
  const [moedaMenuAberto, setMoedaMenuAberto] = useState(false);
  const [adicionandoMoeda, setAdicionandoMoeda] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const moedaMenuRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuAberto && !moedaMenuAberto) return;
    function handleOutside(e) {
      if (moedaMenuRef.current && !moedaMenuRef.current.contains(e.target)) {
        setMoedaMenuAberto(false);
        setAdicionandoMoeda(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAberto(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") {
        setMoedaMenuAberto(false);
        setAdicionandoMoeda(false);
        setMenuAberto(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuAberto, moedaMenuAberto]);

  const moedaAtualInfo =
    MOEDAS_DISPONIVEIS.find((m) => m.code === moedaGlobal) ||
    MOEDAS_DISPONIVEIS[0];

  const moedasParaAdicionar = MOEDAS_DISPONIVEIS.filter(
    (m) => !moedasAtivas.includes(m.code)
  );

  const primeiroNome = (usuario?.nome || "Perfil").split(" ")[0];
  const inicial = (usuario?.nome || "P").trim().charAt(0).toUpperCase();

  return (
    <div className="desktop-bottom-dock" role="region" aria-label="Barra inferior">
      {/* Seletor de Moedas (Popover estilo Cartões, máx 5) */}
      <div className="header-menu-wrap" ref={moedaMenuRef}>
        <button
          type="button"
          className={`profile-trigger-btn ${moedaMenuAberto ? "active" : ""}`}
          style={{ padding: "0 12px" }}
          onClick={() => {
            setMoedaMenuAberto((v) => !v);
            setAdicionandoMoeda(false);
          }}
          aria-expanded={moedaMenuAberto}
          aria-haspopup="menu"
          title="Selecionar ou gerenciar moedas"
        >
          <Coins size={14} style={{ color: "var(--apple-blue)" }} />
          <span>
            {moedaAtualInfo.symbol} {moedaAtualInfo.code}
          </span>
          <ChevronUp
            size={14}
            style={{
              opacity: 0.7,
              transform: moedaMenuAberto ? "rotate(180deg)" : "none",
              transition: "transform 0.18s ease",
            }}
          />
        </button>

        {moedaMenuAberto && (
          <div
            className="header-popover upward"
            style={{ left: 0, right: "auto", minWidth: 255 }}
            role="menu"
          >
            <div className="header-popover-label">
              Moedas ({moedasAtivas.length}/5)
            </div>

            {moedasAtivas.map((code) => {
              const info = MOEDAS_DISPONIVEIS.find((m) => m.code === code) || {
                code,
                label: code,
                symbol: code,
              };
              const ativo = moedaGlobal === code;

              return (
                <div
                  key={code}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className={`header-popover-item ${ativo ? "active-card" : ""}`}
                    style={{ flex: 1 }}
                    onClick={() => {
                      onChangeMoeda(code);
                      setMoedaMenuAberto(false);
                    }}
                  >
                    <span className="header-popover-item-left">
                      <span style={{ fontWeight: 700, minWidth: 32 }}>
                        {info.symbol}
                      </span>
                      <span>{info.code}</span>
                    </span>
                    <span className="header-popover-item-meta">
                      {ativo && (
                        <Check size={14} style={{ color: "var(--apple-blue)" }} />
                      )}
                    </span>
                  </button>

                  {moedasAtivas.length > 1 && (
                    <button
                      type="button"
                      className="modal-close-btn"
                      style={{ width: 28, height: 28, flexShrink: 0 }}
                      title={`Remover ${code}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveMoeda?.(code);
                      }}
                    >
                      <Trash2 size={12} style={{ color: "var(--color-despesa)" }} />
                    </button>
                  )}
                </div>
              );
            })}

            {moedasAtivas.length < 5 && moedasParaAdicionar.length > 0 && (
              <>
                <div className="header-popover-divider" />
                {!adicionandoMoeda ? (
                  <button
                    type="button"
                    role="menuitem"
                    className="header-popover-item"
                    onClick={() => setAdicionandoMoeda(true)}
                  >
                    <span className="header-popover-item-left">
                      <Plus size={15} style={{ color: "var(--apple-blue)" }} />
                      <span>Adicionar moeda</span>
                    </span>
                  </button>
                ) : (
                  <div style={{ padding: "4px 6px" }}>
                    <select
                      className="gf-select"
                      style={{ height: 36, fontSize: 12.5 }}
                      defaultValue=""
                      onChange={async (e) => {
                        const cod = e.target.value;
                        if (!cod) return;
                        await onAddMoeda?.(cod);
                        setAdicionandoMoeda(false);
                      }}
                    >
                      <option value="">Escolha a moeda...</option>
                      {moedasParaAdicionar.map((m) => (
                        <option key={m.code} value={m.code}>
                          {m.symbol} {m.label} ({m.code})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}
          </div>
        )}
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
