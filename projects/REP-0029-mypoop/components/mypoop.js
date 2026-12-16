'use client';
// Estado e ações do MyPoop. Regras em lib/core.js, armazenamento em lib/dados.js.
import { useEffect, useEffectEvent, useRef, useState, useTransition } from 'react';
import * as C from '../lib/core.js';
import * as D from '../lib/dados.js';
import { Ajustes, Dialogo, Registrar } from './dialogos';
import { Alerta, plural } from './pecas';
import { Aprender, Diario, Entrada, MeuPoop, Turma } from './telas';

const ABAS = {
  poop: ['Meu Poop', '🏠', MeuPoop], diario: ['Diário', '📅', Diario],
  aprender: ['Aprender', '📖', Aprender], turma: ['Turma', '👯', Turma],
};

export default function MyPoop() {
  const [estado, setEstado] = useState(); // undefined: abrindo; null: primeira visita
  const [registros, setRegistros] = useState([]);
  const [falhou, setFalhou] = useState(false);
  const [aba, setAba] = useState('poop');
  const [dialogo, setDialogo] = useState(null); // 'registrar', 'ajustes' ou a lista de avisos graves
  const [pulos, setPulos] = useState(0);
  const [ocupado, inicia] = useTransition(); // evita registro ou compra em dobro com toque duplo
  const balao = useRef(null), tempo = useRef(null);

  function recado(texto) {
    const el = balao.current;
    el.hidePopover();
    el.showPopover(); // camada do topo: aparece até por cima de um diálogo aberto
    el.textContent = texto;
    clearTimeout(tempo.current);
    tempo.current = setTimeout(() => { el.textContent = ''; el.hidePopover(); }, 3800);
  }
  function roda(acao) {
    if (ocupado) return;
    inicia(async () => {
      try { await acao(); } catch (e) { console.error(e); recado('Não consegui salvar. Veja se há espaço no aparelho e tente de novo.'); }
    });
  }
  const festeja = () => setPulos(n => n + 1);

  async function carrega() {
    const salvo = await D.leEstado(), lista = await D.leRegistros();
    const novo = salvo ? C.passaTempo(salvo, Date.now()) : null;
    setRegistros(lista); setEstado(novo);
    return novo;
  }
  async function atualiza(novo) { // grava antes de mostrar: a tela nunca promete o que não salvou
    await D.gravaEstado(novo);
    setEstado(novo);
  }
  async function aplica({ erro, estado: novo }, texto) {
    if (erro) return recado(erro);
    await atualiza(novo);
    if (texto) recado(texto);
    return true;
  }
  async function adicionaAmigo(amigo, eu = estado, pergunta = false) {
    const r = C.poeNaTurma(eu, amigo);
    if (pergunta && r.novo && !confirm(`Adicionar ${amigo.nome} à sua turma?`)) return;
    return aplica(r, r.novo ? `${amigo.nome} entrou na turma!` : `${amigo.nome} foi atualizado.`);
  }
  async function recebeAmigo(eu = estado) { // na primeira visita, o link espera no endereço até o Poop ter nome
    if (!eu || !location.hash.startsWith('#poop=')) return;
    const amigo = C.leCartao(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    if (!amigo) return recado('Esse link de Poop está incompleto.');
    setAba('turma');
    await adicionaAmigo(amigo, eu, true);
  }
  async function comeca(nome) {
    const novo = C.novoEstado(nome, Date.now());
    await atualiza(novo);
    navigator.storage?.persist?.().catch(() => {});
    await recebeAmigo(novo);
  }
  async function registra(dados, foto = null) {
    const agora = Date.now(), registro = { id: C.novoId(), ts: agora, cor: null, dor: 'nenhuma', sangue: false, nota: '', ...dados, temFoto: Boolean(foto) };
    const { ganho, estado: novo } = C.premia(C.passaTempo(estado, agora), C.pontosDe(registro), agora), { nivel } = C.nivelDe(novo.xp);
    registro.temFoto &&= estado.guardarFoto;
    const trocados = registros.filter(r => r.tipo === 0 && C.diaDe(r.ts) === C.diaDe(registro.ts)).map(r => r.id); // acabou indo
    const lista = [...registros.filter(r => !trocados.includes(r.id)), registro];
    await D.gravaRegistro(registro, registro.temFoto ? foto : null, novo, trocados);
    setEstado(novo); setRegistros(lista); setAba('poop'); festeja();
    recado(nivel > C.nivelDe(estado.xp).nivel ? `+${ganho} pontos. ${estado.nome} chegou ao nível ${nivel}! 🎉` : ganho ? `Anotado! +${ganho} pontos.` : 'Anotado! Você já ganhou todos os pontos de hoje.');
    const serios = C.avisos(lista, agora).filter(a => registro.tipo && a.grave && (a.id !== 'sangue' || registro.sangue || ['vermelho', 'preto'].includes(registro.cor)));
    setDialogo(serios.length ? serios : null);
  }
  async function apaga(id) {
    if (!confirm('Apagar este registro e a foto dele? Não dá para desfazer.')) return;
    await D.apagaRegistro(id);
    setRegistros(registros.filter(r => r.id !== id));
    recado('Registro apagado.');
  }
  async function restaura(arquivo) {
    if (estado && !confirm('Restaurar troca tudo o que está neste aparelho pelo conteúdo do backup. Continuar?')) return;
    let n;
    try { n = await D.importa(await arquivo.text()); } catch { return recado('Esse arquivo não é um backup do MyPoop. Nada foi trocado.'); }
    const eu = await carrega();
    setDialogo(null); recado(`Backup restaurado: ${plural(n, 'registro', 'registros')}.`);
    await recebeAmigo(eu);
  }
  async function apagaTudo() {
    if (!confirm('Apagar o Poop, o diário e todas as fotos deste aparelho? Não dá para desfazer.')) return;
    await D.apagaTudo();
    setEstado(null); setRegistros([]); setAba('poop'); setDialogo(null);
    recado('Tudo apagado.');
  }

  const abre = useEffectEvent(async () => {
    try { await D.abre(); await recebeAmigo(await carrega()); } catch (e) { console.error(e); setFalhou(true); }
  });
  const aoMudarLink = useEffectEvent(() => roda(() => recebeAmigo()));
  const aoVoltar = useEffectEvent(() => { if (!document.hidden && !dialogo && estado) roda(carrega); });
  useEffect(() => {
    const mudou = () => aoMudarLink(), voltou = () => aoVoltar();
    abre();
    addEventListener('hashchange', mudou);
    document.addEventListener('visibilitychange', voltou);
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('sw.js').catch(console.error);
    return () => { removeEventListener('hashchange', mudou); document.removeEventListener('visibilitychange', voltou); };
  }, []);

  const app = { estado, registros, pulos, roda, recado, atualiza, aplica, festeja, comeca, registra, apaga, restaura, apagaTudo, adicionaAmigo, setDialogo };
  const Tela = ABAS[aba][2];
  const botao = id => <button key={id} onClick={() => { setAba(id); scrollTo(0, 0); }} aria-current={aba === id ? 'page' : undefined}><span aria-hidden="true">{ABAS[id][1]}</span>{ABAS[id][0]}</button>;
  return <>
    <main>
      {falhou ? <p className="alerta grave"><strong>Não consegui abrir o armazenamento.</strong> O modo anônimo de alguns navegadores bloqueia isso. Tente numa janela normal.</p>
        : estado === undefined ? <p className="carregando">Abrindo o banheiro…</p>
        : estado ? <Tela {...app} /> : <Entrada {...app} />}
    </main>
    {estado && <nav id="menu" aria-label="Seções">
      {botao('poop')}{botao('diario')}
      <button className="mais" onClick={() => setDialogo('registrar')}><span aria-hidden="true">+</span>Registrar</button>
      {botao('aprender')}{botao('turma')}
    </nav>}
    {dialogo && <Dialogo key={String(dialogo)} aoFechar={() => setDialogo(null)}>
      {dialogo === 'registrar' ? <Registrar {...app} /> : dialogo === 'ajustes' ? <Ajustes {...app} /> : <>
        <h2 id="titulo-dialogo">Registro salvo. Antes de seguir:</h2>{dialogo.map(a => <Alerta key={a.id} {...a} />)}
        <button className="botao grande" onClick={() => setDialogo(null)}>Entendi</button></>}
    </Dialogo>}
    <div id="recado" ref={balao} popover="manual" role="status" aria-live="polite" />
  </>;
}
