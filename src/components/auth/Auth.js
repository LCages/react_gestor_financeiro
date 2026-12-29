import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, User, Wallet, Loader2, AlertCircle } from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";

export default function Auth({ onLogin }) {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  function trocarModo(cadastro) {
    setModoCadastro(cadastro);
    setErro("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    const url = modoCadastro ? `${API_URL}/register` : `${API_URL}/login`;

    try {
      const res = await apiFetch(url, {
        method: "POST",
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          senha,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErro(data.error || "Não foi possível concluir a solicitação.");
        setCarregando(false);
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
        onLogin(data.usuario);
        return;
      }

      // Cadastro concluído -> login automático
      const loginRes = await apiFetch(`${API_URL}/login`, {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), senha }),
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        setErro(loginData.error || "Conta criada, mas erro ao autenticar.");
        setCarregando(false);
        return;
      }

      localStorage.setItem("token", loginData.token);
      localStorage.setItem("usuario", JSON.stringify(loginData.usuario));
      onLogin(loginData.usuario);
    } catch (err) {
      console.error(err);
      setErro("Erro ao conectar com o servidor. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Wallet size={24} />
          </div>
          <div>
            <h1>Gestor Financeiro</h1>
            <p>Controle multimoeda com clareza e fluidez</p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={!modoCadastro ? "active" : ""}
            onClick={() => trocarModo(false)}
          >
            Entrar
          </button>
          <button
            type="button"
            className={modoCadastro ? "active" : ""}
            onClick={() => trocarModo(true)}
          >
            Criar conta
          </button>
        </div>

        {erro && (
          <div className="inline-alert" role="alert">
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {modoCadastro && (
            <div className="auth-field">
              <User size={16} className="auth-field-icon" />
              <input
                type="text"
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <Mail size={16} className="auth-field-icon" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <Lock size={16} className="auth-field-icon" />
            <input
              type={mostrarSenha ? "text" : "password"}
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setMostrarSenha((v) => !v)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            >
              {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button type="submit" className="auth-submit" disabled={carregando}>
            {carregando && <Loader2 size={16} className="spin" />}
            {carregando
              ? "Processando..."
              : modoCadastro
              ? "Criar conta"
              : "Entrar no painel"}
          </button>
        </form>
      </div>
    </div>
  );
}
