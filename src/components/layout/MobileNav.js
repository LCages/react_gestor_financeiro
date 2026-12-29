import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Receipt,
  LayoutGrid,
  CreditCard,
  Layers,
  Plus,
  ArrowLeftRight,
  Trash2,
  Check,
  LogOut,
  Mail,
  Lock,
} from "lucide-react";
import {
  MESES_COMPLETOS,
  MOEDAS_DISPONIVEIS,
} from "../../utils/formatters";

const TITULOS_ABA = {
  visao: "Visão Geral",
  lancamentos: "Lançamentos",
  categorias: "Categorias",
};

export function MobileTopBar({
  abaAtiva,
  cartoes,
  cartaoAtivo,
  moedaGlobal,
  mesSelecionado,
  anoSelecionado,
  anosSelect,
  onChangeMes,
  onChangeAno,
  onOpenAddCartao,
  btnAdicionarCartaoRef,
  onToggleMenu,
}) {
  const cartaoSelecionado =
    cartaoAtivo && cartaoAtivo !== "todos"
      ? cartoes.find((c) => c.id === cartaoAtivo)
      : null;

  return (
    <div className="mobile-topbar">
      <div className="mobile-topbar-left">
        <h1 className="mobile-topbar-title">
          {TITULOS_ABA[abaAtiva] || "Gestor"}
        </h1>
        <button
          type="button"
          onClick={onToggleMenu}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <span className="mobile-topbar-sub">
            {cartaoSelecionado ? (
              <span
                className="card-dot"
                style={{
                  width: 7,
                  height: 7,
                  background: cartaoSelecionado.cor || "var(--apple-blue)",
                  color: cartaoSelecionado.cor || "var(--apple-blue)",
                }}
              />
            ) : (
              <Layers size={11} style={{ color: "var(--apple-blue)" }} />
            )}
            <span>{cartaoSelecionado ? cartaoSelecionado.nome : "Consolidado"}</span>
            <span>·</span>
            <span>{moedaGlobal}</span>
          </span>
        </button>
      </div>

      <div className="mobile-topbar-right">
        {cartoes.length === 0 ? (
          <button
            ref={btnAdicionarCartaoRef}
            type="button"
            className="action-btn btn-primary-pill"
            style={{ height: 34, fontSize: 12 }}
            onClick={onOpenAddCartao}
          >
            <Plus size={14} />
            Novo cartão
          </button>
        ) : (
          abaAtiva !== "lancamentos" && (
            <div className="button-mm-yy">
              <select
                value={mesSelecionado}
                onChange={(e) => onChangeMes(Number(e.target.value))}
                aria-label="Selecionar mês"
              >
                {MESES_COMPLETOS.map((nome, i) => (
                  <option key={i + 1} value={i + 1}>
                    {nome.slice(0, 3)}
                  </option>
                ))}
              </select>
              <select
                value={anoSelecionado}
                onChange={(e) => onChangeAno(Number(e.target.value))}
                aria-label="Selecionar ano"
              >
                {anosSelect.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export function MobileBottomNav({
  abaAtiva,
  onSelectAba,
  menuAberto,
  onSetMenuAberto,
  moedaGlobal,
  moedasAtivas = ["BRL", "USD", "EUR"],
  onChangeMoeda,
  onAddMoeda,
  onRemoveMoeda,
  cartoes,
  cartaoAtivo,
  onSelectCartao,
  onOpenAddCartao,
  onOpenTransferir,
  onOpenRemoverCartao,
  onOpenPerfil,
  onLogout,
  usuarioNome,
}) {
  const [closingKey, setClosingKey] = useState(0);

  useEffect(() => {
    if (!menuAberto) return;
    function handleEsc(e) {
      if (e.key === "Escape") onSetMenuAberto(false);
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [menuAberto, onSetMenuAberto]);

  const cartaoSelecionado =
    cartaoAtivo && cartaoAtivo !== "todos"
      ? cartoes.find((c) => c.id === cartaoAtivo)
      : null;

  function irParaAba(aba) {
    onSetMenuAberto(false);
    onSelectAba(aba);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {menuAberto && (
        <div
          className="mobile-bottom-backdrop"
          onClick={() => onSetMenuAberto(false)}
          aria-hidden="true"
        />
      )}

      {menuAberto && (
        <div
          key={closingKey}
          className="mobile-card-menu"
          role="dialog"
          aria-label="Menu de cartões e moeda"
        >
          <div className="header-popover-label">
            Moeda ({moedasAtivas.length}/5)
          </div>
          <div className="mobile-menu-currency-row" style={{ gridTemplateColumns: `repeat(${Math.min(moedasAtivas.length, 5)}, 1fr)` }}>
            {moedasAtivas.map((code) => (
              <button
                key={code}
                type="button"
                className={moedaGlobal === code ? "active" : ""}
                onClick={() => onChangeMoeda(code)}
              >
                {code}
              </button>
            ))}
          </div>

          {moedasAtivas.length < 5 && (
            <select
              className="gf-select"
              style={{ height: 34, fontSize: 12, marginTop: 4 }}
              defaultValue=""
              onChange={async (e) => {
                const cod = e.target.value;
                if (!cod) return;
                await onAddMoeda?.(cod);
                e.target.value = "";
              }}
              aria-label="Adicionar moeda"
            >
              <option value="">+ Adicionar moeda...</option>
              {MOEDAS_DISPONIVEIS.filter(
                (m) => !moedasAtivas.includes(m.code)
              ).map((m) => (
                <option key={m.code} value={m.code}>
                  {m.symbol} {m.label} ({m.code})
                </option>
              ))}
            </select>
          )}

          {moedasAtivas.length > 1 && (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 2 }}>
              {moedasAtivas.map((code) => (
                <button
                  key={`rm-${code}`}
                  type="button"
                  className="action-btn"
                  style={{ height: 24, padding: "0 8px", fontSize: 10.5 }}
                  onClick={() => onRemoveMoeda?.(code)}
                  title={`Remover ${code}`}
                >
                  × {code}
                </button>
              ))}
            </div>
          )}

          <div className="header-popover-divider" />
          <div className="header-popover-label">Cartões</div>

          <button
            type="button"
            className={`header-popover-item ${
              cartaoAtivo === "todos" ? "active-card" : ""
            }`}
            style={{ background: "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
            onClick={() => {
              onSelectCartao("todos");
              onSetMenuAberto(false);
            }}
          >
            <span className="header-popover-item-left">
              <Layers size={15} style={{ color: "var(--apple-blue)" }} />
              <span>Consolidado</span>
            </span>
            <span className="header-popover-item-meta">
              {cartaoAtivo === "todos" && (
                <Check size={15} style={{ color: "var(--apple-blue)" }} />
              )}
            </span>
          </button>

          {cartoes.map((c) => {
            const ativo = cartaoAtivo === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`header-popover-item ${ativo ? "active-card" : ""}`}
                style={{ background: ativo ? "var(--btn-active-bg)" : "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
                onClick={() => {
                  onSelectCartao(c.id);
                  onSetMenuAberto(false);
                }}
              >
                <span className="header-popover-item-left">
                  {c.cor ? (
                    <span
                      className="card-dot"
                      style={{ background: c.cor, color: c.cor }}
                    />
                  ) : (
                    <CreditCard size={15} style={{ color: "var(--color-muted)" }} />
                  )}
                  <span className="card-selector-name">{c.nome}</span>
                </span>
                <span className="header-popover-item-meta">
                  <span>{c.moeda || "BRL"}</span>
                  {ativo && <Check size={15} style={{ color: "var(--apple-blue)" }} />}
                </span>
              </button>
            );
          })}

          <div className="header-popover-divider" />
          <div className="header-popover-label">Gerenciar</div>

          <button
            type="button"
            className="header-popover-item"
            style={{ background: "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
            onClick={() => {
              onSetMenuAberto(false);
              onOpenAddCartao();
            }}
          >
            <span className="header-popover-item-left">
              <Plus size={15} style={{ color: "var(--apple-blue)" }} />
              <span>Novo cartão</span>
            </span>
          </button>

          {cartoes.length >= 2 && (
            <button
              type="button"
              className="header-popover-item"
              style={{ background: "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
              onClick={() => {
                onSetMenuAberto(false);
                onOpenTransferir();
              }}
            >
              <span className="header-popover-item-left">
                <ArrowLeftRight size={15} style={{ color: "var(--color-receita)" }} />
                <span>Transferir entre cartões</span>
              </span>
            </button>
          )}

          {cartoes.length > 0 && (
            <button
              type="button"
              className="header-popover-item danger"
              style={{ background: "transparent", border: "none", display: "flex", alignItems: "center", cursor: "pointer" }}
              onClick={() => {
                onSetMenuAberto(false);
                onOpenRemoverCartao();
              }}
            >
              <span className="header-popover-item-left">
                <Trash2 size={15} />
                <span>Remover cartão</span>
              </span>
            </button>
          )}

          <div className="header-popover-divider" />
          <div className="header-popover-label">Conta</div>

          <button
            type="button"
            className="header-popover-item"
            style={{ background: "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
            onClick={() => {
              onSetMenuAberto(false);
              onOpenPerfil?.("contato");
            }}
          >
            <span className="header-popover-item-left">
              <Mail size={15} style={{ color: "var(--apple-blue)" }} />
              <span>E-mail e WhatsApp</span>
            </span>
          </button>

          <button
            type="button"
            className="header-popover-item"
            style={{ background: "transparent", border: "none", color: "var(--color-text)", display: "flex", alignItems: "center", cursor: "pointer" }}
            onClick={() => {
              onSetMenuAberto(false);
              onOpenPerfil?.("senha");
            }}
          >
            <span className="header-popover-item-left">
              <Lock size={15} style={{ color: "var(--color-warning)" }} />
              <span>Alterar senha</span>
            </span>
          </button>

          <div className="mobile-menu-footer">
            <div className="header-user-pill" style={{ paddingLeft: 0 }}>
              <span className="header-user-avatar">
                {(usuarioNome || "U").trim().charAt(0).toUpperCase()}
              </span>
              <span style={{ color: "var(--color-text)", fontSize: 13 }}>
                {usuarioNome || "Usuário"}
              </span>
            </div>

            <button
              type="button"
              className="btn-logout"
              style={{ height: 34, padding: "0 14px" }}
              onClick={() => {
                onSetMenuAberto(false);
                onLogout();
              }}
            >
              <LogOut size={14} />
              Sair
            </button>
          </div>
        </div>
      )}

      {/* 4-Tab Instagram-style Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Navegação móvel">
        <button
          type="button"
          className={`mobile-nav-btn ${abaAtiva === "visao" && !menuAberto ? "active" : ""}`}
          onClick={() => irParaAba("visao")}
        >
          <LayoutDashboard size={20} />
          <span>Visão Geral</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${abaAtiva === "lancamentos" && !menuAberto ? "active" : ""}`}
          onClick={() => irParaAba("lancamentos")}
        >
          <Receipt size={20} />
          <span>Lançamentos</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${abaAtiva === "categorias" && !menuAberto ? "active" : ""}`}
          onClick={() => irParaAba("categorias")}
        >
          <LayoutGrid size={20} />
          <span>Categorias</span>
        </button>

        <button
          type="button"
          className={`mobile-nav-btn ${menuAberto ? "active" : ""}`}
          aria-expanded={menuAberto}
          onClick={() => {
            setClosingKey((k) => k + 1);
            onSetMenuAberto((v) => !v);
          }}
        >
          <CreditCard size={20} />
          {cartaoSelecionado?.cor && (
            <span
              className="mobile-nav-card-dot"
              style={{ background: cartaoSelecionado.cor }}
            />
          )}
          <span>Cartões</span>
        </button>
      </nav>
    </>
  );
}
