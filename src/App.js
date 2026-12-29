import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  BarChart3,
  ArrowLeftRight,
  PieChart as PieIcon,
} from "lucide-react";

import API_URL, { apiFetch } from "./services/api";
import {
  CATEGORIAS_FIXAS,
  MESES_COMPLETOS,
  getHojeLocalISO,
  normalizarMoeda,
  parseValorNumerico,
} from "./utils/formatters";
import { applyCardTheme } from "./utils/color";
import { sugerirCategoria } from "./utils/categorizer";

import Auth from "./components/auth/Auth";
import Header from "./components/layout/Header";
import DesktopBottomBar from "./components/layout/DesktopBottomBar";
import { MobileTopBar, MobileBottomNav } from "./components/layout/MobileNav";
import KpiCards from "./components/dashboard/KpiCards";
import FinanceChart from "./components/dashboard/FinanceChart";
import CategoryChart from "./components/dashboard/CategoryChart";
import CambioChart from "./components/dashboard/CambioChart";
import MonthlyInsights from "./components/dashboard/MonthlyInsights";
import CategoryInsights from "./components/dashboard/CategoryInsights";
import CategorySummary from "./components/dashboard/CategorySummary";
import TransactionsSection from "./components/dashboard/TransactionsSection";
import AddCartao from "./components/modals/AddCartao";
import RemoverCartao from "./components/modals/RemoverCartao";
import TransferenciaModal from "./components/modals/TransferenciaModal";
import OrcamentoModal from "./components/modals/OrcamentoModal";
import TransactionModal from "./components/modals/TransactionModal";
import ProfileModal from "./components/modals/ProfileModal";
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

const ORCAMENTOS_STORAGE_KEY = "gf_orcamentos_local";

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

function readLocalBudgets() {
  try {
    const raw = localStorage.getItem(ORCAMENTOS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [usuario, setUsuario] = useState(() => readStoredUser());
  const [loadingInicial, setLoadingInicial] = useState(() =>
    Boolean(readStoredUser())
  );
  const [dados, setDados] = useState([]);
  const [saldoVisivel, setSaldoVisivel] = useState(true);
  const [cartoes, setCartoes] = useState([]);
  const [cartaoAtivo, setCartaoAtivo] = useState(null);
  const [taxas, setTaxas] = useState({});
  const [moedaGlobal, setMoedaGlobal] = useState("BRL");
  const [moedasAtivas, setMoedasAtivas] = useState(["BRL", "USD", "EUR"]);
  const [orcamentos, setOrcamentos] = useState({});

  // Filtros e ordenação da tabela
  const [busca, setBusca] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("todas");
  const [ordenacao, setOrdenacao] = useState("data-desc");

  // UI toggles
  const [abaAtiva, setAbaAtiva] = useState("visao"); // "visao" | "lancamentos" | "categorias"
  const [mobileMenuAberto, setMobileMenuAberto] = useState(false);
  const [mostrarCartao, setMostrarCartao] = useState(false);
  const [cartaoEditando, setCartaoEditando] = useState(null);
  const [mostrarRemover, setMostrarRemover] = useState(false);
  const [mostrarTransferir, setMostrarTransferir] = useState(false);
  const [mostrarOrcamentos, setMostrarOrcamentos] = useState(false);
  const [perfilModalAba, setPerfilModalAba] = useState(null); // null | "contato" | "senha"
  const [mostrarForm, setMostrarForm] = useState(false);
  const [modoGrafico, setModoGrafico] = useState("mensal");
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const tabelaRef = useRef(null);
  const primeiraTabelaRef = useRef(null);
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

  // Seleção / Edição
  const [modoSelecao, setModoSelecao] = useState(false);
  const [selecionados, setSelecionados] = useState([]);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  // Formulário
  const [form, setForm] = useState(FORM_VAZIO);
  const [categoriaManual, setCategoriaManual] = useState(false);
  const [categoriaAutoAplicada, setCategoriaAutoAplicada] = useState(false);
  const setField = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const sugestaoCategoria = useMemo(() => {
    if (modoEdicao) return null;
    return sugerirCategoria(form.descricao, dados);
  }, [form.descricao, dados, modoEdicao]);

  // Datas / Período
  const hoje = new Date();
  const [anoSelecionado, setAnoSelecionado] = useState(hoje.getFullYear());
  const [mesSelecionado, setMesSelecionado] = useState(hoje.getMonth() + 1);
  const [semestre, setSemestre] = useState(1);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMobileMenuAberto(false);
    };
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
    setOrcamentos({});
    setCartaoAtivo(null);
    setStepOnboarding(null);
    setMobileMenuAberto(false);
    setPerfilModalAba(null);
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
          `https://api.frankfurter.dev/v1/${fmt(passado)}..${fmt(agora)}?from=EUR&to=USD,JPY,GBP,CNY,CHF,AUD,CAD,HKD,SGD,BRL`
        );
        const data = await res.json();
        if (!data?.rates) return;
        const ultima = Object.keys(data.rates).pop();
        const rates = data.rates[ultima];
        setTaxas({ EUR: 1, ...rates });
      } catch (err) {
        console.error(err);
      }
    }
    carregarTaxas();
  }, []);

  // ── API: Dados, Cartões e Orçamentos ──────────────────────────────────────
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

  const carregarOrcamentos = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await apiFetch(`${API_URL}/orcamentos`);
      if (res.status === 404) {
        setOrcamentos(readLocalBudgets());
        return;
      }
      if (!res.ok) return;
      const lista = await res.json();
      if (Array.isArray(lista)) {
        const map = {};
        lista.forEach((o) => {
          map[o.categoria] = { limite: Number(o.limite), moeda: o.moeda || "BRL" };
        });
        setOrcamentos(map);
      }
    } catch {
      setOrcamentos(readLocalBudgets());
    }
  }, []);

  const carregarPerfil = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await apiFetch(`${API_URL}/perfil`);
      if (!res.ok) return;
      const data = await res.json();
      if (data?.usuario) {
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
        setUsuario(data.usuario);
      }
    } catch {
      // ignora silenciosamente caso API antiga não tenha /perfil ainda
    }
  }, []);

  const carregarMoedas = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await apiFetch(`${API_URL}/moedas`);
      if (!res.ok) return;
      const lista = await res.json();
      if (Array.isArray(lista) && lista.length > 0) {
        const codigos = lista.map((m) => m.codigo);
        setMoedasAtivas(codigos);
        if (!codigos.includes(moedaGlobal)) {
          setMoedaGlobal(codigos[0]);
        }
      }
    } catch {
      // fallback padrão BRL/USD/EUR
    }
  }, [moedaGlobal]);

  // Carregamento inicial ao autenticar
  const usuarioId = usuario?.id;
  useEffect(() => {
    if (!usuarioId) return;
    let cancelado = false;
    setLoadingInicial(true);

    async function carregarTudo() {
      const tempoMinimo = new Promise((r) => setTimeout(r, 400));
      const [lista] = await Promise.all([
        carregarCartoes(),
        carregarDados(),
        carregarOrcamentos(),
        carregarPerfil(),
        carregarMoedas(),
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
  }, [usuarioId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (loadingInicial) return;
    if (
      cartoes.length > 0 &&
      dados.length === 0 &&
      stepOnboarding !== null &&
      stepOnboarding < 3
    ) {
      setAbaAtiva("lancamentos");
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

  const dadosMesAnterior = useMemo(() => {
    const mesAnt = mesSelecionado === 1 ? 12 : mesSelecionado - 1;
    const anoAnt = mesSelecionado === 1 ? anoSelecionado - 1 : anoSelecionado;
    return dadosConvertidos.filter((item) => {
      if (!item.data) return false;
      const [ano, mes] = item.data.split("T")[0].split("-");
      return Number(ano) === anoAnt && Number(mes) === mesAnt;
    });
  }, [dadosConvertidos, anoSelecionado, mesSelecionado]);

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

  const receitasMesAnterior = useMemo(
    () =>
      dadosMesAnterior
        .filter(
          (i) =>
            i.status === "receita" &&
            i.categoria !== "Adiantamento" &&
            i.categoria !== "Transferencia"
        )
        .reduce((acc, i) => acc + Number(i.valorConvertido), 0),
    [dadosMesAnterior]
  );

  const despesasMesAnterior = useMemo(
    () =>
      dadosMesAnterior
        .filter(
          (i) =>
            i.status === "despesa" &&
            i.categoria !== "Adiantamento" &&
            i.categoria !== "Transferencia"
        )
        .reduce((acc, i) => acc + Number(i.valorConvertido), 0),
    [dadosMesAnterior]
  );

  const gastosMesAnterior = useMemo(() => {
    const gastos = {};
    CATEGORIAS_FIXAS.forEach((c) => {
      gastos[c] = 0;
    });
    dadosMesAnterior.forEach((item) => {
      if (!item.categoria || item.status !== "despesa") return;
      gastos[item.categoria] =
        (gastos[item.categoria] || 0) + (Number(item.valorConvertido) || 0);
    });
    return gastos;
  }, [dadosMesAnterior]);

  const qtdDespesasMes = useMemo(
    () =>
      dadosFiltradosPeriodo.filter(
        (i) =>
          i.status === "despesa" &&
          i.categoria !== "Adiantamento" &&
          i.categoria !== "Transferencia"
      ).length,
    [dadosFiltradosPeriodo]
  );

  const saldoTotal = useMemo(
    () =>
      dadosConvertidos.reduce((acc, i) => {
        if (!i.data) return acc;
        const [ano, mes] = i.data.split("T")[0].split("-");
        const anoNum = Number(ano);
        const mesNum = Number(mes);
        if (
          anoNum > anoSelecionado ||
          (anoNum === anoSelecionado && mesNum > mesSelecionado)
        ) {
          return acc;
        }
        if (i.status === "receita") return acc + Number(i.valorConvertido);
        if (i.status === "despesa") return acc - Number(i.valorConvertido);
        return acc;
      }, 0),
    [dadosConvertidos, anoSelecionado, mesSelecionado]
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

  const dadosFiltrados = useMemo(() => {
    const filtrados = dadosConvertidos.filter((item) => {
      const correspondeBusca = item.descricao
        ?.toLowerCase()
        .includes(busca.toLowerCase());
      const correspondeCategoria =
        categoriaFiltro === "todas" || item.categoria === categoriaFiltro;

      return correspondeBusca && correspondeCategoria;
    });

    return [...filtrados].sort((a, b) => {
      if (ordenacao === "data-asc") {
        return (a.data || "").localeCompare(b.data || "");
      }
      if (ordenacao === "valor-desc") {
        return Number(b.valorConvertido) - Number(a.valorConvertido);
      }
      if (ordenacao === "valor-asc") {
        return Number(a.valorConvertido) - Number(b.valorConvertido);
      }
      return (b.data || "").localeCompare(a.data || "");
    });
  }, [dadosConvertidos, busca, categoriaFiltro, ordenacao]);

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

  const { resumoCategorias, gastosCategorias } = useMemo(() => {
    const res = {};
    const gastos = {};
    CATEGORIAS_FIXAS.forEach((c) => {
      res[c] = 0;
      gastos[c] = 0;
    });
    dadosFiltradosPeriodo.forEach((item) => {
      if (!item.categoria) return;
      const v = Number(item.valorConvertido) || 0;
      res[item.categoria] =
        (res[item.categoria] || 0) + (item.status === "receita" ? v : -v);
      if (item.status === "despesa") {
        gastos[item.categoria] = (gastos[item.categoria] || 0) + v;
      }
    });
    return { resumoCategorias: res, gastosCategorias: gastos };
  }, [dadosFiltradosPeriodo]);

  const orcamentosConvertidos = useMemo(() => {
    const res = {};
    Object.entries(orcamentos).forEach(([cat, info]) => {
      if (!info?.limite) return;
      const origem = normalizarMoeda(info.moeda || "BRL");
      res[cat] =
        !taxas || !Object.keys(taxas).length || origem === moedaGlobal
          ? Number(info.limite)
          : converter(Number(info.limite), origem, moedaGlobal);
    });
    return res;
  }, [orcamentos, moedaGlobal, taxas, converter]);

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

  useEffect(() => {
    if (abaAtiva !== "lancamentos") {
      setMostrarHeaderTabela(false);
      return;
    }

    const atualizar = () => {
      const el = primeiraTabelaRef.current;
      if (!el) {
        setMostrarHeaderTabela(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      setMostrarHeaderTabela(rect.top <= 78);
    };

    atualizar();
    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar, { passive: true });
    return () => {
      window.removeEventListener("scroll", atualizar);
      window.removeEventListener("resize", atualizar);
    };
  }, [usuario, abaAtiva]);

  // ── Ações de Lançamento ───────────────────────────────────────────────────
  function abrirFormNovo() {
    setModoEdicao(false);
    setIdEditando(null);
    setCategoriaManual(false);
    setCategoriaAutoAplicada(false);
    setForm({
      ...FORM_VAZIO,
      data: getHojeLocalISO(),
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
    setCategoriaManual(false);
    setCategoriaAutoAplicada(false);
    setForm(FORM_VAZIO);
  }

  function abrirFormEdicao() {
    const id = selecionados[0];
    const item = dados.find((i) => i.id === id);
    if (!item) return;
    setModoEdicao(true);
    setIdEditando(id);
    setCategoriaManual(true);
    setCategoriaAutoAplicada(false);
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

  function handleDescricaoChange(novaDesc) {
    const sug = !modoEdicao ? sugerirCategoria(novaDesc, dados) : null;
    setForm((prev) => {
      const next = { ...prev, descricao: novaDesc };
      if (sug && !categoriaManual) {
        next.categoria = sug.categoria;
        if (sug.status) next.status = sug.status;
        setCategoriaAutoAplicada(true);
      } else if (!novaDesc.trim() && !categoriaManual) {
        next.categoria = "";
        setCategoriaAutoAplicada(false);
      }
      return next;
    });
  }

  function handleCategoriaManualChange(novaCategoria) {
    setCategoriaManual(Boolean(novaCategoria));
    setCategoriaAutoAplicada(false);
    setForm((prev) => ({ ...prev, categoria: novaCategoria }));
  }

  function handleAplicarSugestao(sug) {
    if (!sug) return;
    setCategoriaManual(false);
    setCategoriaAutoAplicada(true);
    setForm((prev) => ({
      ...prev,
      categoria: sug.categoria,
      ...(sug.status ? { status: sug.status } : {}),
    }));
  }

  function duplicarLancamento(id) {
    const item = dados.find((i) => i.id === id);
    if (!item) return;
    setModoEdicao(false);
    setIdEditando(null);
    setCategoriaManual(true);
    setCategoriaAutoAplicada(false);
    setForm({
      data: getHojeLocalISO(),
      descricao: item.descricao,
      valor: item.valor,
      categoria: item.categoria,
      status: item.status,
      cartoesId: item.cartoesId,
    });
    setMostrarForm(true);
    setModoSelecao(false);
    setSelecionados([]);
    dispararToast("Lançamento duplicado. Ajuste e cadastre!", "info");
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

  // ── Orçamentos ────────────────────────────────────────────────────────────
  async function salvarOrcamentos(valores) {
    const novoMapa = {};
    Object.entries(valores).forEach(([cat, val]) => {
      const num = Number(val);
      if (Number.isFinite(num) && num > 0) {
        novoMapa[cat] = { limite: num, moeda: moedaGlobal };
      }
    });

    setOrcamentos(novoMapa);
    localStorage.setItem(ORCAMENTOS_STORAGE_KEY, JSON.stringify(novoMapa));

    try {
      let usouApi = true;
      await Promise.all(
        Object.entries(valores).map(async ([cat, val]) => {
          const num = Number(val);
          if (Number.isFinite(num) && num > 0) {
            const res = await apiFetch(`${API_URL}/orcamentos`, {
              method: "PUT",
              body: JSON.stringify({
                categoria: cat,
                limite: num,
                moeda: moedaGlobal,
              }),
            });
            if (res.status === 404) usouApi = false;
          } else if (orcamentos[cat]) {
            const res = await apiFetch(
              `${API_URL}/orcamentos/${encodeURIComponent(cat)}`,
              { method: "DELETE" }
            );
            if (res.status === 404) usouApi = false;
          }
        })
      );
      dispararToast(
        usouApi
          ? "Tetos por categoria salvos!"
          : "Tetos salvos localmente (faça push do back-end para sincronizar)."
      );
    } catch {
      dispararToast("Tetos salvos localmente.");
    }
  }

  async function handleAddMoeda(codigo) {
    if (moedasAtivas.includes(codigo)) return;
    if (moedasAtivas.length >= 5) {
      dispararToast("Limite máximo de 5 moedas atingido.", "erro");
      return;
    }
    try {
      const res = await apiFetch(`${API_URL}/moedas`, {
        method: "POST",
        body: JSON.stringify({ codigo }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        dispararToast(data.error || "Não foi possível adicionar a moeda.", "erro");
        return;
      }
      setMoedasAtivas((prev) => [...prev, codigo]);
      setMoedaGlobal(codigo);
      dispararToast(`Moeda ${codigo} adicionada!`);
    } catch {
      dispararToast("Erro ao adicionar moeda.", "erro");
    }
  }

  async function handleRemoveMoeda(codigo) {
    if (moedasAtivas.length <= 1) {
      dispararToast("Você precisa manter pelo menos 1 moeda ativa.", "erro");
      return;
    }
    try {
      const res = await apiFetch(`${API_URL}/moedas/${codigo}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        dispararToast(data.error || "Não foi possível remover a moeda.", "erro");
        return;
      }
      const restantes = moedasAtivas.filter((m) => m !== codigo);
      setMoedasAtivas(restantes);
      if (moedaGlobal === codigo && restantes.length > 0) {
        setMoedaGlobal(restantes[0]);
      }
      dispararToast(`Moeda ${codigo} removida.`, "info");
    } catch {
      dispararToast("Erro ao remover moeda.", "erro");
    }
  }

  // ── Clique em categoria (gráfico / insights / resumo) ─────────────────────
  function handleSelectCategoriaFromChart(cat) {
    setCategoriaFiltro(cat);
    setAbaAtiva("lancamentos");
    window.scrollTo({ top: 0, behavior: "smooth" });
    dispararToast(`Filtrando lançamentos por "${cat}"`, "info");
  }

  // ── Ações de Cartão & Onboarding ──────────────────────────────────────────
  function handleOpenAddCartao() {
    if (cartoes.length >= 5) {
      dispararToast("Limite de 5 cartões atingido.", "erro");
      return;
    }
    setCartaoEditando(null);
    setMostrarCartao(true);
    if (stepOnboarding === 1) setStepOnboarding(2);
  }

  function handleOpenEditCartao(cartao) {
    setCartaoEditando(cartao);
    setMostrarCartao(true);
  }

  function handleOnboardingDismiss() {
    if (stepOnboarding === 1) {
      handleOpenAddCartao();
    } else if (stepOnboarding === 3) {
      setModoEdicao(false);
      setIdEditando(null);
      setCategoriaManual(false);
      setCategoriaAutoAplicada(false);
      setForm((f) => ({
        ...f,
        data: f.data || getHojeLocalISO(),
        cartoesId:
          f.cartoesId ||
          (cartaoAtivo && cartaoAtivo !== "todos" ? String(cartaoAtivo) : ""),
      }));
      setMostrarForm(true);
      setStepOnboarding(4);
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
        {!isMobile ? (
          <>
            <Header
              mostrarHeaderTabela={mostrarHeaderTabela}
              abaAtiva={abaAtiva}
              onSelectAba={(aba) => {
                setAbaAtiva(aba);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              totalLancamentos={dadosFiltrados.length}
              cartoes={cartoes}
              cartaoAtivo={cartaoAtivo}
              onSelectCartao={setCartaoAtivo}
              onOpenAddCartao={handleOpenAddCartao}
              onOpenRemoverCartao={() => setMostrarRemover(true)}
              onOpenTransferir={() => setMostrarTransferir(true)}
              btnAdicionarCartaoRef={btnAdicionarCartaoRef}
            />

            {abaAtiva !== "lancamentos" && (
              <div className="period-bar">
                <h1 className="period-bar-title">
                  {abaAtiva === "visao" ? "Visão Geral" : "Categorias"}
                </h1>
                <div className="button-mm-yy">
                  <select
                    value={mesSelecionado}
                    onChange={(e) => setMesSelecionado(Number(e.target.value))}
                    aria-label="Selecionar mês global"
                  >
                    {MESES_COMPLETOS.map((nome, i) => (
                      <option key={i + 1} value={i + 1}>
                        {nome}
                      </option>
                    ))}
                  </select>
                  <select
                    value={anoSelecionado}
                    onChange={(e) => setAnoSelecionado(Number(e.target.value))}
                    aria-label="Selecionar ano global"
                  >
                    {anosSelect.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </>
        ) : (
          <MobileTopBar
            abaAtiva={abaAtiva}
            cartoes={cartoes}
            cartaoAtivo={cartaoAtivo}
            moedaGlobal={moedaGlobal}
            mesSelecionado={mesSelecionado}
            anoSelecionado={anoSelecionado}
            anosSelect={anosSelect}
            onChangeMes={setMesSelecionado}
            onChangeAno={setAnoSelecionado}
            onOpenAddCartao={handleOpenAddCartao}
            btnAdicionarCartaoRef={btnAdicionarCartaoRef}
            onToggleMenu={() => setMobileMenuAberto((v) => !v)}
          />
        )}

        {/* ── ABA 1: VISÃO GERAL ── */}
        {abaAtiva === "visao" && (
          <>
            <div className="layout">
              <KpiCards
                saldoTotal={saldoTotal}
                saldoAdiantamento={saldoAdiantamento}
                receitasConvertidas={receitasConvertidas}
                despesasConvertidas={despesasConvertidas}
                receitasMesAnterior={receitasMesAnterior}
                despesasMesAnterior={despesasMesAnterior}
                moedaGlobal={moedaGlobal}
                saldoVisivel={saldoVisivel}
                onToggleSaldo={() => setSaldoVisivel((v) => !v)}
                mesLabel={mesLabel}
                cartaoAtivo={cartaoAtivo}
                cartoes={cartoes}
                onEditarCartao={handleOpenEditCartao}
              />

              <div className="right">
                <div className="top">
                  <div className="top-bar">
                    <div className="chart-title-group">
                      <div className="actions-buttons">
                        <button
                          type="button"
                          className={modoGrafico === "mensal" ? "active" : ""}
                          onClick={() => setModoGrafico("mensal")}
                        >
                          <BarChart3 size={14} />
                          Mensal
                        </button>
                        <button
                          type="button"
                          className={modoGrafico === "cambio" ? "active" : ""}
                          onClick={() => setModoGrafico("cambio")}
                        >
                          <ArrowLeftRight size={14} />
                          Câmbio
                        </button>
                      </div>

                      <span className="chart-caption">
                        {modoGrafico === "cambio"
                          ? "Cotações dos últimos 30 dias"
                          : `Evolução mensal de ${anoSelecionado}`}
                      </span>
                    </div>

                    {modoGrafico === "mensal" && isMobile && (
                      <div className="button-mm-yy">
                        <select
                          value={semestre}
                          onChange={(e) => setSemestre(Number(e.target.value))}
                          aria-label="Selecionar semestre"
                        >
                          <option value={1}>Jan - Jun</option>
                          <option value={2}>Jul - Dez</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {modoGrafico === "cambio" ? (
                    <CambioChart moedasAtivas={moedasAtivas} />
                  ) : (
                    <FinanceChart
                      dados={dadosDoAno}
                      moeda={moedaGlobal}
                      isMobile={isMobile}
                      semestre={semestre}
                      privacidade={!saldoVisivel}
                    />
                  )}
                </div>
              </div>
            </div>

            <MonthlyInsights
              receitas={receitasConvertidas}
              despesas={Math.abs(despesasConvertidas)}
              gastosCategorias={gastosCategorias}
              anoSelecionado={anoSelecionado}
              mesSelecionado={mesSelecionado}
              moedaGlobal={moedaGlobal}
              saldoVisivel={saldoVisivel}
              onSelectCategoria={handleSelectCategoriaFromChart}
            />
          </>
        )}

        {/* ── ABA 2: LANÇAMENTOS (DUAS TABELAS: DESPESAS & RECEITAS) ── */}
        {abaAtiva === "lancamentos" && (
          <TransactionsSection
            tabelaRef={tabelaRef}
            primeiraTabelaRef={primeiraTabelaRef}
            busca={busca}
            onChangeBusca={setBusca}
            categoriaFiltro={categoriaFiltro}
            onChangeCategoriaFiltro={setCategoriaFiltro}
            ordenacao={ordenacao}
            onChangeOrdenacao={setOrdenacao}
            modoSelecao={modoSelecao}
            selecionados={selecionados}
            onToggleSelecao={() => {
              setModoSelecao((v) => !v);
              setSelecionados([]);
            }}
            onSetSelecionados={setSelecionados}
            onAbrirFormNovo={abrirFormNovo}
            onAbrirFormEdicao={abrirFormEdicao}
            onDuplicarItem={duplicarLancamento}
            onSolicitarExclusao={() => setConfirmarExclusao(true)}
            cartoes={cartoes}
            cartaoAtivo={cartaoAtivo}
            dadosFiltrados={dadosFiltrados}
            moedaGlobal={moedaGlobal}
            saldoVisivel={saldoVisivel}
            mostrarHeaderTabela={mostrarHeaderTabela}
            btnAdicionarLancRef={btnAdicionarLancRef}
            isMobile={isMobile}
          />
        )}

        {/* ── ABA 3: CATEGORIAS & TETOS (50% LISTA + 50% PIZZA + INSIGHTS) ── */}
        {abaAtiva === "categorias" && (
          <>
            <div className="categories-split">
              <CategorySummary
                anoSelecionado={anoSelecionado}
                mesSelecionado={mesSelecionado}
                resumoCategorias={resumoCategorias}
                gastosCategorias={gastosCategorias}
                orcamentosConvertidos={orcamentosConvertidos}
                onOpenOrcamentos={() => setMostrarOrcamentos(true)}
                onSelectCategoria={handleSelectCategoriaFromChart}
                moedaGlobal={moedaGlobal}
                saldoVisivel={saldoVisivel}
              />

              <div className="categories-split-right">
                <div className="section-bar">
                  <div className="section-heading">
                    <PieIcon size={17} style={{ color: "var(--apple-blue)" }} />
                    <h2>Distribuição de Despesas</h2>
                    <span className="section-heading-badge">{mesLabel}</span>
                  </div>
                </div>

                <CategoryChart
                  dadosPeriodo={dadosFiltradosPeriodo}
                  moeda={moedaGlobal}
                  categoriaAtiva={categoriaFiltro}
                  onSelectCategoria={handleSelectCategoriaFromChart}
                  privacidade={!saldoVisivel}
                />
              </div>
            </div>

            <CategoryInsights
              gastosCategorias={gastosCategorias}
              gastosMesAnterior={gastosMesAnterior}
              orcamentosConvertidos={orcamentosConvertidos}
              qtdDespesasMes={qtdDespesasMes}
              totalDespesasMes={Math.abs(despesasConvertidas)}
              moedaGlobal={moedaGlobal}
              saldoVisivel={saldoVisivel}
              onSelectCategoria={handleSelectCategoriaFromChart}
              onOpenOrcamentos={() => setMostrarOrcamentos(true)}
            />
          </>
        )}

        {mostrarForm && (
          <TransactionModal
            modalRef={formLancamentoRef}
            modoEdicao={modoEdicao}
            form={form}
            setField={setField}
            cartoes={cartoes}
            sugestaoCategoria={sugestaoCategoria}
            categoriaAutoAplicada={categoriaAutoAplicada}
            onAplicarSugestao={handleAplicarSugestao}
            onChangeDescricao={handleDescricaoChange}
            onChangeCategoriaManual={handleCategoriaManualChange}
            onSetDataHoje={() =>
              setForm((f) => ({ ...f, data: getHojeLocalISO() }))
            }
            onSubmit={cadastrar}
            onClose={fecharForm}
            zIndex={stepOnboarding === 4 ? 3500 : 2000}
          />
        )}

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
              cartaoParaEditar={cartaoEditando}
              onClose={() => {
                setMostrarCartao(false);
                setCartaoEditando(null);
                if (stepOnboarding === 2 && cartoes.length === 0) {
                  setStepOnboarding(1);
                }
              }}
              onCreated={async () => {
                const eraEdicao = Boolean(cartaoEditando);
                const [lista] = await Promise.all([
                  carregarCartoes(),
                  carregarMoedas(),
                ]);
                setMostrarCartao(false);
                setCartaoEditando(null);
                dispararToast(
                  eraEdicao
                    ? "Cartão atualizado com sucesso!"
                    : "Cartão criado com sucesso!"
                );
                if (
                  !eraEdicao &&
                  stepOnboarding === 2 &&
                  lista &&
                  lista.length > 0
                ) {
                  setAbaAtiva("lancamentos");
                  setStepOnboarding(3);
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

        {mostrarTransferir && (
          <TransferenciaModal
            cartoes={cartoes}
            cartaoAtivo={cartaoAtivo}
            taxas={taxas}
            onClose={() => setMostrarTransferir(false)}
            onNotify={dispararToast}
            onCompleted={() => {
              carregarDados();
            }}
          />
        )}

        {mostrarOrcamentos && (
          <OrcamentoModal
            orcamentos={orcamentos}
            moedaGlobal={moedaGlobal}
            onSaveAll={salvarOrcamentos}
            onClose={() => setMostrarOrcamentos(false)}
          />
        )}

        {perfilModalAba && (
          <ProfileModal
            usuario={usuario}
            abaInicial={perfilModalAba}
            onUpdatedUser={setUsuario}
            onNotify={dispararToast}
            onClose={() => setPerfilModalAba(null)}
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

      {!isMobile ? (
        <DesktopBottomBar
          moedaGlobal={moedaGlobal}
          moedasAtivas={moedasAtivas}
          onChangeMoeda={setMoedaGlobal}
          onAddMoeda={handleAddMoeda}
          onRemoveMoeda={handleRemoveMoeda}
          usuario={usuario}
          onOpenPerfil={(aba) => setPerfilModalAba(aba)}
          onLogout={handleLogout}
        />
      ) : (
        <MobileBottomNav
          abaAtiva={abaAtiva}
          onSelectAba={setAbaAtiva}
          menuAberto={mobileMenuAberto}
          onSetMenuAberto={setMobileMenuAberto}
          moedaGlobal={moedaGlobal}
          moedasAtivas={moedasAtivas}
          onChangeMoeda={setMoedaGlobal}
          onAddMoeda={handleAddMoeda}
          onRemoveMoeda={handleRemoveMoeda}
          cartoes={cartoes}
          cartaoAtivo={cartaoAtivo}
          onSelectCartao={setCartaoAtivo}
          onOpenAddCartao={handleOpenAddCartao}
          onOpenTransferir={() => setMostrarTransferir(true)}
          onOpenRemoverCartao={() => setMostrarRemover(true)}
          onOpenPerfil={(aba) => setPerfilModalAba(aba)}
          onLogout={handleLogout}
          usuarioNome={usuario?.nome}
        />
      )}
    </>
  );
}
