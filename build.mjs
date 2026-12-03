// Builds every SVG in assets/ from the data below, in a light and a dark version.
// Run: node build.mjs   (no dependencies)
import { mkdirSync, writeFileSync } from "node:fs";

const CHAT = [
  ["them", "hey, who's this?"],
  ["me", "Ambuj. Staff software engineer in Bengaluru."],
  ["them", "what do you work on?"],
  ["me", "Products, end to end. From the database to the last pixel."],
  ["me", "Some of what I build runs where the internet can't reach."],
  ["them", "what are you good at?"],
  ["me", "Taking a sprawling system and making it simple."],
  ["them", "and when you're not working?"],
  ["me", "Ukulele, pencil sketches, nine nights of dandiya."],
  ["me", "And I'll wait for a plane to cross the shot."],
  ["them", "where do I find you?"],
  ["me", "ambujraj.com", "link"],
];

const CARDS = [
  ["writing", "Writing", "Long reads on building from scratch"],
  ["music", "On loop", "What I'm listening to right now"],
  ["afk", "Away from keyboard", "Photos from off the clock"],
  ["contact", "Say hi", "The quickest way to reach me"],
];

const THEMES = {
  light: { me: "#ecedef", meText: "#1d232a", them: "#2b3846", themText: "#ffffff", link: "#2b3846", muted: "#8a9099", card: "#ffffff", cardLine: "#d8dce1", title: "#1d232a", sub: "#5c6570" },
  dark: { me: "#262c34", meText: "#e8eaed", them: "#3a4b5e", themText: "#ffffff", link: "#9fb3c8", muted: "#7d8590", card: "#161b22", cardLine: "#30363d", title: "#e8eaed", sub: "#9aa3ad" },
};

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,'Liberation Sans',sans-serif`;
const SERIF = `Georgia,'Times New Roman',serif`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;");

// ponytail: width is estimated from character count, not measured; the 0.5 factor (Arial-like metrics) leaves room for wider system fonts.
const FONT = 18, LINE = 24, PADX = 15, PADY = 10, MAXTEXT = 350, W = 520;
const textWidth = (s) => s.length * FONT * 0.5;
function wrap(text) {
  const lines = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last && textWidth(`${last} ${word}`) <= MAXTEXT) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function chat(t) {
  let y = 16, at = 0.4, prev = null;
  const parts = [];
  for (const [who, text, kind] of CHAT) {
    if (prev && prev !== who) y += 10;
    const lines = wrap(text);
    const bw = Math.min(MAXTEXT, Math.max(...lines.map(textWidth))) + PADX * 2;
    const bh = lines.length * LINE + PADY * 2;
    const x = who === "them" ? W - 16 - bw : 16;
    const fill = who === "them" ? t.them : t.me;
    const color = kind === "link" ? t.link : who === "them" ? t.themText : t.meText;
    if (who === "me") {
      // A typing bubble shows where the reply is about to land.
      parts.push(`<g class="typing" style="animation-delay:${at.toFixed(2)}s"><rect x="16" y="${y}" width="62" height="${PADY * 2 + LINE}" rx="18" fill="${t.me}"/>` +
        [0, 1, 2].map((d) => `<circle class="dot" style="animation-delay:${(d * 0.15).toFixed(2)}s" cx="${33 + d * 14}" cy="${y + PADY + LINE / 2}" r="3.5" fill="${t.muted}"/>`).join("") + `</g>`);
      at += 0.9;
    }
    const tspans = lines.map((l, j) => `<tspan x="${x + PADX}" y="${y + PADY + 17 + j * LINE}">${esc(l)}</tspan>`).join("");
    const deco = kind === "link" ? ` text-decoration="underline"` : "";
    parts.push(`<g class="msg" style="animation-delay:${at.toFixed(2)}s"><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="18" fill="${fill}"/><text fill="${color}"${deco}>${tspans}</text></g>`);
    at += who === "them" ? 0.5 : 0.7;
    y += bh + 6;
    prev = who;
  }
  const h = y + 10;
  const alt = CHAT.map(([who, text]) => `${who === "them" ? "Visitor" : "Ambuj"}: ${text}`).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(alt)}">
<style>
text{font-family:${SANS};font-size:${FONT}px}
.msg{animation:msg .35s ease-out both}
.typing{opacity:0;animation:typing .85s ease-out both}
.dot{animation:dot .6s ease-in-out infinite alternate}
@keyframes msg{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes typing{0%{opacity:0}20%{opacity:1}80%{opacity:1}100%{opacity:0}}
@keyframes dot{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.msg,.typing,.dot{animation:none}}
</style>
${parts.join("\n")}
</svg>
`;
}

function card(t, title, sub) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 150" width="400" height="150" role="img" aria-label="${esc(title)}: ${esc(sub)}">
<rect x="1" y="1" width="398" height="148" rx="14" fill="${t.card}" stroke="${t.cardLine}"/>
<text x="28" y="84" font-family="${SERIF}" font-size="32" fill="${t.title}">${esc(title)}</text>
<text x="28" y="118" font-family="${SANS}" font-size="19" fill="${t.sub}">${esc(sub)}</text>
<text x="368" y="44" text-anchor="end" font-family="${SANS}" font-size="22" fill="${t.sub}">&#8599;</text>
</svg>
`;
}

mkdirSync("assets", { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(`assets/chat-${name}.svg`, chat(t));
  for (const [slug, title, sub] of CARDS) writeFileSync(`assets/card-${slug}-${name}.svg`, card(t, title, sub));
}
console.log("built", 2 + CARDS.length * 2, "svgs");
