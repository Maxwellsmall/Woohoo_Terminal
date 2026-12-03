# Woohoo Terminal

A responsive, read-only market dashboard for the Woohoo token contract
`0x9244708F469199C2e1bC613d31e615E33Bf87777`.

## Run locally

```sh
npm install
npm run dev
```

Validate changes with:

```sh
npm run build
npm run lint
```

## Market data

- DexScreener's public token endpoint lists the Woohoo pairs available in
  Settings. The dashboard selects the highest-liquidity pair on first load
  and polls the active pair endpoint every 12 seconds.
- The **DexScreener Live** timestamp records the last successful pair response.
  A failed refresh keeps the prior snapshot visible and marks it stale. Missing
  values are labeled unavailable. Market cap and FDV are displayed separately.
- Pair details use the price, period changes, volumes, liquidity, valuation,
  buy/sell counts, pool creation timestamp, and token metadata returned by
  DexScreener.
- DexScreener's interactive embed supplies the candlestick chart and pool
  trades. It follows the terminal's dark, light, or system theme. A retry
  control and a direct pair link are available beside the embed.
- The public REST API and embed require no application credentials. Chart
  controls and the depth of trade history follow the provider's embed.

## Data limitations

Contract verification, ownership status, and liquidity-lock status are unknown.
Wallet connections, portfolio balances, and order placement are outside the
dashboard.
