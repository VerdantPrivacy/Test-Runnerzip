import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

async function fetchAPI(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }
  return res.json();
}

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: () => fetchAPI("/api/auth/session"),
  staleTime: 1000 * 60,
  retry: false,
});

export const portfolioQuery = queryOptions({
  queryKey: ["portfolio"],
  queryFn: () => fetchAPI("/api/portfolio"),
  retry: false,
});

export const analyticsQuery = queryOptions({
  queryKey: ["analytics"],
  queryFn: () => fetchAPI("/api/analytics"),
  retry: false,
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: () => fetchAPI("/api/settings"),
  retry: false,
});

export function strategiesQuery(filters?: { status?: string; search?: string }) {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== "all") params.set("status", filters.status);
  if (filters?.search) params.set("search", filters.search);
  const qs = params.toString();
  return queryOptions({
    queryKey: ["strategies", filters?.status ?? "all", filters?.search ?? ""],
    queryFn: () => fetchAPI(`/api/strategies${qs ? `?${qs}` : ""}`),
    retry: false,
  });
}

export function tradesQuery(filters?: { strategyId?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (filters?.strategyId) params.set("strategyId", String(filters.strategyId));
  if (filters?.limit) params.set("limit", String(filters.limit));
  const qs = params.toString();
  return queryOptions({
    queryKey: ["trades", filters?.strategyId, filters?.limit],
    queryFn: () => fetchAPI(`/api/trades${qs ? `?${qs}` : ""}`),
    retry: false,
  });
}

export function useAuthActions() {
  const queryClient = useQueryClient();

  const requestNonce = async (walletAddress: string) => {
    return fetchAPI("/api/auth/nonce", {
      method: "POST",
      body: JSON.stringify({ walletAddress }),
    });
  };

  const verifySignature = async (data: { walletAddress: string; signature: string; nonce: string }) => {
    const result = await fetchAPI("/api/auth/verify", {
      method: "POST",
      body: JSON.stringify(data),
    });
    queryClient.invalidateQueries({ queryKey: ["session"] });
    queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    queryClient.invalidateQueries({ queryKey: ["strategies"] });
    queryClient.invalidateQueries({ queryKey: ["settings"] });
    queryClient.invalidateQueries({ queryKey: ["analytics"] });
    queryClient.invalidateQueries({ queryKey: ["trades"] });
    return result;
  };

  const disconnect = async () => {
    await fetchAPI("/api/auth/disconnect", { method: "POST" });
    queryClient.invalidateQueries({ queryKey: ["session"] });
    queryClient.resetQueries();
  };

  return { requestNonce, verifySignature, disconnect };
}

export function useCreateStrategy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, any>) =>
      fetchAPI("/api/strategies", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategies"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateStrategy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Record<string, any>) =>
      fetchAPI(`/api/strategies/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategies"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });
}

export function useUpdateStrategyStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      fetchAPI(`/api/strategies/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategies"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });
}

export function useDeleteStrategy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      fetchAPI(`/api/strategies/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["strategies"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, any>) =>
      fetchAPI("/api/settings", { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
}

export function equityCurveQuery(period?: string) {
  const params = period ? `?period=${period}` : "";
  return queryOptions({
    queryKey: ["equityCurve", period ?? "ALL"],
    queryFn: () => fetchAPI(`/api/chart/equity${params}`),
    retry: false,
  });
}

export function pnlDistributionQuery() {
  return queryOptions({
    queryKey: ["pnlDistribution"],
    queryFn: () => fetchAPI("/api/chart/pnl-distribution"),
    retry: false,
  });
}

export const livePricesQuery = queryOptions({
  queryKey: ["livePrices"],
  queryFn: () => fetchAPI("/api/prices"),
  staleTime: 30_000,
  refetchInterval: 60_000,
  retry: 1,
});

export function useAnalyzePrompt() {
  return useMutation({
    mutationFn: (data: { prompt: string; type?: string; pair?: string; positionSize?: string; stopLoss?: string; takeProfit?: string }) =>
      fetchAPI("/api/strategies/analyze-prompt", { method: "POST", body: JSON.stringify(data) }),
  });
}

export function useExecuteStrategy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      fetchAPI(`/api/strategies/${id}/execute`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trades"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["equityCurve"] });
      queryClient.invalidateQueries({ queryKey: ["pnlDistribution"] });
    },
  });
}
