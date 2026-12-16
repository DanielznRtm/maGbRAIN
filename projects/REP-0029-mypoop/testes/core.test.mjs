import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../app/js/core.js';

const AGORA = new Date(2026, 11, 16, 15, 0).getTime();
const H = 3600e3, D = 24 * H;
let n = 0;
const reg = (diasAtras, tipo = 4, extra = {}) => ({ id: (++n).toString(16).padStart(16, '0'), ts: AGORA - diasAtras * D, tipo, cor: 'marrom', dor: 'nenhuma', sangue: false, nota: '', temFoto: false, ...extra });
const ids = rs => C.avisos(rs, AGORA).map(a => a.id);

test('tipo, cor e sintomas não mudam os pontos', () => {
  const todos = [1, 2, 3, 4, 5, 6, 7].flatMap(t => ['marrom', 'preto'].map(cor => C.pontosDe(reg(0, t, { cor, dor: 'forte', sangue: true }))));
  assert.equal(new Set(todos).size, 1);
});
test('teto diário limita os pontos e zera no outro dia', () => {
  let e = C.novoEstado('Teste', AGORA), soma = 0;
  for (let i = 0; i < 10; i++) { const r = C.premia(e, 40, AGORA); e = r.estado; soma += r.ganho; }
  assert.equal(soma, C.PONTOS.tetoDiario);
  assert.equal(e.xp, C.PONTOS.tetoDiario);
  assert.equal(C.premia(e, 40, AGORA + D).ganho, 40);
});
test('níveis e fases', () => {
  assert.deepEqual(C.nivelDe(0), { nivel: 1, resto: 0, falta: 60 });
  assert.equal(C.nivelDe(59).nivel, 1);
  assert.deepEqual(C.nivelDe(60), { nivel: 2, resto: 0, falta: 80 });
  assert.deepEqual([1, 3, 6, 10].map(x => C.faseDe(x).n), [1, 2, 3, 4]);
});
test('o Poop sente falta, mas nunca zera; relógio atrasado não dá energia', () => {
  const e = C.novoEstado('Teste', AGORA);
  const depois = C.passaTempo(e, AGORA + 365 * D);
  assert.equal(depois.barriga, 15);
  assert.equal(C.humorDe(depois), 'carente');
  assert.equal(C.passaTempo(e, AGORA - D).barriga, 80);
});
test('loja: compra, veste, tira e respeita moedas e nível', () => {
  let e = { ...C.novoEstado('Teste', AGORA), moedas: 45 };
  assert.match(C.usaItem(e, 'chapeu', 'coroa').erro, /nível 7/);
  e = C.usaItem(e, 'chapeu', 'laco').estado;
  assert.equal(e.moedas, 5); assert.equal(e.chapeu, 'laco');
  assert.match(C.usaItem(e, 'oculos', 'redondo').erro, /Faltam 45/);
  e = C.usaItem(e, 'chapeu', 'laco').estado;
  assert.equal(e.chapeu, null); assert.equal(e.moedas, 5);
  assert.equal(C.usaItem(e, 'pele', 'caramelo').estado.pele, 'caramelo');
  assert.ok(C.usaItem(e, '__proto__', 'x').erro); assert.ok(C.alimenta(e, 'constructor').erro);
  assert.equal(C.alimenta(e, 'agua').estado.moedas, 0);
});
test('sequência conta "não fui", tolera hoje vazio e quebra com buraco', () => {
  assert.equal(C.sequencia([reg(0), reg(1, 0), reg(2)], AGORA), 3);
  assert.equal(C.sequencia([reg(1), reg(2)], AGORA), 2);
  assert.equal(C.sequencia([reg(0), reg(2)], AGORA), 1);
  assert.equal(C.sequencia([], AGORA), 0);
});
test('virada de mês e de ano', () => {
  assert.equal(C.somaDias('2026-12-31', 1), '2027-01-01');
  assert.equal(C.somaDias('2028-03-01', -1), '2028-02-29');
});
test('resumo: frequência só com uma semana de histórico', () => {
  assert.equal(C.resumo([reg(0), reg(1)], AGORA).porSemana, null);
  const r = C.resumo(Array.from({ length: 14 }, (_, i) => reg(i, i % 2 ? 4 : 0)), AGORA);
  assert.equal(r.porSemana, 3.5); assert.equal(r.tipos[4], 7); assert.equal(r.diasAnotados, 14);
});
test('avisos: rotina típica não alarma', () => {
  assert.deepEqual(ids([]), []);
  assert.deepEqual(ids([0, 1, 2, 3, 4, 5, 6].map(d => reg(d))), []);
});
test('avisos: sangue, vermelho e preto', () => {
  assert.deepEqual(ids([reg(1, 4, { sangue: true })]), ['sangue']);
  assert.match(C.avisos([reg(0, 4, { cor: 'preto' })], AGORA)[0].titulo, /hoje/);
  assert.match(C.avisos([reg(0, 4, { cor: 'vermelho' })], AGORA)[0].titulo, /consulta/);
  assert.match(C.avisos([reg(10, 4, { cor: 'preto' })], AGORA)[0].titulo, /ainda não foi/);
  assert.deepEqual(ids([reg(20, 4, { cor: 'preto' })]), []);
});
test('avisos: diarreia por mais de 2 dias ou 6 vezes no dia', () => {
  assert.deepEqual(ids([reg(0, 7), reg(1, 6)]), []);
  assert.deepEqual(ids([reg(0, 7), reg(1, 6), reg(2, 7)]), ['solto']);
  assert.deepEqual(ids(Array.from({ length: 6 }, () => reg(0, 7))), ['solto']);
});
test('avisos: prisão de ventre só com a semana anotada', () => {
  assert.deepEqual(ids([reg(0), reg(6)]), []);
  assert.deepEqual(ids([reg(0), ...[1, 2, 3, 4, 5].map(d => reg(d, 0)), reg(6)]), ['preso']);
});
test('avisos: dor forte recente e cor clara', () => {
  assert.deepEqual(ids([reg(0, 4, { dor: 'forte' })]), ['dor']);
  assert.deepEqual(ids([reg(2, 4, { dor: 'forte' })]), []);
  assert.deepEqual(ids([reg(0, 4, { cor: 'claro' })]), ['claro']);
});
test('cartão: ida e volta, com acento, e sem nenhum dado de saúde', () => {
  const e = C.novoEstado('Cocó João 💩', AGORA);
  const cod = C.criaCartao(e, [reg(0, 7, { sangue: true, nota: 'segredo', cor: 'preto' })], AGORA);
  const lido = C.leCartao('https://exemplo.test/mypoop/#poop=' + cod);
  assert.equal(lido.nome, 'Cocó João 💩'); assert.equal(lido.seq, 1); assert.equal(lido.id, e.id);
  const bruto = JSON.parse(Buffer.from(cod, 'base64url').toString());
  assert.deepEqual(Object.keys(bruto).sort(), ['chapeu', 'id', 'nome', 'oculos', 'pele', 'seq', 'ts', 'xp']);
});
test('cartão: lixo e ataque não passam', () => {
  const faz = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  for (const x of ['', null, 'oi', '#poop=%%%', faz({ id: 'x' }), faz(null), 'a'.repeat(5000)]) assert.equal(C.leCartao(x), null);
  const a = C.leCartao(faz({ id: 'a'.repeat(16), nome: '<img src=x onerror=1>', xp: 1e99, seq: -4, pele: '__proto__', chapeu: 'toString', extra: 1 }));
  assert.ok(!/[<>]/.test(a.nome)); assert.equal(a.xp, 1e6); assert.equal(a.seq, 0); assert.equal(a.pele, 'caramelo'); assert.equal(a.chapeu, null); assert.ok(!('extra' in a));
});
test('turma: adiciona, atualiza e recusa o próprio e o antigo', () => {
  let e = C.novoEstado('Eu', AGORA);
  const amigo = { id: 'b'.repeat(16), nome: 'Bia', xp: 10, seq: 1, ts: 100, pele: 'cacau', chapeu: null, oculos: null };
  let r = C.poeNaTurma(e, amigo); assert.equal(r.novo, true); e = r.estado;
  r = C.poeNaTurma(e, { ...amigo, xp: 99, ts: 200 }); assert.equal(r.novo, false); assert.equal(r.estado.turma.length, 1); assert.equal(r.estado.turma[0].xp, 99);
  assert.ok(C.poeNaTurma(r.estado, amigo).erro); assert.ok(C.poeNaTurma(e, { ...amigo, id: e.id }).erro);
});
test('backup: estado e registros são higienizados', () => {
  const e = C.novoEstado('Eu', AGORA);
  assert.deepEqual(C.validaEstado(JSON.parse(JSON.stringify(e)), AGORA), e);
  assert.equal(C.validaEstado({}, AGORA), null);
  const ruim = C.validaEstado({ ...e, moedas: 'muitas', itens: ['x:y', 'pele:cacau'], turma: [{}, 3] }, AGORA);
  assert.equal(ruim.moedas, 0); assert.deepEqual(ruim.itens, ['pele:caramelo', 'pele:cacau']); assert.deepEqual(ruim.turma, []);
  assert.equal(C.validaRegistro({ ...reg(0), tipo: 9 }, AGORA), null);
  assert.equal(C.validaRegistro({ ...reg(0), id: '"><script>' }, AGORA), null);
  assert.equal(C.validaRegistro({ ...reg(0), cor: 'azul' }, AGORA).cor, null);
});
