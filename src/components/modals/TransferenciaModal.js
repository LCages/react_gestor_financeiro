import { useMemo, useState } from "react";
import { ArrowLeftRight, X, Check, Loader2, AlertCircle } from "lucide-react";
import API_URL, { apiFetch } from "../../services/api";
import {
  formatarMoeda,
  getHojeLocalISO,
  normalizarMoeda,
} from "../../utils/formatters";

export default function TransferenciaModal({
  cartoes,
  cartaoAtivo,
  taxas,
  onClose,
  onCompleted,
  onNotify,
}) {
  const origemInicial =
    cartaoAtivo && cartaoAtivo !== "todos"
      ? String(cartaoAtivo)
      : String(cartoes[0]?.id || "");
  const destinoInicial = String(
    cartoes.find((c) => String(c.id) !== origemInicial)?.id || ""
  );

  const [origemId, setOrigemId] = useState(origemInicial);
  const [destinoId, setDestinoId] = useState(destinoInicial);
  const [valor, setValor] = useState("");
  const [valorDestinoManual, setValorDestinoManual] = useState("");
  const [data, setData] = useState(getHojeLocalISO());
  const [descricao, setDescricao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  const cartaoOrigem = cartoes.find((c) => String(c.id) === String(origemId));
  const cartaoDestino = cartoes.find((c) => String(c.id) === String(destinoId));

  const moedaOrigem = normalizarMoeda(cartaoOrigem?.moeda || "BRL");
  const moedaDestino = normalizarMoeda(cartaoDestino?.moeda || "BRL");
  const moedasDiferentes = moedaOrigem !== moedaDestino;

  const valorConvertidoAuto = useMemo(() => {
    const num = Number(valor) || 0;
    if (!num) return 0;
    if (!moedasDiferentes || !taxas[moedaOrigem] || !taxas[moedaDestino]) {
      return num;
    }
    const emEUR = moedaOrigem === "EUR" ? num : num / taxas[moedaOrigem];
    const final = moedaDestino === "EUR" ? emEUR : emEUR * taxas[moedaDestino];
    return Number(final.toFixed(2));
  }, [valor, moedasDiferentes, moedaOrigem, moedaDestino, taxas]);

  const valorDestinoFinal =
    moedasDiferentes && valorDestinoManual !== ""
      ? Number(valorDestinoManual)
      : valorConvertidoAuto;

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (!origemId || !destinoId) {
      setErro("Selecione os cartões de origem e destino.");
      return;
    }
    if (origemId === destinoId) {
      setErro("Origem e destino precisam ser cartões diferentes.");
      return;
    }
    const valorNum = Number(valor);
    if (!Number.isFinite(valorNum) || valorNum <= 0) {
      setErro("Informe um valor válido maior que zero.");
      return;
    }
    if (!Number.isFinite(valorDestinoFinal) || valorDestinoFinal <= 0) {
      setErro("Valor de destino inválido.");
      return;
    }

    const descFinal =
      descricao.trim() ||
      `Transferência: ${cartaoOrigem?.nome || ""} → ${cartaoDestino?.nome || ""}`;

    setEnviando(true);
    try {
      const [resSaida, resEntrada] = await Promise.all([
        apiFetch(`${API_URL}/lancamentos`, {
          method: "POST",
          body: JSON.stringify({
            data,
            categoria: "Transferencia",
            descricao: descFinal,
            valor: valorNum,
            status: "despesa",
            cartoesId: Number(origemId),
          }),
        }),
        apiFetch(`${API_URL}/lancamentos`, {
          method: "POST",
          body: JSON.stringify({
            data,
            categoria: "Transferencia",
            descricao: descFinal,
            valor: valorDestinoFinal,
            status: "receita",
            cartoesId: Number(destinoId),
          }),
        }),
      ]);

      if (!resSaida.ok || !resEntrada.ok) {
        setErro("Erro ao registrar transferência.");
        setEnviando(false);
        return;
      }

      onNotify?.("Transferência registrada nos dois cartões!");
      onCompleted();
      onClose();
    } catch (err) {
      console.error(err);
      setErro("Erro de conexão ao transferir.");
      setEnviando(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card gf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            <ArrowLeftRight size={18} style={{ color: "var(--apple-blue)" }} />
            Transferir entre Cartões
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
            <AlertCircle size={15} />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Cartão de Origem (Saída)</label>
            <select
              className="gf-select"
              value={origemId}
              onChange={(e) => {
                const novaOrigem = e.target.value;
                setOrigemId(novaOrigem);
                if (novaOrigem === destinoId) {
                  const outro = cartoes.find((c) => String(c.id) !== novaOrigem);
                  setDestinoId(outro ? String(outro.id) : "");
                }
                setValorDestinoManual("");
              }}
              required
            >
              {cartoes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({normalizarMoeda(c.moeda)})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Cartão de Destino (Entrada)</label>
            <select
              className="gf-select"
              value={destinoId}
              onChange={(e) => {
                setDestinoId(e.target.value);
                setValorDestinoManual("");
              }}
              required
            >
              {cartoes
                .filter((c) => String(c.id) !== String(origemId))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} ({normalizarMoeda(c.moeda)})
                  </option>
                ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="form-group">
              <label className="form-label">Valor ({moedaOrigem})</label>
              <input
                type="number"
                className="gf-input"
                placeholder="0,00"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Data</label>
              <input
                type="date"
                className="gf-input"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
              />
            </div>
          </div>

          {moedasDiferentes && Number(valor) > 0 && (
            <div className="transfer-preview-box">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "var(--color-muted)" }}>
                  Conversão automática ({moedaOrigem} → {moedaDestino})
                </span>
                <strong className="tabular-nums" style={{ color: "var(--apple-blue)" }}>
                  {formatarMoeda(valorConvertidoAuto, moedaDestino)}
                </strong>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ marginBottom: 2 }}>
                  Valor recebido em {moedaDestino} (editável)
                </label>
                <input
                  type="number"
                  className="gf-input"
                  step="0.01"
                  placeholder={String(valorConvertidoAuto)}
                  value={valorDestinoManual}
                  onChange={(e) => setValorDestinoManual(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Descrição (opcional)</label>
            <input
              type="text"
              className="gf-input"
              placeholder={`Transferência: ${cartaoOrigem?.nome || ""} → ${cartaoDestino?.nome || ""}`}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="modal-btn-confirm" disabled={enviando}>
              {enviando ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
              {enviando ? "Transferindo..." : "Confirmar Transferência"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
