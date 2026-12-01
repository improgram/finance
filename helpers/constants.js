
export const MAX_ITEMS = 50;
export const COOLDOWN_429 = 30 * 1000; // 30s de pausa global após 429
export const RATE_LIMIT_KEY = "global-429";
export const LOCK_KEY = "update-lock";
export const LOCK_TTL = 30 * 1000;     // 30s = evitar concorrência e não bloqueia pipeline por minutos
export const TICKER_REGEX = /^[A-Z0-9]{4,12}$/;
export const STORE_NAME = "quotes-blobs";           // STORE_NAME único


// => ETF_INFO export para processTickerUpdate
export const ETF_INFO = {
    AUPO11: { description: "Inflação Longa 2060 (10%) (NTN-B) + LFTs 2027/28/30/31 (Selic)" },
    BOVA11: { description: "80 maiores empresas do Ibovespa" },
    B5P211: { description: "Inflação (NTN-B) Prazo Curto e Medio" },
    BSHY39: { description: "Renda Fixa EUA 1 a 3 anos" },
    BTER11: { description: "Bancos, Energia, Saneamento, Seguros, Telecom" },
    CHIP11: { description: "Chips Semicondutores e IA: NVIDIA, TSMC, Broadcom, ASML e Intel" },
    GOAT11: { description: "IMAB11 (80%) e S&P (19%)" },
    HASH11: { description: "Bitcoin (64,87%) e Ethereum (31,77%)"},
    IMAB11: { description: "Inflação (NTN-B) Prazo Medio e Longo" },
    IRFM11: { description: "Pré-fixado LTN 2026/29/31 e NTN-B" },
    IVVB11: { description: "S&P 500 maiores empresas dos EUA" },
    /*LFTB11: { description: "Tesouro Selic LFT 2027/28/29/30/2060"},*/
    NASD11: { description: "Apple, Amazon, Google, Meta, Microsoft, Nvidia, Testa, Netflix "},
    NBIT11: { description: "Bitcoin contratos Futuros" },
    PACB11: { description: "Inflação (NTN-B) prazo Longo 2050 / 2060" },
    POSB11: { description: "Tesouro Selic (99%) e NTN-B 2060 (1%)" },
    SMAL11: { description: "Empresas de menor capitalização e alto potencial de crescimento"},
    SOLH11: { description: "Indice Nasdaq Criptomoeda Solana" },
    USDB11: { description: "Dolar x Real: renda fixa EUA prazo + 1 ano"},
    "5PRE11": { description: "Pré-fixado NTN-F 2033/2035 e LTN 29/30/32" }
};

