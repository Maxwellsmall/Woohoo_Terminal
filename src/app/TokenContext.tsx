/* eslint-disable react-refresh/only-export-components */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Token } from "../types";
import { tokenService } from "../services/token.service";

const PAIR_POLL_INTERVAL_MS = 12_000;

interface TokenContextType {
  selectedToken: Token | null;
  tokens: Token[];
  setSelectedToken: (token: Token) => void;
  isLoading: boolean;
  isRefreshing: boolean;
  snapshotFetchedAt: number | null;
  error: string | null;
  refreshTokens: () => Promise<void>;
}

interface PairSnapshot {
  id: string;
  token: Token | null;
  fetchedAt: number | null;
  refreshing: boolean;
  error: string | null;
}

const TokenContext = createContext<TokenContextType | undefined>(undefined);

function message(error: unknown) {
  return error instanceof Error ? error.message : "DexScreener market data is unavailable.";
}

export function TokenProvider({ children }: { children: ReactNode }) {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [discovering, setDiscovering] = useState(true);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<PairSnapshot | null>(null);
  const discoveryRequest = useRef<AbortController | null>(null);
  const pairRequest = useRef<AbortController | null>(null);

  const pair = tokens.find((token) => token.id === selectedId) ?? null;
  const pairId = pair?.id;
  const chainId = pair?.network;
  const pairAddress = pair?.pairAddress;
  const activeSnapshot = snapshot?.id === pairId ? snapshot : null;

  const discover = useCallback(async () => {
    if (discoveryRequest.current) return;
    const controller = new AbortController();
    discoveryRequest.current = controller;
    setDiscovering(true);

    try {
      const discovered = await tokenService.getTokens(controller.signal);
      if (controller.signal.aborted) return;
      setTokens(discovered);
      setSelectedId((current) => discovered.some(({ id }) => id === current) ? current : discovered[0].id);
      setDiscoveryError(null);
    } catch (error) {
      if (!controller.signal.aborted) setDiscoveryError(message(error));
    } finally {
      if (discoveryRequest.current === controller) {
        discoveryRequest.current = null;
        setDiscovering(false);
      }
    }
  }, []);

  const refreshPair = useCallback(async () => {
    if (!pairId || !chainId || !pairAddress || pairRequest.current) return;
    const controller = new AbortController();
    pairRequest.current = controller;
    setSnapshot((current) => current?.id === pairId ? { ...current, refreshing: true } : {
      id: pairId, token: null, fetchedAt: null, error: null, refreshing: true,
    });

    try {
      const token = await tokenService.getPair(chainId, pairAddress, controller.signal);
      if (controller.signal.aborted) return;
      setSnapshot({ id: pairId, token, fetchedAt: Date.now(), refreshing: false, error: null });
    } catch (error) {
      if (controller.signal.aborted) return;
      setSnapshot((current) => current?.id === pairId ? { ...current, refreshing: false, error: message(error) } : current);
    } finally {
      if (pairRequest.current === controller) pairRequest.current = null;
    }
  }, [chainId, pairAddress, pairId]);

  useEffect(() => {
    const initial = window.setTimeout(() => void discover(), 0);
    return () => {
      window.clearTimeout(initial);
      discoveryRequest.current?.abort();
      discoveryRequest.current = null;
    };
  }, [discover]);

  useEffect(() => {
    if (!pairId) return;
    const initial = window.setTimeout(() => void refreshPair(), 0);
    const interval = window.setInterval(() => void refreshPair(), PAIR_POLL_INTERVAL_MS);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      pairRequest.current?.abort();
      pairRequest.current = null;
    };
  }, [pairId, refreshPair]);

  const selectedToken = pair && activeSnapshot?.token ? {
    ...activeSnapshot.token,
    logoUrl: activeSnapshot.token.logoUrl ?? pair.logoUrl,
    websites: activeSnapshot.token.websites ?? pair.websites,
    socials: activeSnapshot.token.socials ?? pair.socials,
  } : pair;

  return (
    <TokenContext.Provider
      value={{
        selectedToken,
        tokens,
        setSelectedToken: (token) => setSelectedId(token.id),
        isLoading: discovering && !pair,
        isRefreshing: pair ? activeSnapshot?.refreshing ?? true : discovering,
        snapshotFetchedAt: activeSnapshot?.fetchedAt ?? null,
        error: pair ? activeSnapshot?.error ?? null : discoveryError,
        refreshTokens: pair ? refreshPair : discover,
      }}
    >
      {children}
    </TokenContext.Provider>
  );
}

export function useSelectedToken() {
  const context = useContext(TokenContext);
  if (!context) throw new Error("useSelectedToken must be used inside TokenProvider");
  return context;
}
