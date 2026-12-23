// The motto, 工欲善其事，必先利其器: Confucius, in the Analects. Ten characters that write themselves in once, in
// real stroke order and in ember, then stay: the same brush as the chengyu (idioms.ts), without the loop or the
// switch to Traditional, since every one of the ten is written the same in both scripts.
//
// As everywhere, the final frame is the default: reduced motion shows the motto written out.

import { medianLength, place, strokesOf } from "./idioms.ts";
import { ADVANCE, esc, FONT, FRAME_CSS, frame, type Palette, REDUCED_MOTION } from "./theme.ts";

export interface Motto {
  /** Characters, with a full-width comma where the line breaks in two. */
  hanzi: string;
  pinyin: string;
  /** Word for word. */
  literal: string;
  /** At a keyboard. */
  meaning: string;
  source: string;
}

export const MOTTO: Motto = {
  hanzi: "工欲善其事，必先利其器",
  pinyin: "gōng yù shàn qí shì, bì xiān lì qí qì",
  literal: "A craftsman who would do good work must first sharpen the tools",
  meaning: "So I sharpen the tools: the libraries and CLIs other developers work with.",
  source: "Confucius, Analects, book 15",
};

const W = 840;
const H = 246;
const GUTTER = 6;
const PAD = 26;
const CELL = 64;
const GAP = 10;
const COMMA = 30;
const TOP = 54;
/** The glyph's 1024 box, a little inside its cell. */
const INSET = 0.06;
/** Pacing, a touch quicker than the chengyu's: ten characters, not four. */
const BASE = 0.05;
const PER = 0.2;
const LIFT = 0.03;
const NEXT_CHAR = 0.15;
const START = 0.6;
/** pathLength of every median, so one keyframe distance fits them all. */
const LEN = 1000;

export function renderMotto(motto: Motto, p: Palette): string {
  // Lay out the line: a cell per character, a narrow slot for the comma.
  let x = PAD;
  let t = START;
  const clips: string[] = [];
  const keys: string[] = [];
  const grid: string[] = [];
  const cells: string[] = [];
  [...motto.hanzi].forEach((ch, ci) => {
    if (ch === "，") {
      // The comma is a pause, not a stroke: it lands in its turn, between the halves.
      const cx = x + COMMA / 2 - 4;
      const cy = TOP + CELL - 16;
      keys.push(`@keyframes comma { from { opacity: 0; } }`);
      cells.push(`<g style="animation: comma .2s ease-out ${t.toFixed(3)}s both"><circle cx="${cx}" cy="${cy}" r="3.5" fill="${p.accent}"/><path d="M${cx + 2.5} ${cy + 1}q1 7-5 11" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-linecap="round"/></g>`);
      t += 0.2 + NEXT_CHAR;
      x += COMMA + GAP;
      return;
    }
    grid.push(`<rect x="${x}" y="${TOP}" width="${CELL}" height="${CELL}"/><path d="M${x} ${TOP + CELL / 2}h${CELL}M${x + CELL / 2} ${TOP}v${CELL}" stroke-dasharray="3 3"/>`);
    const glyph = strokesOf(ch, "simplified");
    const brush = glyph.medians.map((m, si) => {
      const id = `m${ci}s${si}`;
      clips.push(`<clipPath id="${id}"><path d="${glyph.strokes[si]}"/></clipPath>`);
      const dur = BASE + (PER * medianLength(m)) / 1024;
      keys.push(`@keyframes ${id} { from { stroke-dashoffset: ${LEN}; opacity: 1; } to { stroke-dashoffset: 0; opacity: 1; } }`);
      const style = `animation: ${id} ${dur.toFixed(3)}s cubic-bezier(.3, 0, .6, 1) ${t.toFixed(3)}s both`;
      t += dur + LIFT;
      return `<path class="st" d="${m}" clip-path="url(#${id})" pathLength="${LEN}" style="${style}"/>`;
    });
    t += NEXT_CHAR;
    const inner = CELL * (1 - 2 * INSET);
    cells.push(`<g transform="${place(x + CELL * INSET, TOP + CELL * INSET, inner)}"><path d="${glyph.strokes.join("")}" fill="${p.faint}"/>${brush.join("")}</g>`);
    x += CELL + GAP;
  });
  if (x - GAP > W - PAD) throw new Error(`motto too wide for the panel: ${motto.hanzi}`);
  const maxChars = Math.floor((W - 2 * PAD) / (14 * ADVANCE));
  if (motto.meaning.length > maxChars) throw new Error(`motto meaning too long for the panel: ${motto.meaning}`);

  const label = "[ WORDS OF POWER ]";
  const labelEnd = PAD + label.length * 13 * ADVANCE + 2 * label.length + 12;
  const gloss = TOP + CELL + 36;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 2 * GUTTER}" height="${H + 2 * GUTTER}" viewBox="0 0 ${W + 2 * GUTTER} ${H + 2 * GUTTER}" role="img" aria-labelledby="title">
<title id="title">${esc(`Words of power: ${motto.hanzi}, ${motto.pinyin}. “${motto.literal}.” ${motto.source}. ${motto.meaning} The characters write themselves in once, stroke by stroke.`)}</title>
<style>
  text { font-family: ${FONT}; white-space: pre; }
  @keyframes appear { from { opacity: 0; } }
  .gloss { animation: appear .5s ease-out ${START}s both; }
  .st { fill: none; stroke: ${p.accent}; stroke-width: 150; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: ${LEN} ${LEN}; }
  ${keys.join("\n  ")}
  ${FRAME_CSS}
  ${REDUCED_MOTION}
</style>
<defs>
  <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  ${clips.join("\n  ")}
</defs>
<g transform="translate(${GUTTER} ${GUTTER})">
  <rect width="${W}" height="${H}" fill="${p.bg}"/>
  <text x="${PAD}" y="34" font-size="13" font-weight="700" letter-spacing="2" fill="${p.accent}">${esc(label)}</text>
  <line x1="${labelEnd.toFixed(1)}" y1="29.5" x2="${W - PAD}" y2="29.5" stroke="${p.faint}" stroke-width="1.5" stroke-dasharray="4 4"/>
  <g fill="none" stroke="${p.faint}" stroke-width="1">${grid.join("")}</g>
  <g filter="url(#glow)">${cells.join("")}</g>
  <g class="gloss">
    <text x="${PAD}" y="${gloss}" font-size="18" font-weight="700" fill="${p.accent}">${esc(motto.pinyin)}</text>
    <text x="${PAD}" y="${gloss + 26}" font-size="13.5" fill="${p.dim}">${esc(`“${motto.literal}.”  ${motto.source}`)}</text>
    <text x="${PAD}" y="${gloss + 52}" font-size="14" fill="${p.text}">${esc(motto.meaning)}</text>
  </g>
  <text x="${PAD}" y="${H - 14}" font-size="11.5" fill="${p.dim}">in real stroke order · the same in Simplified and Traditional</text>
  <text x="${W - PAD}" y="${H - 14}" font-size="11.5" fill="${p.dim}" text-anchor="end">strokes: animCJK · Make Me a Hanzi</text>
</g>
${frame(p, { w: W, h: H, gutter: GUTTER, arm: 18, weight: 2.5, border: 1.5 })}
</svg>
`;
}
