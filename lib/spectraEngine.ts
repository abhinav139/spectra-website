/**
 * Shared chat-tile contract.
 *
 * `TileKind` is the single source of truth for which artifact tiles exist. The
 * LLM picks one via the <artifact> tag (see lib/llm/systemPrompt.ts), the API
 * route validates it (app/api/chat/route.ts), and tiles.tsx renders it. Keeping
 * the union here means all three stay in sync.
 */
export type TileKind =
  | 'availability'
  | 'price'
  | 'plan'
  | 'amenities'
  | 'commute'
  | 'market'
  | 'compare';
