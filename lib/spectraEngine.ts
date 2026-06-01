/*
 * Spectra chat engine — SIMULATED.
 *
 * This is the front-end stand-in for the real conversational engine (intent
 * routing + LLM + KB), mirroring the prototype's client-side router. It returns
 * structured replies (text paragraphs + an optional tile spec) so the React
 * layer renders tiles as components — no dangerouslySetInnerHTML.
 *
 * All facts here are Spectra-accurate (KB-02). Compliance: no rental-income
 * offer, no projected returns — historical/market context only.
 *
 * Swap-out point: replace routeQuery() with a call to /api/chat once the
 * backend + LLM + DB are wired. The TileKind union is the contract the tiles
 * render against, so the API can return the same shape.
 */

export type TileKind =
  | 'availability'
  | 'price'
  | 'plan'
  | 'amenities'
  | 'commute'
  | 'market'
  | 'compare';

export interface Reply {
  /** Paragraphs of bot prose. `**bold**` spans are rendered as <strong>. */
  paras: string[];
  tile?: TileKind;
  /** Eyebrow label shown above the tile. */
  label?: string;
}

export function routeQuery(q: string): Reply {
  const ql = q.toLowerCase();

  if (/\b(hi|hello|hey|namaste)\b/.test(ql) && ql.length < 16) {
    return {
      paras: [
        "Hi — I'm the Spectra assistant. Ask me about **price**, **availability**, **floor plans**, **specifications**, **amenities**, or **location** — or I can open a site visit. What would help?",
      ],
    };
  }

  if (/avail|left|sold|inventory|remain|booking|stock/.test(ql)) {
    return {
      paras: [
        "Spectra is **~94% sold** — 1,158 homes total, and the **2,210 sq ft is sold out**. What's still open is limited inventory in the **1,980 sq ft (₹1.99 Cr)** and **2,220 sq ft (₹2.15 Cr)** — both ready to move in.",
        "Live unit-by-unit availability moves daily, so the on-site team holds the current list. Want me to check what's open in your preferred size?",
      ],
      tile: 'availability',
      label: 'Availability · ready-to-move',
    };
  }

  if (/price|cost|charge|gst|all.?in|emi|crore|cr\b|lakh|budget/.test(ql)) {
    return {
      paras: [
        "Here's the all-inclusive cost for the **1,980 sq ft 3BHK** — the available entry configuration. GST and statutory charges are itemised; stamp duty and registration are additional.",
      ],
      tile: 'price',
      label: 'Price · 1,980 sq ft',
    };
  }

  if (/carpet|area|floor.?plan|layout|bedroom|sq.?ft|sqft|size|balcony/.test(ql)) {
    return {
      paras: [
        "Every Spectra 3BHK has the **same 1,242 sq ft RERA carpet** — what changes across 1,980 / 2,210 / 2,220 sq ft is the **Outdoor Living balcony**, which grows from 138 to 314 sq ft. So you get the same generous living core, and the larger homes buy you a much bigger balcony.",
      ],
      tile: 'plan',
      label: 'Area statement · 3BHK',
    };
  }

  if (/amenit|clubhouse|club house|gym|pool|sport|kids|cr[eè]che|park/.test(ql)) {
    return {
      paras: [
        "Spectra is built around a **75,000 sq ft clubhouse** and **76% open space** across 4 towers on 7.85 acres. Here's the amenity cut most relevant to everyday life.",
      ],
      tile: 'amenities',
      label: 'Amenities · 75,000 sq ft clubhouse',
    };
  }

  if (/commute|drive|hitec|hi-?tech|orr|metro|airport|distance|far|near|location|connect/.test(ql)) {
    return {
      paras: [
        "Spectra sits in the heart of **Financial District, Gachibowli**, right off the ORR. Typical times from the gate:",
      ],
      tile: 'commute',
      label: 'Connectivity · from Spectra',
    };
  }

  if (/trend|apprecia|growth|market|roi|return|invest|resale|yield/.test(ql)) {
    return {
      paras: [
        "Financial District has been Hyderabad's fastest-moving micro-market — **+14.2% YoY** and **+33% over 2.5 years** (printed history, not a forecast). The structural drivers are employment density (200+ GCCs) and TDR-locked land scarcity.",
        "I won't project a future number — nobody honest can. What I can show you is the track record and the drivers; the call on how to weigh them is yours.",
      ],
      tile: 'market',
      label: 'Market context · Financial District',
    };
  }

  if (/compare|vs|versus|gachibowli|kokapet|nova|sumadhura|candeur|why.?fd|why.?financial|other project/.test(ql)) {
    return {
      paras: [
        "Short version: most of the FD shortlist is still under construction. Spectra's structural edge is that it's **ready to move in now**, with a 75,000 sq ft clubhouse and 76% open space. Here's the head-to-head on the axes 3BHK buyers weigh.",
      ],
      tile: 'compare',
      label: 'Financial District · in context',
    };
  }

  if (/spec|construction|quality|structure|finish|lift|power|backup|safety|fire/.test(ql)) {
    return {
      paras: [
        "Spectra is an **RCC shear-wall** build (seismic Zone-2), with **800×800 mm vitrified** flooring, UPVC windows + balcony doors in toughened glass, concealed copper wiring, **100% DG backup** (with AMF), and an **EV charging point per flat**. Lifts run **26 passenger + 4 service** across the project.",
        "It's also ready-to-move — so on a site visit you inspect the actual finish, not a sample. Want the full specifications sheet, or to book a walk-through?",
      ],
    };
  }

  if (/visit|book|see|tour|rm|relationship|call|contact/.test(ql)) {
    return {
      paras: [
        "A Spectra visit is a real walk-through — since it's ready-to-move, you see the actual unit, the standing 75,000 sq ft clubhouse, and the open space. You'll meet a Relationship Manager on arrival, not a sales desk.",
        "Want me to set up a slot? I'll just need a name and number to have the team confirm.",
      ],
    };
  }

  return {
    paras: [
      "I can pull up **pricing**, what's **still available** (~94% sold), the **floor-plan / area statement**, the **75,000 sq ft clubhouse** amenities, **connectivity**, **specifications**, or **Financial District market context** — and I can open a site visit when you're ready.",
      'What would help most right now?',
    ],
  };
}
