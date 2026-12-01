import { safeGet, safeSet } from "./storage.js";
import { MAX_ITEMS, TICKER_REGEX } from "./constants.js";
import { normalizeStorage } from "./helpers.js";

// -- LIMPEZA NO BOOT
export const sanitizeTickers = (list) => {
  if (!Array.isArray(list)) return [];
  return [...new Set(list)]
    .map(t => String(t).trim().toUpperCase())
    .filter(t => /^[A-Z0-9]+$/.test(t));
};

// ------- parser seguro = util para blindar a leitura do tickers-list
// ------- normalizar tickers SEM exceção
export const safeParseTickers = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    return raw.split(",").map(t => t.trim()).filter(Boolean);
  }
  if (typeof raw === "object") {
    if (Array.isArray(raw.value)) return raw.value;
    if (typeof raw.value === "string") {
      return raw.value.split(",").map(t => t.trim()).filter(Boolean);
    }
  }
  return [];
};


// ==================================================
// NOVA FUNÇÃO: SINCRONIZAÇÃO DO SNAPSHOT
// ==================================================

const SNAP_KEY = "last-valid-snapshot";
const SNAP_VERSION_KEY = "snapshot-tickers-version";

export const syncSnapshotTickers = async (store, tickers) => {

  if (!Array.isArray(tickers) || !tickers.length) {
    console.warn("⚠️ sincronização cancelada: tickers vazios");
    return false;
  }

  // Assinatura da composição, independente da ordem
  const version = JSON.stringify([...tickers].sort());

  const previousVersion = await safeGet(store, SNAP_VERSION_KEY);

  // Nenhuma mudança na composição
  if (previousVersion === version) {
    console.log("✅ SNAPSHOT: composição já sincronizada");
    return false;
  }

  console.log("🔄 SNAPSHOT: mudança na composição detectada");

  const snapshot = await safeGet(store, SNAP_KEY);

  if (snapshot) {

    const snapshotData = normalizeStorage(snapshot).data;

    if (!Array.isArray(snapshotData)) {
      throw new Error("Estrutura inválida no last-valid-snapshot");
    }

    const validTickers = new Set(tickers);

    const cleaned = snapshotData.filter(item =>
      item?.symbol &&
      validTickers.has(
        String(item.symbol).trim().toUpperCase()
      )
    );

    const removed = snapshotData.length - cleaned.length;

    // Só grava se realmente houver remoção
    if (removed > 0) {

      await safeSet(store, SNAP_KEY, {
        ...snapshot,
        data: cleaned,
        updatedAt: Date.now()
      });

      console.log("🧹 SNAPSHOT LIMPO:", {
        antes: snapshotData.length,
        depois: cleaned.length,
        removidos: removed
      });

    } else {
      console.log("✅ SNAPSHOT: nenhum ativo antigo encontrado");
    }
  }

  // Registrar versão somente após concluir a sincronização
  await safeSet(store, SNAP_VERSION_KEY, version);

  console.log("📌 SNAPSHOT VERSION ATUALIZADA");

  return true;
};


// --- Helper para buscar tickers dinâmicos no Blobs
// já faz parse e trata fallback
export async function getTickers (store) {
  const data = await safeGet(store, "tickers-list");
  const raw =
    Array.isArray(data)
      ? data
      : data?.value ?? data;
  const tickers = sanitizeTickers(safeParseTickers(raw));
  // 🔥 BOOT CLEANUP (REMOVE ESTADO FANTASMA)
  if (Array.isArray(raw)) {
    const cleaned = sanitizeTickers(raw);
    // sobrescreve o storage com versão limpa automaticamente = Evitar regravar sempre no boot
    if (JSON.stringify(cleaned) !== JSON.stringify(raw)) {
      await safeSet(store, "tickers-list", cleaned);
      console.log("🧼 tickers sanitizados no boot:", cleaned);
    }
  }
  // Cria automaticamente o tickers-list se não existir
  if (!tickers.length) {
    console.warn("⚠️ tickers vazia → inicializando padrão");
    const fallback = sanitizeTickers( [
      "ALPA4", "ASAI3", "AUPO11", "BBDC4", "BOVA11", "BSHY39",
      "BTER11", "B5P211", "CAML3", "CHIP11", "CMIN3", "DXCO3",
      "GRND3", "GOAT11", "HAPV3", "IMAB11", "IRFM11", "ITUB4",
      "IVVB11", "JALL3", "KLBN4", "NASD11", "NBIT11", "PACB11",
      "RAIL3", "ROXO34", "SIMH3", "SLCE3", "SMAL11", "SOLH11",
      "USDB11", "VIVT3", "5PRE11"
    ]);

    // 🔥 bootstrap automático (uma única vez na prática)
    await safeSet(store, "tickers-list", fallback);

    // Retorna a lista limitada, mantendo a sincronização
    const result = fallback.slice(0, MAX_ITEMS);
    await syncSnapshotTickers(store, result);
    return result;
  }

  const result = tickers.slice(0, MAX_ITEMS);

  // NOVO: sincronização automática do snapshot
  await syncSnapshotTickers(store, result);

  return result;
};


//-- Evitar tickers-list vazio
export const updateTickersList = async (store, tickers) => {
  if (!Array.isArray(tickers) || tickers.length === 0) {
    throw new Error("🚨 tentativa de salvar tickers-list vazia");
  }
  const clean = [...new Set(tickers.map(t => t.trim()).filter(Boolean))];
  if (!clean.length) {
    throw new Error("🚨 tickers-list inválida após limpeza");
  }
  await safeSet(store, "tickers-list", clean);

  // NOVO: sincronização imediata após alteração
  await syncSnapshotTickers(store, clean.slice(0, MAX_ITEMS));

  console.log("📦 tickers-list atualizada:", clean.length);
};


export const formatLongName = (name) => {
  if (!name) return null;
  return name
    .replace(/\bS\.A\.?\b/gi, "")
    .replace(/\bSA\b/gi, "")
    .replace(/\bS\/A\b/gi, "")        // =>  S/A
    .replace(/\bLtd\b/gi, "")
    .replace(/\bHOLDING\b/gi, "")
    .replace(/\bINVESTMENTS?\b/gi, "")
    .replace(/\bInvestimentos?\b/gi, "")
    .replace(/\bParticipações?\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+\./g, "")
    .replace(/\s+e\s+/gi, " ")
    .replace(/\s+e$/i, "")
    .replace(/\b[eE]\b/g, "")
    .trim();
};

export const validateTicker = (symbol) => {
  return TICKER_REGEX.test(symbol);
};


export const getNextTicker = async (store, list) => {
  if (!Array.isArray(list) || list.length === 0) {
    console.warn("⚠️ getNextTicker recebeu lista vazia");
    return null;
  }
  const key = "ticker-index";
  const stored = await safeGet(store, key);
  // cobre erros de: objeto { value }, número puro, lixo → fallback 0 e Se stored = {} → vira NaN
  let index = Number( stored && typeof stored === "object" ? stored.value : stored );
  if (!Number.isInteger(index)) index = 0;
  // evitar crescimento inútil do índice
  const currentIndex = index % list.length;
  const nextIndex = (index + 1) % list.length;
  console.log("📍 index atual:", index, "| current:", currentIndex, "| next:", nextIndex);
  // Sequencia correta: índice está sendo persistido no Blobs e sem race condition
  // index atual: 0 | current: 0 | next: 1
  // index atual: 1 | current: 1 | next: 0
  // index atual: 0 | current: 0 | next: 1
  await safeSet(store, key, {
    value: nextIndex,
    updatedAt: Date.now()
  });
  return list[currentIndex];
};
