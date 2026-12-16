// Desenhos próprios em SVG: o Poop, os tipos da escala de Bristol e o cartão para compartilhar.
// As chaves (pele, chapéu, óculos) passam por tabelas; texto livre nunca entra aqui sem esc().
import { faseDe, nivelDe } from '../lib/core.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TINTA = '#3a2218';
const PELE = {
  caramelo: ['#c98a4b', '#a86c34', '#e6b47c'],
  cacau: ['#7d4b33', '#613724', '#a97458'],
  matcha: ['#9dbb63', '#7b9a45', '#c6dc97'],
  chiclete: ['#f29bb5', '#d97797', '#ffc9d8'],
  galaxia: ['#6d5bb8', '#4f3f95', '#a598e6'],
  dourado: ['#f2c238', '#cf9a1c', '#ffe58b'],
};
// Cada fase ganha uma camada: [centro y, raio x, raio y], de baixo para cima.
const CORPO = {
  1: { camadas: [[146, 56, 38]], olhos: 138, boca: 156 },
  2: { camadas: [[152, 68, 32], [110, 48, 30]], olhos: 113, boca: 146 },
  3: { camadas: [[156, 78, 29], [118, 59, 28], [84, 39, 23]], olhos: 122, boca: 151 },
};
const CHAPEU = {
  laco: '<path d="M0 0 L-24 -13 Q-30 0 -24 13Z M0 0 L24 -13 Q30 0 24 13Z" fill="#ff7c6b"/><circle r="7" fill="#ffd35c"/>',
  touca: '<path d="M-34 6 Q-36 -32 0 -32 Q36 -32 34 6Z" fill="#8fd3e8"/><g fill="#fff" stroke="none"><circle cx="-14" cy="-12" r="4"/><circle cx="8" cy="-20" r="4"/><circle cx="18" cy="-6" r="4"/></g><path d="M-38 6 q6 -9 12.6 0 q6 -9 12.6 0 q6 -9 12.6 0 q6 -9 12.6 0 q6 -9 12.6 0 q6 -9 12.6 0 q-38 11 -75.6 0Z" fill="#fff"/>',
  bone: '<path d="M20 4 Q50 2 54 12 Q36 14 18 12Z" fill="#2f6fb0"/><path d="M-28 10 Q-30 -24 0 -24 Q30 -24 28 10Z" fill="#4a94d8"/><circle cy="-24" r="4" fill="#ffd35c"/>',
  cartola: '<path d="M-21 4 L-24 -42 L24 -42 L21 4Z" fill="#3b3550"/><path d="M-22 -10 L22 -10 L21 1 L-21 1Z" fill="#ff7c6b" stroke="none"/><rect x="-38" y="2" width="76" height="10" rx="5" fill="#3b3550"/>',
  coroa: '<path d="M-28 10 L-32 -22 L-14 -6 L0 -30 L14 -6 L32 -22 L28 10Z" fill="#ffd35c"/><circle cy="-2" r="5" fill="#ff7c6b"/>',
};
const OCULOS = {
  redondo: '<g fill="#ffffff55"><circle cx="-18" r="15"/><circle cx="18" r="15"/></g><path d="M-3 0 Q0 -4 3 0" fill="none"/>',
  escuro: '<path d="M-36 -9 H-3 Q-4 13 -19 13 Q-35 13 -36 -9Z M36 -9 H3 Q4 13 19 13 Q35 13 36 -9Z" fill="#26212e"/><path d="M-4 -8 H4" fill="none"/><path d="M-29 -3 l7 0 M10 -3 l7 0" stroke="#fff" stroke-width="3"/>',
};
const olho = x => `<g transform="translate(${x} 0)"><ellipse rx="8" ry="10" fill="${TINTA}"/><circle cx="2.5" cy="-4" r="3" fill="#fff"/></g>`;
const BOCA = {
  radiante: '<path d="M-15 -4 Q0 -1 15 -4 Q12 15 0 15 Q-12 15 -15 -4Z" fill="#7a2230"/><path d="M-8 11 Q0 4 8 11 Q4 15 0 15 Q-4 15 -8 11Z" fill="#ff8f8f" stroke="none"/>',
  bem: '<path d="M-12 0 Q0 11 12 0" fill="none"/>',
  carente: '<path d="M-10 7 Q0 -3 10 7" fill="none"/>',
};

function figura({ pele, chapeu, oculos, nivel, humor }) {
  const fase = faseDe(nivel).n, { camadas, olhos, boca } = CORPO[Math.min(fase, 3)];
  const [base, sombra, luz] = PELE[pele] ?? PELE.caramelo;
  const topo = camadas.at(-1)[0] - camadas.at(-1)[2];
  const corpo = camadas.map(([y, rx, ry], i) => `
    <rect x="${100 - rx}" y="${y - ry}" width="${2 * rx}" height="${2 * ry}" rx="${ry}" fill="${base}"/>
    <path d="M${100 - rx + ry} ${y + ry - 5} H${100 + rx - ry} Q${100 + rx - 8} ${y + ry - 8} ${100 + rx - 6} ${y}" fill="none" stroke="${sombra}" stroke-width="6"/>
    ${i ? '' : `<path d="M${100 - rx + 11} ${y - 2} Q${100 - rx + 13} ${y - ry + 12} ${100 - rx + 30} ${y - ry + 10}" fill="none" stroke="${luz}" stroke-width="6"/>`}`).join('');
  const ponta = `<path d="M74 ${topo + 14} Q78 ${topo - 12} 100 ${topo - 13} Q112 ${topo - 15} 106 ${topo - 29} Q134 ${topo - 20} 126 ${topo + 14}Z" fill="${base}"/>`;
  const brilhos = fase === 4 ? '<g fill="#ffd35c" stroke="none"><path d="M24 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/><path d="M174 46 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/><circle cx="172" cy="112" r="4"/><circle cx="30" cy="120" r="3"/></g>' : '';
  const alturaChapeu = chapeu === 'laco' ? topo - 6 : topo - 8;
  return `<g stroke="${TINTA}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="100" cy="186" rx="${camadas[0][1] + 6}" ry="7" fill="#00000022" stroke="none"/>
    <g class="pula">${chapeu && chapeu !== 'laco' ? '' : ponta}${corpo}
      <g transform="translate(100 ${olhos})"><g class="pisca" stroke="none">${olho(-18)}${olho(18)}</g>
        ${humor === 'carente' ? '<path d="M-29 -14 L-13 -18 M29 -14 L13 -18" fill="none"/>' : ''}
        <g fill="#ff8f7a88" stroke="none"><ellipse cx="-34" cy="13" rx="7" ry="4.5"/><ellipse cx="34" cy="13" rx="7" ry="4.5"/></g>
        ${OCULOS[oculos] ?? ''}</g>
      <g transform="translate(100 ${boca})">${BOCA[humor] ?? BOCA.bem}</g>
      ${CHAPEU[chapeu] ? `<g transform="translate(100 ${alturaChapeu})">${CHAPEU[chapeu]}</g>` : ''}
    </g>${brilhos}</g>`;
}
const opcoes = (p, humor) => ({ ...p, nivel: nivelDe(p.xp).nivel, humor });

const Svg = ({ desenho, ...props }) => <svg aria-hidden="true" {...props} dangerouslySetInnerHTML={{ __html: desenho }} />;

export const Poop = ({ de, humor = 'bem', feliz }) =>
  <Svg className={`poop ${feliz ? 'feliz' : ''}`} viewBox="0 0 200 200" desenho={figura(opcoes(de, humor))} />;
export const MiniItem = ({ grupo, chave }) => grupo === 'pele'
  ? <Svg viewBox="0 0 60 60" desenho={`<circle cx="30" cy="30" r="20" fill="${PELE[chave][0]}" stroke="${TINTA}" stroke-width="3"/><path d="M18 28 Q20 18 30 17" fill="none" stroke="${PELE[chave][2]}" stroke-width="4" stroke-linecap="round"/>`} />
  : <Svg viewBox="-60 -50 120 70" desenho={`<g transform="translate(0 ${grupo === 'oculos' ? -14 : 0})" stroke="${TINTA}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${(grupo === 'oculos' ? OCULOS : CHAPEU)[chave]}</g>`} />;

const FORMAS = {
  1: '<circle cx="22" cy="22" r="8"/><circle cx="46" cy="17" r="9"/><circle cx="72" cy="23" r="8"/><circle cx="34" cy="41" r="8"/><circle cx="60" cy="42" r="9"/>',
  2: '<path d="M12 32 Q11 19 23 20 Q29 11 39 18 Q49 11 57 18 Q68 12 76 20 Q90 21 88 32 Q90 43 77 43 Q69 51 58 45 Q48 52 39 45 Q28 51 23 43 Q11 43 12 32Z"/><path d="M30 25 q5 5 1 11 M50 24 q5 6 0 12 M68 26 q4 5 0 10" fill="none"/>',
  3: '<rect x="9" y="19" width="82" height="26" rx="13"/><path d="M25 20 l3 7 -3 4 M42 44 l-2 -7 4 -4 M56 20 l-2 7 4 5 M74 44 l-3 -8 3 -4" fill="none"/>',
  4: '<path d="M10 40 Q10 28 24 28 Q38 28 44 22 Q54 12 72 14 Q90 16 89 27 Q88 37 74 35 Q62 33 54 41 Q44 51 26 51 Q10 51 10 40Z"/>',
  5: '<path d="M10 27 q2 -12 15 -10 q13 2 10 12 q-4 9 -15 8 q-11 -2 -10 -10Z M43 18 q10 -8 19 0 q7 9 -3 15 q-12 4 -17 -4 q-3 -6 1 -11Z M68 36 q5 -11 16 -7 q10 6 4 15 q-8 8 -17 2 q-5 -4 -3 -10Z M32 46 q5 -8 15 -5 q9 5 4 12 q-9 6 -16 2 q-5 -4 -3 -9Z"/>',
  6: '<path d="M12 37 q-5 -9 5 -12 q0 -10 11 -7 q6 -8 14 -1 q9 -7 15 1 q11 -5 15 4 q13 0 12 9 q8 7 -2 13 q-3 9 -13 5 q-7 8 -15 2 q-9 7 -16 0 q-10 5 -13 -4 q-12 0 -13 -10Z"/><path d="M30 31 q4 -5 8 0 M52 38 q5 -5 9 0 M60 27 q4 -4 7 0" fill="none"/>',
  7: '<path d="M8 41 Q7 31 24 32 Q31 23 46 29 Q60 22 70 31 Q93 30 92 41 Q91 53 50 53 Q9 53 8 41Z"/><circle cx="30" cy="15" r="4"/><circle cx="52" cy="11" r="3"/><circle cx="71" cy="17" r="4"/><path d="M28 43 Q40 39 52 43" fill="none"/>',
};
export const Bristol = ({ tipo, cor = '#a0693c' }) =>
  <Svg className="forma" viewBox="0 0 100 60" desenho={`<g fill="${cor}" stroke="${TINTA}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${FORMAS[tipo]}</g>`} />;

/** Imagem 1080x1350 do Poop para mandar no grupo. Sem nenhum dado do diário. */
export async function cartaoPng(p, seq) {
  const { nivel } = nivelDe(p.xp);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" font-family="ui-rounded, Nunito, 'Trebuchet MS', sans-serif" text-anchor="middle" fill="${TINTA}">
    <defs><pattern id="az" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#bfe6dc"/><path d="M0 0H120V120" fill="none" stroke="#fff" stroke-width="8"/></pattern></defs>
    <rect width="1080" height="1350" fill="url(#az)"/><rect y="930" width="1080" height="420" fill="#fff6e6"/><rect y="920" width="1080" height="14" fill="${TINTA}"/>
    <ellipse cx="540" cy="925" rx="360" ry="60" fill="#ff8f7a" stroke="${TINTA}" stroke-width="12"/>
    <g transform="translate(160 190) scale(3.8)">${figura(opcoes(p, 'radiante'))}</g>
    <text x="540" y="1085" font-size="92" font-weight="900">${esc(p.nome)}</text>
    <text x="540" y="1160" font-size="46">${faseDe(nivel).nome} · nível ${nivel}</text>
    <text x="540" y="1225" font-size="42">${seq} ${seq === 1 ? 'dia seguido' : 'dias seguidos'}</text>
    <text x="540" y="1308" font-size="36" font-weight="900" fill="#8a5a33">MyPoop</text></svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const tela = document.createElement('canvas');
  tela.width = 1080; tela.height = 1350;
  tela.getContext('2d').drawImage(img, 0, 0);
  return new Promise(ok => tela.toBlob(ok, 'image/png'));
}
