// Regras do MyPoop, sem tela e sem armazenamento: as mesmas valem na web e no futuro app Android.
// Testes: npm test (na pasta do projeto)

export const BRISTOL = [
  { tipo: 1, nome: 'Bolinhas', desc: 'Pedacinhos duros e separados, como castanhas', faixa: 'preso' },
  { tipo: 2, nome: 'Encaroçado', desc: 'Comprido, mas cheio de caroços', faixa: 'preso' },
  { tipo: 3, nome: 'Rachadinho', desc: 'Comprido, com rachaduras por fora', faixa: 'tipico' },
  { tipo: 4, nome: 'Lisinho', desc: 'Comprido, liso e macio', faixa: 'tipico' },
  { tipo: 5, nome: 'Macio', desc: 'Pedaços macios com bordas bem definidas', faixa: 'tipico' },
  { tipo: 6, nome: 'Desmanchando', desc: 'Pedaços fofos, pastosos, com bordas irregulares', faixa: 'solto' },
  { tipo: 7, nome: 'Líquido', desc: 'Aguado, sem pedaços sólidos', faixa: 'solto' },
];
export const FAIXAS = { preso: 'Ressecado', tipico: 'Típico', solto: 'Solto' };

export const CORES_COCO = {
  marrom: { nome: 'Marrom', hex: '#8a5a33' },
  verde: { nome: 'Verde', hex: '#6f7f3a' },
  amarelo: { nome: 'Amarelo', hex: '#d1a53a' },
  claro: { nome: 'Muito claro', hex: '#d9cdb8' },
  vermelho: { nome: 'Avermelhado', hex: '#a63a32' },
  preto: { nome: 'Preto', hex: '#2a2422' },
};
export const DORES = { nenhuma: 'Nenhuma', leve: 'Leve', forte: 'Forte' };

export const PELES = {
  caramelo: { nome: 'Caramelo', preco: 0, nivel: 1 },
  cacau: { nome: 'Cacau', preco: 40, nivel: 1 },
  matcha: { nome: 'Matchá', preco: 80, nivel: 2 },
  chiclete: { nome: 'Chiclete', preco: 120, nivel: 3 },
  galaxia: { nome: 'Galáxia', preco: 200, nivel: 5 },
  dourado: { nome: 'Dourado', preco: 400, nivel: 8 },
};
export const CHAPEUS = {
  laco: { nome: 'Laço', preco: 40, nivel: 1 },
  touca: { nome: 'Touca de banho', preco: 60, nivel: 2 },
  bone: { nome: 'Boné', preco: 90, nivel: 3 },
  cartola: { nome: 'Cartola', preco: 150, nivel: 4 },
  coroa: { nome: 'Coroa', preco: 300, nivel: 7 },
};
export const OCULOS = {
  redondo: { nome: 'Óculos redondos', preco: 50, nivel: 1 },
  escuro: { nome: 'Óculos escuros', preco: 110, nivel: 3 },
};
export const LOJA = { pele: PELES, chapeu: CHAPEUS, oculos: OCULOS };
export const COMIDAS = {
  agua: { nome: 'Água', icone: '💧', preco: 5, barriga: 8, animo: 8 },
  banana: { nome: 'Banana', icone: '🍌', preco: 10, barriga: 20, animo: 5 },
  mamao: { nome: 'Mamão', icone: '🥭', preco: 12, barriga: 22, animo: 8 },
  feijao: { nome: 'Feijão', icone: '🫘', preco: 18, barriga: 38, animo: 5 },
};

export const PONTOS = { registro: 20, foto: 15, cor: 5, naoFui: 15, tetoDiario: 60 };
const HORA = 3600e3, DIA = 24 * HORA, PISO = 15;
const limita = (n, min, max) => Math.min(max, Math.max(min, n));
const numero = (v, min, max, padrao) => (Number.isFinite(v) ? limita(v, min, max) : padrao);
const tem = (obj, chave) => typeof chave === 'string' && Object.hasOwn(obj, chave);

// ---------- dias (sempre no fuso do aparelho) ----------
export function diaDe(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function somaDias(dia, n) {
  const [a, m, d] = dia.split('-').map(Number);
  return diaDe(new Date(a, m - 1, d + n, 12).getTime());
}

// ---------- Poop ----------
export function novoId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
}
export function limpaNome(nome) {
  return Array.from(String(nome ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 16).join('');
}
export function novoEstado(nome, agora) {
  return {
    v: 1, id: novoId(), nome: limpaNome(nome) || 'Poop', xp: 0, moedas: 20, barriga: 80, animo: 80, atualizado: agora,
    aceitou: agora, pele: 'caramelo', chapeu: null, oculos: null, itens: ['pele:caramelo'],
    ganhos: { dia: '', total: 0 }, carinho: { dia: '', n: 0 }, turma: [], guardarFoto: true,
  };
}

/** Nível pelo total de experiência: cada nível pede 20 a mais que o anterior (60, 80, 100...). */
export function nivelDe(xp) {
  let nivel = 1, resto = Math.max(0, xp), falta = 60;
  while (resto >= falta && nivel < 99) { resto -= falta; nivel++; falta += 20; }
  return { nivel, resto, falta };
}
export function faseDe(nivel) {
  if (nivel >= 10) return { n: 4, nome: 'Lenda do trono' };
  if (nivel >= 6) return { n: 3, nome: 'Torre majestosa' };
  if (nivel >= 3) return { n: 2, nome: 'Montinho' };
  return { n: 1, nome: 'Bolinha' };
}
/** Barriga e ânimo descem devagar e param num piso: o Poop sente falta, mas nunca morre. */
export function passaTempo(estado, agora) {
  const horas = Math.max(0, agora - estado.atualizado) / HORA;
  const desce = (v, taxa) => Math.max(Math.min(v, PISO), v - horas * taxa);
  return { ...estado, barriga: desce(estado.barriga, 1.2), animo: desce(estado.animo, 1), atualizado: Math.max(agora, estado.atualizado) };
}
export function humorDe({ barriga, animo }) {
  const media = (barriga + animo) / 2;
  return media >= 70 ? 'radiante' : media >= 40 ? 'bem' : 'carente';
}

/** Soma pontos respeitando o teto do dia. O teto existe para não premiar ir mais vezes ao banheiro. */
export function premia(estado, pontos, agora) {
  const dia = diaDe(agora);
  const total = estado.ganhos.dia === dia ? estado.ganhos.total : 0;
  const ganho = limita(PONTOS.tetoDiario - total, 0, pontos);
  return {
    ganho,
    estado: {
      ...estado, xp: estado.xp + ganho, moedas: estado.moedas + ganho, ganhos: { dia, total: total + ganho },
      animo: Math.min(100, estado.animo + 10),
    },
  };
}
/** Tipo, cor e horário nunca mudam os pontos: nenhum resultado vale mais que outro. */
export function pontosDe(registro) {
  if (registro.tipo === 0) return PONTOS.naoFui;
  return PONTOS.registro + (registro.temFoto ? PONTOS.foto : 0) + (registro.cor ? PONTOS.cor : 0);
}
export function alimenta(estado, chave) {
  const c = tem(COMIDAS, chave) && COMIDAS[chave];
  if (!c) return { erro: 'Comida desconhecida.' };
  if (estado.moedas < c.preco) return { erro: 'Faltam moedas. Registre o dia para ganhar mais.' };
  if (estado.barriga >= 99 && estado.animo >= 99) return { erro: `${estado.nome} já está satisfeito.` };
  return { estado: { ...estado, moedas: estado.moedas - c.preco, barriga: Math.min(100, estado.barriga + c.barriga), animo: Math.min(100, estado.animo + c.animo) } };
}
export function fazCarinho(estado, agora) {
  const dia = diaDe(agora), n = estado.carinho.dia === dia ? estado.carinho.n : 0;
  return { ...estado, carinho: { dia, n: n + 1 }, animo: n < 5 ? Math.min(100, estado.animo + 3) : estado.animo };
}
/** Compra se ainda não tem; veste se já tem; tira se já está usando (menos a pele). */
export function usaItem(estado, grupo, chave) {
  const item = tem(LOJA, grupo) && tem(LOJA[grupo], chave) && LOJA[grupo][chave];
  if (!item) return { erro: 'Item desconhecido.' };
  const id = `${grupo}:${chave}`;
  if (estado.itens.includes(id)) {
    const tira = estado[grupo] === chave && grupo !== 'pele';
    return { estado: { ...estado, [grupo]: tira ? null : chave } };
  }
  if (nivelDe(estado.xp).nivel < item.nivel) return { erro: `Libera no nível ${item.nivel}.` };
  if (estado.moedas < item.preco) return { erro: `Faltam ${item.preco - estado.moedas} moedas.` };
  return { comprou: true, estado: { ...estado, moedas: estado.moedas - item.preco, itens: [...estado.itens, id], [grupo]: chave } };
}

// ---------- diário ----------
export function sequencia(registros, agora) {
  const dias = new Set(registros.map(r => diaDe(r.ts)));
  let dia = diaDe(agora), n = 0;
  if (!dias.has(dia)) dia = somaDias(dia, -1); // hoje ainda dá tempo
  while (dias.has(dia)) { n++; dia = somaDias(dia, -1); }
  return n;
}
export function resumo(registros, agora, dias = 30) {
  const desde = somaDias(diaDe(agora), 1 - dias);
  const janela = registros.filter(r => diaDe(r.ts) >= desde && r.ts <= agora);
  const idas = janela.filter(r => r.tipo > 0);
  const tipos = Array(8).fill(0);
  idas.forEach(r => tipos[r.tipo]++);
  const primeiro = janela.length ? Math.min(...janela.map(r => r.ts)) : agora;
  const cobertos = limita(Math.round((Date.parse(diaDe(agora)) - Date.parse(diaDe(primeiro))) / DIA) + 1, 1, dias);
  return { idas: idas.length, tipos, diasAnotados: new Set(janela.map(r => diaDe(r.ts))).size, porSemana: cobertos >= 7 ? idas.length / cobertos * 7 : null };
}

/**
 * Sinais que pedem atenção. Não é diagnóstico: só repete orientações públicas do NIDDK e do NHS
 * (fontes na aba Aprender e no README). Na dúvida, o texto manda procurar atendimento.
 */
export function avisos(registros, agora) {
  const out = [], hoje = diaDe(agora);
  const idas = registros.filter(r => r.tipo > 0 && r.ts <= agora).sort((a, b) => b.ts - a.ts);
  const desde = n => idas.filter(r => diaDe(r.ts) > somaDias(hoje, -n));
  const solto = r => r.tipo >= 6;

  const suspeito = desde(14).filter(r => r.sangue || r.cor === 'vermelho' || r.cor === 'preto');
  if (suspeito.length) {
    const forte = suspeito.some(r => r.cor === 'preto' || solto(r) || r.dor === 'forte');
    const recente = agora - suspeito[0].ts < 2 * DIA;
    out.push({
      id: 'sangue', grave: true,
      titulo: !recente ? 'Se ainda não foi, procure atendimento médico' : forte ? 'Procure atendimento médico hoje' : 'Vale marcar uma consulta',
      texto: 'Você anotou sangue ou cor avermelhada ou preta. Pode ser comida (beterraba, tomate) ou remédio com ferro, mas também pode ser sangramento, e só um profissional consegue diferenciar. Se sangrar muito ou sem parar, ligue 192 (SAMU).',
    });
  }
  const diasSoltos = new Set(idas.filter(solto).map(r => diaDe(r.ts)));
  let fim = diasSoltos.has(hoje) ? hoje : somaDias(hoje, -1), seguidos = 0;
  while (diasSoltos.has(fim)) { seguidos++; fim = somaDias(fim, -1); }
  const soltosHoje = idas.filter(r => solto(r) && diaDe(r.ts) === hoje).length;
  if (seguidos >= 3 || soltosHoje >= 6) {
    out.push({ id: 'solto', grave: true, titulo: 'Diarreia que não passa pede atendimento', texto: 'Mais de 2 dias de diarreia, ou 6 ou mais idas num dia, é motivo para procurar atendimento. Enquanto isso, beba líquidos para não desidratar.' });
  }
  if (idas[0]?.dor === 'forte' && agora - idas[0].ts < DIA) {
    out.push({ id: 'dor', grave: true, titulo: 'Dor forte não é para aguentar', texto: 'Se a dor continuar, ou vier com febre, vômito ou sangue, procure atendimento.' });
  }
  if (idas[0]?.cor === 'claro' && agora - idas[0].ts < 7 * DIA) {
    out.push({ id: 'claro', grave: false, titulo: 'Fique de olho na cor', texto: 'Cocô muito claro, cor de argila, que não volta ao normal é motivo para consulta.' });
  }
  // Só compara frequência quando a semana foi quase toda anotada; sem isso, falta de registro pareceria prisão de ventre.
  const inicio = somaDias(hoje, -7);
  const semana = registros.filter(r => diaDe(r.ts) > inicio && r.ts <= agora);
  if (new Set(semana.map(r => diaDe(r.ts))).size >= 6 && semana.filter(r => r.tipo > 0).length < 3) {
    out.push({ id: 'preso', grave: false, titulo: 'Menos de 3 idas nesta semana', texto: 'Isso pode ser prisão de ventre. Água, fibras e movimento costumam ajudar. Se não melhorar, ou vier com dor constante, vômito, febre ou sangue, procure atendimento.' });
  }
  return out;
}

// ---------- dados que vêm de fora (links e backups): nada entra sem passar por aqui ----------
const ID = /^[0-9a-f]{16}$/;
export function validaRegistro(r, agora) {
  if (!r || typeof r !== 'object' || !ID.test(r.id) || !Number.isFinite(r.ts) || r.ts <= 0 || r.ts > agora + DIA) return null;
  if (!Number.isInteger(r.tipo) || r.tipo < 0 || r.tipo > 7) return null;
  return {
    id: r.id, ts: r.ts, tipo: r.tipo, cor: tem(CORES_COCO, r.cor) ? r.cor : null, dor: tem(DORES, r.dor) ? r.dor : 'nenhuma',
    sangue: r.sangue === true, nota: typeof r.nota === 'string' ? r.nota.slice(0, 280) : '', temFoto: r.temFoto === true,
  };
}
const visual = d => ({
  pele: tem(PELES, d.pele) ? d.pele : 'caramelo', chapeu: tem(CHAPEUS, d.chapeu) ? d.chapeu : null, oculos: tem(OCULOS, d.oculos) ? d.oculos : null,
});
function validaAmigo(a) {
  if (!a || typeof a !== 'object' || !ID.test(a.id)) return null;
  return {
    id: a.id, nome: limpaNome(a.nome) || 'Poop', xp: Math.floor(numero(a.xp, 0, 1e6, 0)), seq: Math.floor(numero(a.seq, 0, 9999, 0)),
    ts: numero(a.ts, 0, 8e15, 0), ...visual(a),
  };
}
export function validaEstado(e, agora) {
  if (!e || typeof e !== 'object' || !ID.test(e.id)) return null;
  const base = novoEstado(e.nome, agora);
  const itens = (Array.isArray(e.itens) ? e.itens : []).filter(i => {
    const [g, c] = String(i).split(':');
    return tem(LOJA, g) && tem(LOJA[g], c);
  });
  const contador = (o, campo, max) => ({ dia: /^\d{4}-\d\d-\d\d$/.test(o?.dia) ? o.dia : '', [campo]: Math.floor(numero(o?.[campo], 0, max, 0)) });
  return {
    ...base, ...visual(e), id: e.id, xp: Math.floor(numero(e.xp, 0, 1e6, 0)), moedas: Math.floor(numero(e.moedas, 0, 1e6, 0)),
    barriga: numero(e.barriga, 0, 100, 80), animo: numero(e.animo, 0, 100, 80), atualizado: numero(e.atualizado, 0, agora, agora),
    aceitou: numero(e.aceitou, 0, agora, agora), itens: [...new Set(['pele:caramelo', ...itens])],
    ganhos: contador(e.ganhos, 'total', PONTOS.tetoDiario), carinho: contador(e.carinho, 'n', 1e6),
    turma: (Array.isArray(e.turma) ? e.turma : []).map(validaAmigo).filter(Boolean).slice(0, 100), guardarFoto: e.guardarFoto !== false,
  };
}

// ---------- cartão do Poop (o que vai no link) ----------
/** Só o bichinho e a sequência. Nenhum registro, tipo, cor, horário ou foto entra no link. */
export function criaCartao(estado, registros, agora) {
  const { id, nome, xp, pele, chapeu, oculos } = estado;
  const json = JSON.stringify({ id, nome, xp, pele, chapeu, oculos, seq: sequencia(registros, agora), ts: agora });
  const bytes = new TextEncoder().encode(json);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function leCartao(texto) {
  const codigo = String(texto ?? '').trim().replace(/^.*#poop=/s, '');
  if (!/^[\w-]{10,1200}$/.test(codigo)) return null;
  try {
    const bytes = Uint8Array.from(atob(codigo.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    return validaAmigo(JSON.parse(new TextDecoder().decode(bytes)));
  } catch { return null; }
}
/** Guarda o amigo, ou atualiza se o cartão for mais novo que o que já está na turma. */
export function poeNaTurma(estado, amigo) {
  if (amigo.id === estado.id) return { erro: 'Esse é o seu próprio Poop.' };
  const antes = estado.turma.find(a => a.id === amigo.id);
  if (antes && antes.ts > amigo.ts) return { erro: `Você já tem um cartão mais novo de ${antes.nome}.` };
  if (!antes && estado.turma.length >= 100) return { erro: 'A turma já está cheia (100).' };
  return { novo: !antes, estado: { ...estado, turma: [...estado.turma.filter(a => a.id !== amigo.id), amigo] } };
}
