import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { BarChart3, ArrowLeftRight } from "lucide-react";

import API_URL, { apiFetch } from "./services/api";
import {
  MESES_COMPLETOS,
  normalizarMoeda,
  parseValorNumerico,
} from "./utils/formatters";
import { applyCardTheme } from "./utils/color";

import Auth from "./components/auth/Auth";
import Header from "./components/layout/Header";
import KpiCards from "./components/dashboard/KpiCards";
import FinanceChart from "./components/dashboard/FinanceChart";
import CambioChart from "./components/dashboard/CambioChart";
import CategorySummary from "./components/dashboard/CategorySummary";
import TransactionsSection from "./components/dashboard/TransactionsSection";
import AddCartao from "./components/modals/AddCartao";
import RemoverCartao from "./components/modals/RemoverCartao";
import Toast from "./components/feedback/Toast";
import ConfirmModal from "./components/feedback/ConfirmModal";
import LoadingOverlay from "./components/feedback/LoadingOverlay";
import OnboardingOverlay from "./components/feedback/OnboardingOverlay";

const FORM_VAZIO = {
  data: "",
  descricao: "",
  valor: "",
  categoria: "",
  status: "receita",
  cartoesId: "",
};

const ITENS_POR_PAGINA = 20;

function readStoredUser() {
  try {
    const token = localStorage.getItem("token");
    const raw = localStorage.getItem("usuario");
    if (!token || !raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const [usuario, setUsuario] = useState(() => readStoredUser());
  const [loadingInicial, setLoadingInicial] = useState(() => Boolean(readStoredUser()));
  const [dados, setDados] = useState([]);
  const [saldoVisivel, setSaldoVisivel] = useState(true);
  const [cartoes, setCartoes] = useState([]);
  const [cartaoAtivo, setCartaoAtivo] = useState(null);
  const [taxas, setTaxas] = useState({});
  const [moedaGlobal, setMoedaGlobal] = useState("BRL");
  const [busca, setBusca] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("todas");

  // UI toggles
  const [mostrarCartao, setMostrarCartao] = useState(false);
  const [mostrarRemover, setMostrarRemover] = useState(false);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarCambio, setMostrarCambio] = useState(false);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const tabelaRef = useRef(null);
  const [mostrarHeaderTabela, setMostrarHeaderTabela] = useState(false);

  // Onboarding (steps: 1 | 2 | 3 | 4 | null)
  const [stepOnboarding, setStepOnboarding] = useState(null);
  const btnAdicionarCartaoRef = useRef(null);
  const modalAddCartaoRef = useRef(null);
  const btnAdicionarLancRef = useRef(null);
  const formLancamentoRef = useRef(null);

  const onboardingTargetRef =
    {
      1: btnAdicionarCartaoRef,
      2: modalAddCartaoRef,
      3: btnAdicionarLancRef,
      4: formLancamentoRef,
    }[stepOnboarding] ?? null;

  // Toast
  const [toast, setToast] = useState(null);
  const dispararToast = useCallback((mensagem, tipo = "sucesso") => {
    setToast({ mensagem, tipo });
  }, []);

  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1);

  // Seleção / Edição
  const [modoSelecao, setModoSelecao] = useState(false);
  const [selecionados, setSelecionados] = useState([]);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  // Formulário
  const [form, setForm] = useState(FORM_VAZIO);
  const setField = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  // Datas / Período
  const hoje = new Date();
  const [anoSelecionado, setAnoSelecionado] = useState(hoje.getFullYear());
  const [mesSelecionado, setMesSelecionado] = useState(hoje.getMonth() + 1);
  const [semestre, setSemestre] = useState(1);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Tema dinâmico baseado na cor do cartão ativo ──────────────────────────
  useEffect(() => {
    if (!cartaoAtivo || cartaoAtivo === "todos") {
      applyCardTheme(null);
      return;
    }
    const cartao = cartoes.find((c) => c.id === cartaoAtivo);
    applyCardTheme(cartao);
  }, [cartaoAtivo, cartoes]);

  // ── Auth ──────────────────────────────────────────────────────────────────
  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
    setDados([]);
    setCartoes([]);
    setCartaoAtivo(null);
    setStepOnboarding(null);
    setLoadingInicial(false);
  }, []);

  // ── API: Taxas de câmbio ──────────────────────────────────────────────────
  useEffect(() => {
    async function carregarTaxas() {
      try {
        const agora = new Date();
        const passado = new Date();
        passado.setDate(agora.getDate() - 3);
        const fmt = (d) => d.toISOString().split("T")[0];
        const res = await fetch(
          `https://api.frankfurter.dev/v1/${fmt(passado)}..${fmt(agora)}?from=EUR&to=BRL,USD`
        );
        const data = await res.json();
        if (!data?.rates) return;
        const ultima = Object.keys(data.rates).pop();
        const rates = data.rates[ultima];
        setTaxas({ EUR: 1, BRL: rates.BRL, USD: rates.USD });
      } catch (err) {
        console.error(err);
      }
    }
    carregarTaxas();
  }, []);

  // ── API: Dados e Cartões ──────────────────────────────────────────────────
  const carregarDados = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      let url = `${API_URL}/lancamentos`;
      if (cartaoAtivo && cartaoAtivo !== "todos") {
        url += `?cartoes=${cartaoAtivo}`;
      }
      const res = await apiFetch(url);
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      setDados(data.dados || []);
      setPaginaAtual(1);
    } catch (err) {
      console.error(err);
    }
  }, [cartaoAtivo, handleLogout]);

  const carregarCartoes = useCallback(async () => {
    if (!localStorage.getItem("token")) return [];
    try {
      const res = await apiFetch(`${API_URL}/cartoes`);
      if (res.status === 401) {
        handleLogout();
        return [];
      }
      const data = await res.json();
      const lista = Array.isArray(data) ? data : [];
      setCartoes(lista);
      if (lista.length > 0 && cartaoAtivo !== "todos") {
        const existe = lista.find((c) => c.id === cartaoAtivo);
        if (!existe) setCartaoAtivo(lista[0].id);
      }
      return lista;
    } catch (err) {
      console.error(err);
      setCartoes([]);
      return [];
    }
  }, [cartaoAtivo, handleLogout]);

  // Carregamento inicial ao autenticar
  useEffect(() => {
    if (!usuario) return;
    let cancelado = false;
    setLoadingInicial(true);

    async function carregarTudo() {
      const tempoMinimo = new Promise((r) => setTimeout(r, 400));
      const [lista] = await Promise.all([
        carregarCartoes(),
        carregarDados(),
        tempoMinimo,
      ]);
      if (cancelado) return;
      setLoadingInicial(false);

      const listaFinal = Array.isArray(lista) ? lista : [];
      if (listaFinal.length === 0) {
        setStepOnboarding(1);
      }
    }
    carregarTudo();

    return () => {
      cancelado = true;
    };
  }, [usuario]); // eslint-disable-line react-hooks/exhaustive-deps

  // Se já tem cartão mas sem lançamentos e onboarding ativo -> step 3
  useEffect(() => {
    if (loadingInicial) return;
    if (
      cartoes.length > 0 &&
      dados.length === 0 &&
      stepOnboarding !== null &&
      stepOnboarding < 3
    ) {
      setStepOnboarding(3);
    }
  }, [cartoes, dados, loadingInicial]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (usuario && cartaoAtivo) {
      carregarDados();
    }
  }, [usuario, cartaoAtivo, carregarDados]);

  // ── Conversão de moedas ───────────────────────────────────────────────────
  const converter = useCallback(
    (valor, origem, destino) => {
      if (!taxas[origem] || !taxas[destino] || origem === destino) return valor;
      const emEUR = origem === "EUR" ? valor : valor / taxas[origem];
      return destino === "EUR" ? emEUR : emEUR * taxas[destino];
    },
    [taxas]
  );

  const dadosConvertidos = useMemo(() => {
    return dados.map((item) => {
      const cartao = cartoes.find((c) => c.id === item.cartoesId);
      const moedaOrigem = normalizarMoeda(cartao?.moeda || "BRL");
      const valorNum = parseValorNumerico(item.valor);
      const convertido =
        !taxas || !Object.keys(taxas).length || moedaOrigem === moedaGlobal
          ? valorNum
          : converter(valorNum, moedaOrigem, moedaGlobal);

      return { ...item, valorConvertido: convertido };
    });
  }, [dados, cartoes, moedaGlobal, taxas, converter]);

  // ── Filtros e Agregações ──────────────────────────────────────────────────
  const dadosFiltradosPeriodo = useMemo(
    () =>
      dadosConvertidos.filter((item) => {
        if (!item.data) return false;
        const [ano, mes] = item.data.split("T")[0].split("-");
        return Number(ano) === anoSelecionado && Number(mes) === mesSelecionado;
      }),
    [dadosConvertidos, anoSelecionado, mesSelecionado]
  );

  const receitasConvertidas = useMemo(
    () =>
      dadosFiltradosPeriodo
        .filter(
          (i) =>
            i.status === "receita" &&
            i.categoria !== "Adiantamento" &&
            i.categoria !== "Transferencia"
        )
        .reduce((acc, i) => acc + Number(i.valorConvertido), 0),
    [dadosFiltradosPeriodo]
  );

  const despesasConvertidas = useMemo(
    () =>
      dadosFiltradosPeriodo
        .filter(
          (i) =>
            i.status === "despesa" &&
            i.categoria !== "Adiantamento" &&
            i.categoria !== "Transferencia"
        )
        .reduce((acc, i) => acc + Number(i.valorConvertido), 0),
    [dadosFiltradosPeriodo]
  );

  const saldoTotal = useMemo(
    () =>
      dadosConvertidos.reduce((acc, i) => {
        if (i.status === "receita") return acc + Number(i.valorConvertido);
        if (i.status === "despesa") return acc - Number(i.valorConvertido);
        return acc;
      }, 0),
    [dadosConvertidos]
  );

  const saldoAdiantamento = useMemo(
    () =>
      dadosConvertidos.reduce((acc, i) => {
        if (i.categoria !== "Adiantamento") return acc;
        if (i.status === "receita") return acc - Number(i.valorConvertido);
        if (i.status === "despesa") return acc + Number(i.valorConvertido);
        return acc;
      }, 0),
    [dadosConvertidos]
  );

  const dadosFiltrados = useMemo(
    () =>
      dadosConvertidos.filter((item) => {
        const correspondeBusca = item.descricao
          ?.toLowerCase()
          .includes(busca.toLowerCase());
        const correspondeCategoria =
          categoriaFiltro === "todas" || item.categoria === categoriaFiltro;
        return correspondeBusca && correspondeCategoria;
      }),
    [dadosConvertidos, busca, categoriaFiltro]
  );

  const totalPaginas = Math.max(
    1,
    Math.ceil(dadosFiltrados.length / ITENS_POR_PAGINA)
  );
  const paginaSegura = Math.min(paginaAtual, totalPaginas);
  const dadosPagina = dadosFiltrados.slice(
    (paginaSegura - 1) * ITENS_POR_PAGINA,
    paginaSegura * ITENS_POR_PAGINA
  );

  useEffect(() => {
    setPaginaAtual(1);
  }, [busca, categoriaFiltro]);

  const dadosDoAno = useMemo(
    () =>
      dadosConvertidos.filter((item) => {
        if (!item.data) return false;
        return (
          Number(item.data.split("T")[0].split("-")[0]) === anoSelecionado
        );
      }),
    [dadosConvertidos, anoSelecionado]
  );

  const resumoCategorias = useMemo(() => {
    const res = {};
    const categorias = [
      "Moradia",
      "Mercado",
      "Restaurante",
      "Transporte",
      "Saúde",
      "Assinaturas",
      "Compras",
      "Passeio",
      "Salário",
      "Adiantamento",
      "Transferencia",
      "Outros",
    ];
    categorias.forEach((c) => {
      res[c] = 0;
    });
    dadosFiltradosPeriodo.forEach((item) => {
      if (!item.categoria) return;
      const v = Number(item.valorConvertido) || 0;
      res[item.categoria] =
        (res[item.categoria] || 0) + (item.status === "receita" ? v : -v);
    });
    return res;
  }, [dadosFiltradosPeriodo]);

  const anosDisponiveis = useMemo(
    () =>
      [
        ...new Set(
          dados
            .filter((i) => i.data)
            .map((i) => Number(i.data.split("T")[0].split("-")[0]))
        ),
      ].sort((a, b) => b - a),
    [dados]
  );

  useEffect(() => {
    if (anosDisponiveis.length && !anosDisponiveis.includes(anoSelecionado)) {
      setAnoSelecionado(anosDisponiveis[0]);
    }
  }, [anosDisponiveis, anoSelecionado]);

  // Floating table header observer
  useEffect(() => {
    const element = tabelaRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setMostrarHeaderTabela(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(element);
    return () => observer.unobserve(element);
  }, [usuario]);

  // ── Ações de Lançamento ───────────────────────────────────────────────────
  function abrirFormNovo() {
    setModoEdicao(false);
    setIdEditando(null);
    setForm({
      ...FORM_VAZIO,
      cartoesId:
        cartaoAtivo && cartaoAtivo !== "todos" ? String(cartaoAtivo) : "",
    });
    setMostrarForm((v) => !v);
    if (stepOnboarding === 3) {
      setStepOnboarding(4);
    }
  }

  function fecharForm() {
    setMostrarForm(false);
    setModoEdicao(false);
    setIdEditando(null);
    setForm(FORM_VAZIO);
  }

  function abrirFormEdicao() {
    const id = selecionados[0];
    const item = dados.find((i) => i.id === id);
    if (!item) return;
    setModoEdicao(true);
    setIdEditando(id);
    setForm({
      data: item.data?.split("T")[0] || "",
      descricao: item.descricao,
      valor: item.valor,
      categoria: item.categoria,
      status: item.status,
      cartoesId: item.cartoesId,
    });
    setMostrarForm(true);
  }

  async function cadastrar(e) {
    e.preventDefault();
    if (!form.cartoesId) {
      dispararToast("Selecione um cartão!", "erro");
      return;
    }

    try {
      const url = modoEdicao
        ? `${API_URL}/lancamentos/${idEditando}`
        : `${API_URL}/lancamentos`;
      const method = modoEdicao ? "PUT" : "POST";
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify({ ...form, cartoesId: Number(form.cartoesId) }),
      });

      if (!res.ok) {
        const erro = await res.json().catch(() => ({}));
        dispararToast(erro.error || "Erro ao salvar lançamento.", "erro");
        return;
      }

      fecharForm();
      setSelecionados([]);
      setModoSelecao(false);
      carregarDados();
      dispararToast(
        modoEdicao ? "Lançamento atualizado!" : "Lançamento salvo!"
      );
      if (stepOnboarding === 4 || stepOnboarding === 3) {
        setStepOnboarding(null);
      }
    } catch (err) {
      console.error(err);
      dispararToast("Erro ao salvar lançamento.", "erro");
    }
  }

  async function excluirSelecionados() {
    setConfirmarExclusao(false);
    const qtd = selecionados.length;
    try {
      await Promise.all(
        selecionados.map((id) =>
          apiFetch(`${API_URL}/lancamentos/${id}`, { method: "DELETE" })
        )
      );
      setSelecionados([]);
      setModoSelecao(false);
      carregarDados();
      dispararToast(
        `${qtd} lançamento${qtd !== 1 ? "s" : ""} excluído${qtd !== 1 ? "s" : ""}!`,
        "info"
      );
    } catch (err) {
      console.error(err);
      dispararToast("Erro ao excluir lançamentos.", "erro");
    }
  }

  // ── Ações de Cartão & Onboarding ──────────────────────────────────────────
  function handleOpenAddCartao() {
    if (cartoes.length >= 5) {
      dispararToast("Limite de 5 cartões atingido.", "erro");
      return;
    }
    setMostrarCartao(true);
    if (stepOnboarding === 1) setStepOnboarding(2);
  }

  function handleOnboardingDismiss() {
    if (stepOnboarding === 1) {
      handleOpenAddCartao();
    } else if (stepOnboarding === 3) {
      setMostrarForm(true);
      setStepOnboarding(4);
      setTimeout(() => {
        tabelaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  }

  function handleOnboardingSkip() {
    setStepOnboarding(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (!usuario) {
    return <Auth onLogin={setUsuario} />;
  }

  const anosSelect = anosDisponiveis.length ? anosDisponiveis : [anoSelecionado];
  const mesLabel = `${MESES_COMPLETOS[mesSelecionado - 1]} ${anoSelecionado}`;

  return (
    <>
      {loadingInicial && <LoadingOverlay nome={usuario?.nome} />}

      {!loadingInicial && stepOnboarding !== null && onboardingTargetRef && (
        <OnboardingOverlay
          step={stepOnboarding}
          targetRef={onboardingTargetRef}
          onDismiss={handleOnboardingDismiss}
          onSkip={handleOnboardingSkip}
        />
      )}

      {toast && (
        <Toast
          mensagem={toast.mensagem}
          tipo={toast.tipo}
          onClose={() => setToast(null)}
        />
      )}

      <div className="gf-shell">
        <Header
          isMobile={isMobile}
          mostrarHeaderTabela={mostrarHeaderTabela}
          moedaGlobal={moedaGlobal}
          onChangeMoeda={setMoedaGlobal}
          cartoes={cartoes}
          cartaoAtivo={cartaoAtivo}
          onSelectCartao={setCartaoAtivo}
          onOpenAddCartao={handleOpenAddCartao}
          onOpenRemoverCartao={() => setMostrarRemover(true)}
          onLogout={handleLogout}
          btnAdicionarCartaoRef={btnAdicionarCartaoRef}
          stepOnboarding={stepOnboarding}
          usuarioNome={usuario?.nome}
        />

        <div className="layout">
          <KpiCards
            saldoTotal={saldoTotal}
            saldoAdiantamento={saldoAdiantamento}
            receitasConvertidas={receitasConvertidas}
            despesasConvertidas={despesasConvertidas}
            moedaGlobal={moedaGlobal}
            saldoVisivel={saldoVisivel}
            onToggleSaldo={() => setSaldoVisivel((v) => !v)}
            mesLabel={mesLabel}
            cartaoAtivo={cartaoAtivo}
            cartoes={cartoes}
          />

          <div className="right">
            <div className="top">
              <div className="top-bar">
                <div className="chart-title-group">
                  <div className="actions-buttons">
                    <button
                      type="button"
                      className={!mostrarCambio ? "active" : ""}
                      onClick={() => setMostrarCambio(false)}
                    >
                      <BarChart3 size={14} />
                      Mensal
                    </button>
                    <button
                      type="button"
                      className={mostrarCambio ? "active" : ""}
                      onClick={() => setMostrarCambio(true)}
                    >
                      <ArrowLeftRight size={14} />
                      Câmbio
                    </button>
                  </div>

                  <span className="chart-caption">
                    {mostrarCambio
                      ? "Cotações dos últimos 30 dias"
                      : `Evolução mensal de ${anoSelecionado}`}
                  </span>
                </div>

                {!mostrarCambio && (
                  <div className="button-mm-yy">
                    <select
                      value={anoSelecionado}
                      onChange={(e) => setAnoSelecionado(Number(e.target.value))}
                      aria-label="Selecionar ano do gráfico"
                    >
                      {anosSelect.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                    {isMobile && (
                      <select
                        value={semestre}
                        onChange={(e) => setSemestre(Number(e.target.value))}
                        aria-label="Selecionar semestre"
                      >
                        <option value={1}>Jan - Jun</option>
                        <option value={2}>Jul - Dez</option>
                      </select>
                    )}
                  </div>
                )}
              </div>

              {mostrarCambio ? (
                <CambioChart />
              ) : (
                <FinanceChart
                  dados={dadosDoAno}
                  moeda={moedaGlobal}
                  isMobile={isMobile}
                  semestre={semestre}
                />
              )}
            </div>
          </div>
        </div>

        <CategorySummary
          anoSelecionado={anoSelecionado}
          onChangeAno={setAnoSelecionado}
          mesSelecionado={mesSelecionado}
          onChangeMes={setMesSelecionado}
          anosDisponiveis={anosDisponiveis}
          resumoCategorias={resumoCategorias}
          moedaGlobal={moedaGlobal}
          isMobile={isMobile}
        />

        <TransactionsSection
          tabelaRef={tabelaRef}
          busca={busca}
          onChangeBusca={setBusca}
          categoriaFiltro={categoriaFiltro}
          onChangeCategoriaFiltro={setCategoriaFiltro}
          mostrarForm={mostrarForm}
          modoEdicao={modoEdicao}
          modoSelecao={modoSelecao}
          selecionados={selecionados}
          onToggleSelecao={() => {
            setModoSelecao((v) => !v);
            setSelecionados([]);
          }}
          onSetSelecionados={setSelecionados}
          onAbrirFormNovo={abrirFormNovo}
          onFecharForm={fecharForm}
          onAbrirFormEdicao={abrirFormEdicao}
          onSolicitarExclusao={() => setConfirmarExclusao(true)}
          onCadastrar={cadastrar}
          form={form}
          setField={setField}
          cartoes={cartoes}
          cartaoAtivo={cartaoAtivo}
          dadosPagina={dadosPagina}
          dadosFiltradosCount={dadosFiltrados.length}
          paginaSegura={paginaSegura}
          totalPaginas={totalPaginas}
          onChangePagina={setPaginaAtual}
          moedaGlobal={moedaGlobal}
          mostrarHeaderTabela={mostrarHeaderTabela}
          btnAdicionarLancRef={btnAdicionarLancRef}
          formLancamentoRef={formLancamentoRef}
        />

        {mostrarCartao && (
          <div
            ref={modalAddCartaoRef}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: stepOnboarding === 2 ? 3500 : 2000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AddCartao
              onClose={() => {
                setMostrarCartao(false);
                if (stepOnboarding === 2 && cartoes.length === 0) {
                  setStepOnboarding(1);
                }
              }}
              onCreated={async () => {
                const lista = await carregarCartoes();
                setMostrarCartao(false);
                dispararToast("Cartão criado com sucesso!");
                if (stepOnboarding === 2 && lista && lista.length > 0) {
                  setStepOnboarding(3);
                  setTimeout(() => {
                    tabelaRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }, 400);
                }
              }}
            />
          </div>
        )}

        {mostrarRemover && (
          <RemoverCartao
            onClose={() => setMostrarRemover(false)}
            cartoes={cartoes}
            onNotify={dispararToast}
            onDeleted={() => {
              carregarCartoes();
              carregarDados();
            }}
          />
        )}

        {confirmarExclusao && (
          <ConfirmModal
            titulo="Excluir lançamentos"
            mensagem={`Deseja excluir ${selecionados.length} lançamento${
              selecionados.length !== 1 ? "s" : ""
            } selecionado${selecionados.length !== 1 ? "s" : ""}? Esta ação não pode ser desfeita.`}
            textoConfirmar="Excluir"
            onConfirm={excluirSelecionados}
            onCancel={() => setConfirmarExclusao(false)}
          />
        )}
      </div>
    </>
  );
}
