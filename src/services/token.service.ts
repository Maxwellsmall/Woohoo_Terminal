import type { MarketPeriod, Token, TokenLink, TokenPeriodMetrics, TokenSocial } from "../types";

export const TOKEN_ADDRESS = "0x9244708F469199C2e1bC613d31e615E33Bf87777";
const API_BASE = "https://api.dexscreener.com/latest/dex";
const REQUEST_TIMEOUT_MS = 10_000;

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function finiteNumber(value: unknown): number | null {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function nestedRecord(value: unknown, key: string): JsonRecord | null {
  const record = isRecord(value) ? value[key] : null;
  return isRecord(record) ? record : null;
}

function nestedValue(value: unknown, key: string): unknown {
  return isRecord(value) ? value[key] : null;
}

function mapPeriodMetrics(
  period: MarketPeriod,
  transactions: JsonRecord,
  volumes: JsonRecord,
  priceChanges: JsonRecord,
): TokenPeriodMetrics {
  const periodTransactions = nestedRecord(transactions, period);

  return {
    priceChangePct: finiteNumber(nestedValue(priceChanges, period)),
    volumeUsd: finiteNumber(nestedValue(volumes, period)),
    buys: finiteNumber(periodTransactions?.buys),
    sells: finiteNumber(periodTransactions?.sells),
  };
}

function httpUrl(value: unknown): URL | undefined {
  const url = nonEmptyString(value);
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password) return parsed;
  } catch {
    return undefined;
  }
  return undefined;
}

function pairKey(chainId: string, address: string) {
  const pairAddress = /^0x[\da-f]+$/i.test(address) ? address.toLowerCase() : address;
  return `${chainId.toLowerCase()}:${pairAddress}`;
}

export function dexScreenerPairUrl(chainId: string, pairAddress: string) {
  return `https://dexscreener.com/${encodeURIComponent(chainId)}/${encodeURIComponent(pairAddress)}`;
}

function mapWebsites(value: unknown): TokenLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((website) => {
    if (!isRecord(website)) return [];
    const url = httpUrl(website.url);
    return url ? [{ url: url.href, label: nonEmptyString(website.label) ?? url.hostname }] : [];
  });
}

function mapSocials(value: unknown): TokenSocial[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((social) => {
    if (!isRecord(social)) return [];
    const platform = nonEmptyString(social.type) ?? nonEmptyString(social.platform);
    const handle = nonEmptyString(social.handle)?.replace(/^@/, "");
    let url = httpUrl(social.url)?.href;
    const name = platform?.toLowerCase();
    if (!url && handle && /^[\w.]+$/.test(handle)) {
      if (name === "twitter" || name === "x") url = `https://x.com/${handle}`;
      if (name === "telegram") url = `https://t.me/${handle}`;
    }
    if (!url && !handle) return [];
    const label = name === "twitter" || name === "x" ? "X" : (platform ? platform[0].toUpperCase() + platform.slice(1) : "Social");
    return [{ label, handle, url }];
  });
}

function mapDexPair(value: unknown): Token | null {
  if (!isRecord(value)) return null;

  const baseToken = nestedRecord(value, "baseToken");
  const quoteToken = nestedRecord(value, "quoteToken");
  const chainId = nonEmptyString(value.chainId);
  const pairAddress = nonEmptyString(value.pairAddress);
  const baseAddress = nonEmptyString(baseToken?.address);
  const name = nonEmptyString(baseToken?.name);
  const symbol = nonEmptyString(baseToken?.symbol);
  const quoteAddress = nonEmptyString(quoteToken?.address);
  const quoteSymbol = nonEmptyString(quoteToken?.symbol);

  if (
    !chainId ||
    !pairAddress ||
    !baseAddress ||
    baseAddress.toLowerCase() !== TOKEN_ADDRESS.toLowerCase() ||
    !name ||
    !symbol ||
    !quoteAddress ||
    !quoteSymbol
  ) {
    return null;
  }

  const liquidity = nestedValue(value.liquidity, "usd");
  const volume = nestedValue(value.volume, "h24");
  const priceChange = nestedValue(value.priceChange, "h24");
  const liquidityBase = nestedValue(value.liquidity, "base");
  const liquidityQuote = nestedValue(value.liquidity, "quote");
  const pairTransactions = isRecord(value.txns) ? value.txns : {};
  const pairVolumes = isRecord(value.volume) ? value.volume : {};
  const pairPriceChanges = isRecord(value.priceChange) ? value.priceChange : {};
  const pairPeriods = {
    m5: mapPeriodMetrics("m5", pairTransactions, pairVolumes, pairPriceChanges),
    h1: mapPeriodMetrics("h1", pairTransactions, pairVolumes, pairPriceChanges),
    h6: mapPeriodMetrics("h6", pairTransactions, pairVolumes, pairPriceChanges),
    h24: mapPeriodMetrics("h24", pairTransactions, pairVolumes, pairPriceChanges),
  };
  const info = isRecord(value.info) ? value.info : null;
  const pairCreatedAt = finiteNumber(value.pairCreatedAt);
  const imageUrl = httpUrl(info?.imageUrl);
  const dexId = nonEmptyString(value.dexId);
  const apiPairUrl = httpUrl(value.url);

  return {
    id: pairKey(chainId, pairAddress),
    name,
    symbol,
    network: chainId,
    contractAddress: baseAddress,
    ...(imageUrl?.protocol === "https:" ? { logoUrl: imageUrl.href } : {}),
    ...(Array.isArray(info?.websites) ? { websites: mapWebsites(info.websites) } : {}),
    ...(Array.isArray(info?.socials) ? { socials: mapSocials(info.socials) } : {}),
    ...(dexId ? { dexId } : {}),
    pairAddress,
    pairUrl: apiPairUrl?.origin === "https://dexscreener.com" ? apiPairUrl.href : dexScreenerPairUrl(chainId, pairAddress),
    quoteSymbol,
    quoteContractAddress: quoteAddress,
    pairCreatedAt,
    metrics: {
      priceUsd: finiteNumber(value.priceUsd),
      priceNative: finiteNumber(value.priceNative),
      marketCapUsd: finiteNumber(value.marketCap),
      fdvUsd: finiteNumber(value.fdv),
      liquidityUsd: finiteNumber(liquidity),
      pooledBase: finiteNumber(liquidityBase),
      pooledQuote: finiteNumber(liquidityQuote),
      volume24hUsd: finiteNumber(volume),
      priceChange24h: finiteNumber(priceChange),
      periods: pairPeriods,
    },
    security: {
      contractVerification: "unknown",
      ownershipRenounced: null,
      liquidityLocked: null,
    },
  };
}

async function fetchDexScreener(path: string, signal?: AbortSignal): Promise<JsonRecord> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/${path}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(timeout.aborted ? "DexScreener did not respond in time." : "Unable to connect to DexScreener.", { cause: error });
  }

  if (response.status === 429) throw new Error("DexScreener rate limit reached. Try again shortly.");
  if (!response.ok) throw new Error(`DexScreener request failed (HTTP ${response.status}).`);

  const payload: unknown = await response.json().catch(() => null);
  if (!isRecord(payload)) throw new Error("DexScreener returned an invalid response.");
  return payload;
}

export const tokenService = {
  async getTokens(signal?: AbortSignal): Promise<Token[]> {
    const payload = await fetchDexScreener(`tokens/${TOKEN_ADDRESS}`, signal);
    if (!Array.isArray(payload.pairs) && payload.pairs !== null) {
      throw new Error("DexScreener returned an invalid trading-pair list.");
    }

    const uniquePairs = new Map<string, Token>();
    for (const pair of payload.pairs ?? []) {
      const token = mapDexPair(pair);
      if (token && !uniquePairs.has(token.id)) uniquePairs.set(token.id, token);
    }
    const tokens = [...uniquePairs.values()].sort((a, b) =>
      (b.metrics.liquidityUsd ?? -1) - (a.metrics.liquidityUsd ?? -1));
    if (tokens.length === 0) throw new Error("DexScreener returned no trading pairs for the Woohoo contract.");
    return tokens;
  },

  async getPair(chainId: string, pairAddress: string, signal?: AbortSignal): Promise<Token> {
    const payload = await fetchDexScreener(`pairs/${encodeURIComponent(chainId)}/${encodeURIComponent(pairAddress)}`, signal);
    const candidates = Array.isArray(payload.pairs) ? [payload.pair, ...payload.pairs] : [payload.pair];
    const selectedId = pairKey(chainId, pairAddress);

    for (const candidate of candidates) {
      const token = mapDexPair(candidate);
      if (token?.id === selectedId) return token;
    }
    throw new Error("DexScreener did not return the selected trading pair.");
  },

};
