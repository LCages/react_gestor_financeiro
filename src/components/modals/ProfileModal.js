import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  X,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";

export default function ProfileModal({
  usuario,
  abaInicial = "contato",
  onUpdatedUser,
  onNotify,
  onClose,
}) {
  const [aba, setAba] = useState(abaInicial);

  // Contato & E-mail
  const [email, setEmail] = useState(usuario?.email || "");
  const [telefone, setTelefone] = useState(usuario?.telefone || "");
  const [salvandoContato, setSalvandoContato] = useState(false);

  // Senha
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [verSenhas, setVerSenhas] = useState(false);
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  const [erro, setErro] = useState("");

  async function salvarContato(e) {
    e.preventDefault();
    setErro("");
    setSalvandoContato(true);

    try {
      const res = await apiFetch(`${API_URL}/perfil`, {
        method: "PUT",
        body: JSON.stringify({
          email: email.trim(),
          telefone: telefone.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErro(
          res.status === 404
            ? "Endpoint /api/perfil ainda não publicado no back-end (faça push no GitHub)."
            : data.error || "Não foi possível atualizar os dados."
        );
        setSalvandoContato(false);
        return;
      }

      if (data.usuario) {
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
        onUpdatedUser?.(data.usuario);
      }

      onNotify?.("Dados de contato atualizados!");
      onClose();
    } catch (err) {
      console.error(err);
      setErro("Erro de conexão ao salvar perfil.");
      setSalvandoContato(false);
    }
  }

  async function salvarSenha(e) {
    e.preventDefault();
    setErro("");

    if (novaSenha.length < 6) {
      setErro("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro("A confirmação da nova senha não confere.");
      return;
    }

    setSalvandoSenha(true);
    try {
      const res = await apiFetch(`${API_URL}/perfil/senha`, {
        method: "PUT",
        body: JSON.stringify({ senhaAtual, novaSenha }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErro(
          res.status === 404
            ? "Endpoint /api/perfil/senha ainda não publicado no back-end (faça push no GitHub)."
            : data.error || "Não foi possível alterar a senha."
        );
        setSalvandoSenha(false);
        return;
      }

      onNotify?.("Senha alterada com sucesso!");
      onClose();
    } catch (err) {
      console.error(err);
      setErro("Erro de conexão ao alterar senha.");
      setSalvandoSenha(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card gf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <User size={18} style={{ color: "var(--apple-blue)" }} />
            Meu Perfil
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

        <div className="profile-modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={aba === "contato"}
            className={aba === "contato" ? "active" : ""}
            onClick={() => {
              setAba("contato");
              setErro("");
            }}
          >
            E-mail & WhatsApp
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aba === "senha"}
            className={aba === "senha" ? "active" : ""}
            onClick={() => {
              setAba("senha");
              setErro("");
            }}
          >
            Alterar Senha
          </button>
        </div>

        {erro && (
          <div className="inline-alert" style={{ marginBottom: 14 }}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{erro}</span>
          </div>
        )}

        {aba === "contato" ? (
          <form onSubmit={salvarContato}>
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <div className="auth-field">
                <Mail size={15} className="auth-field-icon" />
                <input
                  type="email"
                  className="gf-input"
                  style={{ paddingLeft: 38 }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Telefone / WhatsApp</label>
              <div className="auth-field">
                <Phone size={15} className="auth-field-icon" />
                <input
                  type="tel"
                  className="gf-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Ex: +55 11 99999-9999"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                />
              </div>
              <span style={{ fontSize: 11, color: "var(--color-muted)" }}>
                Usado apenas para contato via WhatsApp caso haja algum problema.
              </span>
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
                disabled={salvandoContato}
              >
                {salvandoContato ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <Check size={16} />
                )}
                {salvandoContato ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={salvarSenha}>
            <div className="form-group">
              <label className="form-label">Senha atual</label>
              <div className="auth-field">
                <Lock size={15} className="auth-field-icon" />
                <input
                  type={verSenhas ? "text" : "password"}
                  className="gf-input"
                  style={{ paddingLeft: 38, paddingRight: 38 }}
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setVerSenhas((v) => !v)}
                  aria-label={verSenhas ? "Ocultar senhas" : "Mostrar senhas"}
                >
                  {verSenhas ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nova senha</label>
              <div className="auth-field">
                <Lock size={15} className="auth-field-icon" />
                <input
                  type={verSenhas ? "text" : "password"}
                  className="gf-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Mínimo 6 caracteres"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirmar nova senha</label>
              <div className="auth-field">
                <Lock size={15} className="auth-field-icon" />
                <input
                  type={verSenhas ? "text" : "password"}
                  className="gf-input"
                  style={{ paddingLeft: 38 }}
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                />
              </div>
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
                disabled={salvandoSenha}
              >
                {salvandoSenha ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <Check size={16} />
                )}
                {salvandoSenha ? "Alterando..." : "Alterar Senha"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
