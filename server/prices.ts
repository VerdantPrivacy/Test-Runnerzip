const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

const COIN_ID_MAP: Record<string, string> = {
  "SOL": "solana",
  "RAY": "raydium",
  "JUP": "jupiter-exchange-solana",
  "BONK": "bonk",
  "WIF": "dogwifcoin",
  "JTO": "jito-governance-token",
  "ORCA": "orca",
  "MNGO": "mango-markets",
  "PYTH": "pyth-network",
  "RENDER": "render-token",
  "HNT": "helium",
  "MSOL": "msol",
  "JITOSOL": "jito-staked-sol",
};

interface PriceData {
  usd: number;
  usd_24h_change?: number;
  usd_24h_vol?: number;
  usd_market_cap?: number;
  last_updated_at?: number;
}

interface CachedPrice {
  data: PriceData;
  fetchedAt: number;
}

const priceCache = new Map<string, CachedPrice>();
const CACHE_TTL_MS = 120_000;
const RATE_LIMIT_MS = 6_000;
let lastFetchTime = 0;

function getTokenFromPair(pair: string): string {
  const token = pair.split("/")[0]?.trim().toUpperCase();
  return token || "SOL";
}

function getCoinId(token: string): string | null {
  return COIN_ID_MAP[token.toUpperCase()] || null;
}

async function rateLimitedFetch(url: string, retries = 3): Promise<Response> {
  const now = Date.now();
  const timeSinceLast = now - lastFetchTime;
  if (timeSinceLast < RATE_LIMIT_MS) {
    await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_MS - timeSinceLast));
  }
  lastFetchTime = Date.now();

  const apiKey = process.env.COINGECKO_API_KEY;
  const separator = url.includes("?") ? "&" : "?";
  const finalUrl = apiKey ? `${url}${separator}x_cg_demo_api_key=${apiKey}` : url;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(finalUrl, {
        headers: { "Accept": "application/json" },
      });

      if (response.status === 429) {
        const backoff = Math.min(10000, (attempt + 1) * 5000);
        console.warn(`[Prices] Rate limited, retrying in ${backoff}ms (attempt ${attempt + 1}/${retries})`);
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, backoff));
          lastFetchTime = Date.now();
          continue;
        }
        throw new Error("CoinGecko rate limit exceeded after retries");
      }

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      return response;
    } catch (error: any) {
      if (attempt >= retries) throw error;
      const backoff = (attempt + 1) * 3000;
      await new Promise(resolve => setTimeout(resolve, backoff));
    }
  }

  throw new Error("CoinGecko fetch failed after all retries");
}

export async function getTokenPrice(token: string): Promise<PriceData | null> {
  const coinId = getCoinId(token);
  if (!coinId) {
    console.warn(`[Prices] Unknown token: ${token}`);
    return null;
  }

  const cached = priceCache.get(coinId);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `${COINGECKO_BASE}/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true&include_last_updated_at=true`;
    const response = await rateLimitedFetch(url);
    const data = await response.json();

    if (data[coinId]) {
      const priceData: PriceData = {
        usd: data[coinId].usd,
        usd_24h_change: data[coinId].usd_24h_change,
        usd_24h_vol: data[coinId].usd_24h_vol,
        usd_market_cap: data[coinId].usd_market_cap,
        last_updated_at: data[coinId].last_updated_at,
      };
      priceCache.set(coinId, { data: priceData, fetchedAt: Date.now() });
      console.log(`[Prices] Fetched ${token}: $${priceData.usd}`);
      return priceData;
    }

    return null;
  } catch (error) {
    console.error(`[Prices] Failed to fetch ${token}:`, error);
    if (cached) return cached.data;
    return null;
  }
}

export async function getPairPrice(pair: string): Promise<number | null> {
  const token = getTokenFromPair(pair);
  const priceData = await getTokenPrice(token);
  return priceData?.usd ?? null;
}

export async function getMultipleTokenPrices(tokens: string[]): Promise<Record<string, PriceData>> {
  const result: Record<string, PriceData> = {};
  const toFetch: string[] = [];

  for (const token of tokens) {
    const coinId = getCoinId(token);
    if (!coinId) continue;

    const cached = priceCache.get(coinId);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      result[token] = cached.data;
    } else {
      toFetch.push(token);
    }
  }

  if (toFetch.length > 0) {
    const coinIds = toFetch.map(t => getCoinId(t)).filter(Boolean).join(",");

    try {
      const url = `${COINGECKO_BASE}/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true&include_last_updated_at=true`;
      const response = await rateLimitedFetch(url);
      const data = await response.json();

      for (const token of toFetch) {
        const coinId = getCoinId(token);
        if (coinId && data[coinId]) {
          const priceData: PriceData = {
            usd: data[coinId].usd,
            usd_24h_change: data[coinId].usd_24h_change,
            usd_24h_vol: data[coinId].usd_24h_vol,
            usd_market_cap: data[coinId].usd_market_cap,
            last_updated_at: data[coinId].last_updated_at,
          };
          priceCache.set(coinId, { data: priceData, fetchedAt: Date.now() });
          result[token] = priceData;
          console.log(`[Prices] Fetched ${token}: $${priceData.usd}`);
        }
      }
    } catch (error) {
      console.error("[Prices] Batch fetch failed:", error);
      for (const token of toFetch) {
        const coinId = getCoinId(token);
        if (coinId) {
          const cached = priceCache.get(coinId);
          if (cached) result[token] = cached.data;
        }
      }
    }
  }

  return result;
}

const PRIMARY_TOKENS = ["SOL", "RAY", "JUP", "BONK", "WIF", "JTO", "ORCA", "PYTH", "HNT", "RENDER"];

export async function getAllSupportedPrices(): Promise<Record<string, PriceData>> {
  return getMultipleTokenPrices(PRIMARY_TOKENS);
}

export function getSupportedTokens(): string[] {
  return Object.keys(COIN_ID_MAP);
}

export function formatPriceForDisplay(price: number, token: string): string {
  if (price < 0.0001) return `$${price.toFixed(8)}`;
  if (price < 1) return `$${price.toFixed(4)}`;
  if (price < 100) return `$${price.toFixed(2)}`;
  return `$${price.toFixed(2)}`;
}
