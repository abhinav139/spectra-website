import type { TileKind } from '@/lib/spectraEngine';

/*
 * Spectra artifact tiles — React ports of the prototype's tiles, using the
 * recoloured CSS classes in globals.css and Spectra-accurate KB-02 data.
 * Derived numbers (GST, charges, all-in) are computed from official rates and
 * flagged "indicative · confirm on price sheet" — no projected returns.
 */

export function renderTile(kind: TileKind) {
  switch (kind) {
    case 'availability': return <AvailabilityTile />;
    case 'price': return <PriceTile />;
    case 'plan': return <PlanTile />;
    case 'amenities': return <AmenitiesTile />;
    case 'commute': return <CommuteTile />;
    case 'market': return <MarketTile />;
    case 'compare': return <CompareTile />;
    default: return null;
  }
}

/* ── Availability (scarcity) ───────────────────────────────── */
function AvailabilityTile() {
  const rows = [
    { size: '1,980 sq ft', price: '₹1.99 Cr', status: 'Available', open: true },
    { size: '2,210 sq ft', price: '—', status: 'Sold out', open: false },
    { size: '2,220 sq ft', price: '₹2.15 Cr', status: 'Available', open: true },
  ];
  return (
    <div className="tile amenity">
      <div className="amenity-title display">~94% sold</div>
      <div className="amenity-sub">1,158 homes · ready to move in · limited inventory</div>
      <div className="yield-bar" style={{ height: 8, background: 'var(--paper-2)', borderRadius: 100, overflow: 'hidden', position: 'relative', margin: '4px 0 18px' }}>
        <div style={{ position: 'absolute', inset: 0, width: '94%', background: 'linear-gradient(to right, var(--sienna), var(--sienna-dark))', borderRadius: 100 }} />
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
        <tbody>
          {rows.map((r) => (
            <tr key={r.size}>
              <td style={{ padding: '12px 0', borderBottom: '1px solid var(--paper-2)', color: 'var(--ink)', fontWeight: 500 }}>{r.size}</td>
              <td className="mono" style={{ padding: '12px 0', borderBottom: '1px solid var(--paper-2)', textAlign: 'right', color: 'var(--ink-2)' }}>{r.price}</td>
              <td style={{ padding: '12px 0 12px 16px', borderBottom: '1px solid var(--paper-2)', textAlign: 'right', fontSize: 11.5, fontWeight: 500, color: r.open ? 'var(--sage)' : 'var(--mute)' }}>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tile-callout">
        Live unit-by-unit availability moves daily — the on-site team holds the current list. <b>Want me to check what&apos;s open in your size?</b>
      </div>
    </div>
  );
}

/* ── Price (1,980 sq ft) ───────────────────────────────────── */
function PriceTile() {
  return (
    <div className="tile price">
      <div className="price-head">
        <div className="price-eyebrow">All-inclusive · ready to move</div>
        <div className="price-title display">1,980 sq ft · 3BHK</div>
        <div className="price-sub">ASBL Spectra · Financial District, Gachibowli</div>
      </div>
      <div className="price-rows">
        <div className="price-row">
          <div><div className="price-row-label">Price (all-inclusive)</div></div>
          <div><div className="price-row-amt">₹1,99,00,000</div><div className="price-row-amt-sm">₹1.99 Cr</div></div>
        </div>
        <div className="price-row">
          <div><div className="price-row-label">GST <span style={{ color: 'var(--mute)', fontSize: 11 }}>(5%)</span></div></div>
          <div><div className="price-row-amt">₹9,95,000</div><div className="price-row-amt-sm">₹9.95 L</div></div>
        </div>
        <div className="price-row highlight">
          <div><div className="price-row-label" style={{ fontWeight: 500, color: 'var(--ink)' }}>Total sale consideration</div></div>
          <div><div className="price-row-amt" style={{ fontWeight: 600 }}>₹2,08,95,000</div><div className="price-row-amt-sm" style={{ color: 'var(--gold-dark)', fontWeight: 500 }}>₹2.09 Cr</div></div>
        </div>
        <div className="price-row">
          <div><div className="price-row-label">Other charges</div><div className="price-row-note">Maintenance 2 yrs (₹100/sqft+GST) · Corpus ₹80/sqft · Move-in ₹25,000</div></div>
          <div><div className="price-row-amt">≈ ₹4,17,040</div></div>
        </div>
      </div>
      <div className="price-total">
        <div>
          <div className="price-total-label">All-in</div>
          <div className="price-total-amt display">≈ ₹2.13 <em>Cr</em></div>
        </div>
        <div className="price-total-exact">≈ ₹2,13,12,040</div>
      </div>
      <div className="price-foot">
        Indicative — exact figures on the price sheet. Excludes stamp duty &amp; registration. Ready to move in, handover from <b>Dec 2025</b>. <b>TS RERA P02400003071</b>.
      </div>
    </div>
  );
}

/* ── Area statement / floor plan ───────────────────────────── */
function PlanTile() {
  const rows = [
    { size: '1,980', facing: 'East / West', carpet: '1,242', balcony: '138' },
    { size: '2,210', facing: 'East', carpet: '1,242', balcony: '305' },
    { size: '2,220', facing: 'East / West', carpet: '1,242', balcony: '314' },
  ];
  return (
    <div className="tile whyfd">
      <div className="whyfd-title display">3BHK · area statement</div>
      <table className="whyfd-table">
        <thead>
          <tr>
            <th>Saleable</th><th>Facing</th><th>RERA carpet</th><th>Outdoor balcony</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.size}>
              <td>{r.size} sq ft</td>
              <td>{r.facing}</td>
              <td className="mono">{r.carpet} sq ft</td>
              <td className="mono win">{r.balcony} sq ft</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tile-callout">
        <b>Same 1,242 sq ft carpet across the range</b> — the larger homes buy you a much bigger Outdoor Living balcony (with planter box, charging point &amp; water inlet), not more internal area.
      </div>
    </div>
  );
}

/* ── Amenities ─────────────────────────────────────────────── */
const ICONS: Record<string, string> = {
  pool: '<path d="M2 18c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 14c3 0 3-2 6-2s3 2 6 2 3-2 6-2M12 7a3 3 0 100-6 3 3 0 000 6z"/>',
  gym: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
  racquet: '<path d="M12 3a6 6 0 016 6c0 3-2 5-4 6l-2 6M12 3a6 6 0 00-6 6c0 3 2 5 4 6"/>',
  ball: '<path d="M12 3a9 9 0 110 18 9 9 0 010-18zM3 12h18M12 3c3 4 3 14 0 18M12 3c-3 4-3 14 0 18"/>',
  play: '<path d="M5 21V8l7-4 7 4v13M9 21v-6h6v6"/>',
  pet: '<path d="M4.5 10.5a2 2 0 104 0 2 2 0 00-4 0zM15.5 10.5a2 2 0 104 0 2 2 0 00-4 0zM8 16c0-2 2-3 4-3s4 1 4 3-2 4-4 4-4-2-4-4z"/>',
  theatre: '<path d="M3 5h18v12H3zM3 17l-1 3M21 17l1 3M8 9h.01M16 9h.01M8 13s1.5 1.5 4 1.5 4-1.5 4-1.5"/>',
  shop: '<path d="M4 7h16l-1.5 10a2 2 0 01-2 1.7H7.5a2 2 0 01-2-1.7L4 7zM8 7V5a4 4 0 018 0v2"/>',
  run: '<path d="M13 4a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM7 21l3-6 3 2 1 4M10 15l-1-4 4-2 3 3 3 1"/>',
};
function AmenitiesTile() {
  const items = [
    { i: 'pool', l: 'Swimming pool', n: 'Clubhouse' },
    { i: 'gym', l: 'Indoor + outdoor gym', n: 'Plus fitness studio' },
    { i: 'racquet', l: 'Badminton', n: 'Indoor court' },
    { i: 'ball', l: 'Basketball', n: 'Outdoor court' },
    { i: 'play', l: 'Crèche + kids play', n: 'Age-zoned' },
    { i: 'pet', l: 'Pet park', n: 'Fenced loop' },
    { i: 'theatre', l: 'Open-air theatre', n: 'Amphitheatre' },
    { i: 'run', l: 'Jogging + cycling', n: 'Looped tracks' },
    { i: 'shop', l: 'Supermarket', n: 'On-campus' },
  ];
  return (
    <div className="tile amenity">
      <div className="amenity-title display">Lifestyle amenities</div>
      <div className="amenity-sub">75,000 sq ft clubhouse · 76% open space · 4 towers on 7.85 acres</div>
      <div className="amenity-grid">
        {items.map((x) => (
          <div className="amenity-item" key={x.l}>
            <svg className="amenity-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICONS[x.i] }} />
            <div className="amenity-label">{x.l}</div>
            <div className="amenity-note">{x.n}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Connectivity ──────────────────────────────────────────── */
function CommuteTile() {
  const routes = [
    ['ORR · ISB Road · Wipro Circle', '5 min'],
    ['HITEC City', '10 min'],
    ['Raidurg Metro Station', '15 min'],
    ['RGI Airport', '30 min'],
  ];
  return (
    <div className="tile amenity">
      <div className="amenity-title display">From the Spectra gate</div>
      <div className="amenity-sub">Financial District, Gachibowli · just off the ORR</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, marginTop: 6 }}>
        <tbody>
          {routes.map((r) => (
            <tr key={r[0]}>
              <td style={{ padding: '12px 0', borderBottom: '1px solid var(--paper-2)', color: 'var(--ink)' }}>{r[0]}</td>
              <td className="mono" style={{ padding: '12px 0', borderBottom: '1px solid var(--paper-2)', textAlign: 'right', fontWeight: 500, color: 'var(--sienna)' }}>{r[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tile-callout">
        <b>20+ IT parks</b> and <b>8+ international schools</b> nearby — Apple, Amazon &amp; Capgemini are at the doorstep.
      </div>
    </div>
  );
}

/* ── Market context ────────────────────────────────────────── */
function MarketTile() {
  return (
    <div className="tile amenity">
      <div className="amenity-title display">Financial District · track record</div>
      <div className="amenity-sub">Printed history — not a forecast</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 8 }}>
        <div style={{ padding: 16, background: 'var(--paper)', borderRadius: 10 }}>
          <div className="amenity-note" style={{ marginBottom: 6 }}>Appreciation · YoY</div>
          <div className="display" style={{ fontSize: 30, lineHeight: 1, color: 'var(--sienna)' }}>+14.2%</div>
        </div>
        <div style={{ padding: 16, background: 'var(--paper)', borderRadius: 10 }}>
          <div className="amenity-note" style={{ marginBottom: 6 }}>Over 2.5 years</div>
          <div className="display" style={{ fontSize: 30, lineHeight: 1, color: 'var(--sienna)' }}>+33%</div>
        </div>
      </div>
      <div className="tile-callout">
        Driven by employment density (<b>200+ GCCs</b>) and TDR-locked land scarcity. Past performance isn&apos;t a guarantee — I won&apos;t project a number. The call is yours.
      </div>
    </div>
  );
}

/* ── Compare (FD in context) ───────────────────────────────── */
function CompareTile() {
  const rows: [string, string, string, string][] = [
    ['Status', 'Mostly under-construction', 'Spectra ready to move', 'Under-construction'],
    ['Avg 3BHK ₹/sqft', '₹12,400', '₹11,200', '₹10,800'],
    ['TDR floor ₹/sqft', '—', '₹551', '₹181'],
    ['Employment density', 'Mature, saturated', '200+ GCCs, deepening', 'Emerging'],
  ];
  return (
    <div className="tile whyfd">
      <div className="whyfd-title display">Financial District in context</div>
      <table className="whyfd-table">
        <thead>
          <tr><th></th><th>Gachibowli</th><th className="win">Financial District</th><th>Kokapet</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <td>{r[0]}</td><td>{r[1]}</td><td className="win">{r[2]}</td><td>{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tile-callout">
        Spectra is the <b>ready-to-move</b> option in FD — a finished asset in the highest-employment-density micro-market, at today&apos;s pricing.
      </div>
    </div>
  );
}
