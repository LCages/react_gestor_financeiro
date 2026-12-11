function normalizarTexto(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

const REGRAS_PALAVRAS = [
  {
    categoria: "Transporte",
    status: "despesa",
    termos: [
      "uber",
      "99",
      "cabify",
      "taxi",
      "onibus",
      "metro",
      "trem",
      "passagem",
      "bilhete",
      "combustivel",
      "gasolina",
      "etanol",
      "posto",
      "estacionamento",
      "pedagio",
      "ipva",
    ],
  },
  {
    categoria: "Assinaturas",
    status: "despesa",
    termos: [
      "spotify",
      "netflix",
      "amazon prime",
      "prime video",
      "disney",
      "hbo",
      "max",
      "apple",
      "icloud",
      "youtube",
      "chatgpt",
      "openai",
      "assinatura",
      "globoplay",
      "deezer",
    ],
  },
  {
    categoria: "Moradia",
    status: "despesa",
    termos: [
      "aluguel",
      "condominio",
      "luz",
      "energia",
      "enel",
      "agua",
      "sabesp",
      "gas",
      "internet",
      "fibra",
      "iptu",
      "reforma",
      "manutencao",
    ],
  },
  {
    categoria: "Mercado",
    status: "despesa",
    termos: [
      "mercado",
      "supermercado",
      "hipermercado",
      "carrefour",
      "assai",
      "atacadao",
      "pao de acucar",
      "hortifruti",
      "sacolao",
      "padaria",
      "acougue",
      "feira",
    ],
  },
  {
    categoria: "Restaurante",
    status: "despesa",
    termos: [
      "restaurante",
      "ifood",
      "rappi",
      "ze delivery",
      "lanche",
      "pizza",
      "pizzaria",
      "hamburguer",
      "burger",
      "mcdonalds",
      "bk",
      "cafe",
      "cafeteria",
      "bar",
      "almoco",
      "jantar",
      "sushi",
    ],
  },
  {
    categoria: "Saúde",
    status: "despesa",
    termos: [
      "farmacia",
      "drogaria",
      "droga",
      "remedio",
      "medico",
      "consulta",
      "exame",
      "dentista",
      "hospital",
      "clinica",
      "plano de saude",
      "academia",
      "smartfit",
      "psicologo",
    ],
  },
  {
    categoria: "Salário",
    status: "receita",
    termos: [
      "salario",
      "holerite",
      "freelance",
      "freela",
      "pro labore",
      "decimo terceiro",
      "13o",
      "bonus",
      "dividendos",
      "rendimento",
      "remuneracao",
    ],
  },
  {
    categoria: "Adiantamento",
    status: "despesa",
    termos: ["adiantamento", "vale"],
  },
  {
    categoria: "Transferencia",
    status: "despesa",
    termos: ["transferencia", "ted", "doc"],
  },
  {
    categoria: "Compras",
    status: "despesa",
    termos: [
      "amazon",
      "mercado livre",
      "shopee",
      "shein",
      "aliexpress",
      "shopping",
      "roupa",
      "tenis",
      "sapato",
      "presente",
      "eletronico",
      "loja",
    ],
  },
  {
    categoria: "Passeio",
    status: "despesa",
    termos: [
      "cinema",
      "ingresso",
      "show",
      "teatro",
      "viagem",
      "hotel",
      "airbnb",
      "parque",
      "museu",
      "passeio",
      "voo",
      "aerea",
    ],
  },
];

/**
 * Sugere categoria (e status) a partir da descrição digitada:
 * 1) Prioriza o histórico real do usuário (frequência + correspondência)
 * 2) Recorre ao dicionário de palavras-chave comuns
 */
export function sugerirCategoria(descricao, historico = []) {
  const termo = normalizarTexto(descricao);
  if (termo.length < 2) return null;

  // 1. Busca no histórico do próprio usuário
  const placar = {};
  historico.forEach((item) => {
    if (!item?.descricao || !item?.categoria) return;
    const descHist = normalizarTexto(item.descricao);
    if (!descHist) return;

    let peso = 0;
    if (descHist === termo) {
      peso = 10;
    } else if (descHist.includes(termo) || termo.includes(descHist)) {
      peso = 5;
    } else {
      const palavras = termo.split(/\s+/).filter((p) => p.length >= 3);
      const hits = palavras.filter((p) => descHist.includes(p)).length;
      if (hits > 0) peso = hits * 2;
    }

    if (peso > 0) {
      const chave = `${item.categoria}__${item.status || "despesa"}`;
      placar[chave] = (placar[chave] || 0) + peso;
    }
  });

  const melhorHistorico = Object.entries(placar).sort((a, b) => b[1] - a[1])[0];
  if (melhorHistorico) {
    const [categoria, status] = melhorHistorico[0].split("__");
    return { categoria, status, origem: "historico" };
  }

  // 2. Fallback por palavras-chave
  for (const regra of REGRAS_PALAVRAS) {
    if (regra.termos.some((kw) => termo.includes(kw))) {
      return {
        categoria: regra.categoria,
        status: regra.status,
        origem: "regra",
      };
    }
  }

  return null;
}
