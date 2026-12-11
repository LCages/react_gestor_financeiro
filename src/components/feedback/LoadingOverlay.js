import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";

export default function LoadingOverlay({ nome }) {
  const [demorando, setDemorando] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDemorando(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <div className="auth-brand-icon" style={{ width: 56, height: 56 }}>
          <Wallet size={26} />
        </div>
        <h1>Bem-vindo{nome ? `, ${nome}` : ""}</h1>
        <p>
          {demorando
            ? "Acordando o servidor e sincronizando seus dados financeiros..."
            : "Carregando seus cartões e lançamentos..."}
        </p>

        <div className="progress-bar">
          <div className="progress-fill" />
        </div>
      </div>
    </div>
  );
}
