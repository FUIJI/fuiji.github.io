// The stock-streaming anatomy (design §5.6). Text edits happen here and never touch the logic.
// Top of the stack = where data enters. Each layer: name, tech, what it does, the number, a face drawing
// (SVG children drawn in a 100×100 box with currentColor strokes).
export interface AnatomyLayer {
  name: string;
  tech: string;
  what: string;
  stat: string;
  statText: string;
  svg: string;
}

export const LAYERS: AnatomyLayer[] = [
  { name: 'Sources', tech: 'Alpaca WS · IEX · simulator', what: 'Live US equity trades over WebSocket, or a random-walk simulator so the pipeline runs 24/7.', stat: 'ms', statText: 'event timestamps on every trade',
    svg: `<circle cx="22" cy="50" r="5"/><path d="M34 34a22 22 0 0 1 0 32M42 26a33 33 0 0 1 0 48M50 18a44 44 0 0 1 0 64" fill="none"/>` },
  { name: 'Ingestion', tech: 'Python · asyncio · Pydantic', what: 'Normalises every feed into one Trade schema and reconnects with backoff when a socket drops.', stat: '1 schema', statText: 'shared by Kafka, the API and the browser',
    svg: `<path d="M12 22L50 50M12 50H50M12 78L50 50M50 50H88" fill="none"/><path d="M80 44l8 6-8 6" fill="none"/>` },
  { name: 'Redpanda', tech: 'Kafka API', what: "trades.raw keyed by symbol, so each stock's trades stay in order within its partition.", stat: '3', statText: 'partitions · acks=all',
    svg: `<rect x="12" y="20" width="76" height="12"/><rect x="12" y="44" width="76" height="12"/><rect x="12" y="68" width="76" height="12"/><path d="M24 20v12M36 20v12M48 20v12M24 44v12M40 44v12M24 68v12M32 68v12M44 68v12M56 68v12"/>` },
  { name: 'Spark', tech: 'Structured Streaming', what: '1-minute event-time windows. A late trade still lands in the right candle; one beyond the watermark is dropped.', stat: '30 s', statText: 'watermark · upsert every 10 s',
    svg: `<path d="M18 16v68M34 16v68M50 16v68M66 16v68M82 16v68" fill="none"/><rect x="50" y="16" width="16" height="68" fill="currentColor" fill-opacity=".14" stroke="none"/><path d="M10 62H90" stroke-dasharray="3 3" fill="none"/>` },
  { name: 'Storage', tech: 'TimescaleDB · S3 Parquet', what: 'Hypertable with continuous aggregates for the chart; closed candles go to the silver layer of the lake.', stat: '7 days', statText: 'per chunk · 5m and 1h roll-ups',
    svg: `<rect x="12" y="24" width="16" height="22"/><rect x="32" y="24" width="16" height="22"/><rect x="52" y="24" width="16" height="22"/><rect x="72" y="24" width="16" height="22"/><path d="M18 60h30l6 6v18H18zM52 60h30l6 6v18H52z" fill="none"/>` },
  { name: 'API', tech: 'FastAPI · REST + WebSocket', what: 'Read-only and public: candles, quotes, news. Rate-limited per IP; live trades fan out per symbol.', stat: '120/min', statText: 'per IP · WebSocket caps',
    svg: `<path d="M50 14l30 17v38L50 86 20 69V31z" fill="none"/><path d="M50 40v20M40 50h20" fill="none"/>` },
  { name: 'Dashboard', tech: 'Next.js · lightweight-charts', what: 'Live candles, market status, and an LLM outlook per stock that is scored against a naive baseline.', stat: '~135 MB', statText: 'the whole lite stack in production',
    svg: `<path d="M20 30v40M34 22v34M48 36v40M62 18v30M76 28v36" fill="none"/><rect x="17" y="40" width="6" height="18"/><rect x="31" y="28" width="6" height="16" fill="currentColor"/><rect x="45" y="46" width="6" height="20"/><rect x="59" y="24" width="6" height="14" fill="currentColor"/><rect x="73" y="36" width="6" height="18"/>` },
];

/** The HUD card before any layer is active. */
export const INTRO = {
  label: 'stock-streaming',
  count: '7 layers',
  title: 'Trades in, candles and an AI outlook out.',
  text: 'Kafka and Spark in development; in production the same rules run inside the API on a free 1 GB VM.',
};
