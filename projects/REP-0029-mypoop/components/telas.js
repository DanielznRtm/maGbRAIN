import { useEffect, useState } from 'react';
import * as C from '../lib/core.js';
import { leFoto } from '../lib/dados.js';
import { Bristol, MiniItem, Poop, cartaoPng } from './desenho';
import { Alerta, Arquivo, aoEnviar, baixa, plural } from './pecas';

const hora = ts => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataLonga = dia => new Date(dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const Avisos = ({ registros }) => C.avisos(registros, Date.now()).map(a => <Alerta key={a.id} {...a} />);

export function Entrada({ roda, comeca, restaura }) {
  return <section className="entrada">
    <div className="azulejo"><Poop de={{ xp: 200, pele: 'caramelo' }} humor="radiante" /></div>
    <h1>MyPoop</h1>
    <p>Anote como foi no banheiro, conheça melhor o seu corpo e cuide do seu Poop.</p>
    <form onSubmit={aoEnviar(d => roda(() => comeca(d.get('nome'))))}>
      <label htmlFor="nome">Nome do seu Poop</label>
      <input id="nome" name="nome" maxLength={16} autoComplete="off" required placeholder="Ex.: Cocolino" />
      <label className="marca"><input type="checkbox" required />
        <span>Concordo em guardar <strong>neste aparelho</strong> minhas anotações e fotos sobre cocô, que são dados de saúde. Posso apagar tudo quando quiser.</span></label>
      <p className="miudo">Nada é enviado para servidor nenhum. O MyPoop é educativo: não faz diagnóstico nem substitui consulta médica.</p>
      <button className="botao grande">Começar</button>
    </form>
    <Arquivo accept="application/json,.json" aoEscolher={a => roda(() => restaura(a))}>Tenho um backup</Arquivo>
  </section>;
}

const Barra = ({ nome, v, alerta = true }) => <div className="barra"><span>{nome}</span>
  <div role="meter" aria-label={nome} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)}><i style={{ width: `${v}%` }} className={alerta && v < 35 ? 'baixa' : ''} /></div></div>;

export function MeuPoop({ estado, registros, pulos, roda, atualiza, aplica, festeja, registra, setDialogo }) {
  const [grupo, setGrupo] = useState('comida');
  const agora = Date.now(), humor = C.humorDe(estado), { nivel, resto, falta } = C.nivelDe(estado.xp), seq = C.sequencia(registros, agora);
  const anotou = registros.some(r => C.diaDe(r.ts) === C.diaDe(agora));
  const carinho = () => roda(async () => { await atualiza(C.fazCarinho(C.passaTempo(estado, Date.now()), Date.now())); festeja(); });
  const come = k => roda(async () => { if (await aplica(C.alimenta(C.passaTempo(estado, Date.now()), k), `${estado.nome} adorou!`)) festeja(); });
  const usa = k => roda(() => { const r = C.usaItem(estado, grupo, k); return aplica(r, r.comprou && 'Ficou ótimo!'); });
  return <>
    <header className="topo"><h1>{estado.nome}</h1>
      <span className="moedas" aria-label={plural(estado.moedas, 'moeda', 'moedas')}>🪙 {estado.moedas}</span>
      <button className="redondo" onClick={() => setDialogo('ajustes')} aria-label="Ajustes e privacidade">⚙️</button></header>
    <Avisos registros={registros} />
    <section className="azulejo cena"><p className="fala">{humor === 'carente' ? 'Senti sua falta! Bora cuidar de mim?' : anotou ? 'Dia anotado. Obrigado!' : 'E aí, como foi hoje?'}</p>
      <button className="bicho" onClick={carinho} aria-label={`Fazer carinho em ${estado.nome}`}><Poop key={pulos} de={estado} humor={humor} feliz={pulos > 0} /></button></section>
    <section className="painel">
      <div className="nivel"><strong>Nível {nivel}</strong><span>{C.faseDe(nivel).nome}</span><span className="dir">{seq ? `🔥 ${plural(seq, 'dia seguido', 'dias seguidos')}` : 'Anote hoje para começar'}</span></div>
      <Barra nome="Barriga" v={estado.barriga} /><Barra nome="Ânimo" v={estado.animo} /><Barra nome="Experiência" v={resto / falta * 100} alerta={false} />
    </section>
    {!anotou && <><section className="dupla"><button className="botao grande" onClick={() => setDialogo('registrar')}>Registrar cocô</button>
      <button className="botao claro grande" onClick={() => roda(() => registra({ tipo: 0 }))}>Hoje não rolou</button></section>
      <p className="miudo centro">Os dois valem pontos. Ir ou não ir todo dia é normal.</p></>}
    <section><h2>Lojinha</h2>
      <div className="fichas" role="group" aria-label="Seções da lojinha">
        {Object.entries({ comida: 'Comida', pele: 'Cores', chapeu: 'Chapéus', oculos: 'Óculos' }).map(([g, n]) => <button key={g} onClick={() => setGrupo(g)} aria-pressed={g === grupo}>{n}</button>)}</div>
      <div className="loja">{grupo === 'comida'
        ? Object.entries(C.COMIDAS).map(([k, c]) => <button key={k} onClick={() => come(k)}><span className="emoji" aria-hidden="true">{c.icone}</span><b>{c.nome}</b><small>🪙 {c.preco}</small></button>)
        : Object.entries(C.LOJA[grupo]).map(([k, i]) => {
          const usando = estado[grupo] === k;
          return <button key={k} onClick={() => usa(k)} className={usando ? 'usando' : ''}><MiniItem grupo={grupo} chave={k} /><b>{i.nome}</b>
            <small>{usando ? 'Usando' : estado.itens.includes(`${grupo}:${k}`) ? 'Usar' : nivel < i.nivel ? `🔒 Nível ${i.nivel}` : `🪙 ${i.preco}`}</small></button>;
        })}</div></section>
  </>;
}

export function Diario({ registros, roda, apaga }) {
  const agora = Date.now(), hoje = C.diaDe(agora);
  const [mes, setMes] = useState(hoje.slice(0, 7)), [aberto, setAberto] = useState(hoje);
  const [ano, m] = mes.split('-').map(Number), r = C.resumo(registros, agora), maior = Math.max(1, ...r.tipos);
  const doDia = dia => registros.filter(x => C.diaDe(x.ts) === dia).sort((a, b) => b.ts - a.ts);
  const muda = n => setMes(C.diaDe(new Date(ano, m - 1 + n, 1, 12).getTime()).slice(0, 7));
  return <>
    <header className="topo"><h1>Diário</h1></header>
    <Avisos registros={registros} />
    <section className="painel">
      <div className="mes"><button className="redondo" onClick={() => muda(-1)} aria-label="Mês anterior">‹</button>
        <h2>{new Date(ano, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
        <button className="redondo" onClick={() => muda(1)} aria-label="Próximo mês" disabled={mes >= hoje.slice(0, 7)}>›</button></div>
      <div className="calendario">{[...'DSTQQSS'].map((d, i) => <abbr key={i} aria-hidden="true">{d}</abbr>)}
        {Array.from({ length: new Date(ano, m - 1, 1).getDay() }, (_, i) => <span key={i} />)}
        {Array.from({ length: new Date(ano, m, 0).getDate() }, (_, i) => {
          const dia = `${mes}-${String(i + 1).padStart(2, '0')}`, rs = doDia(dia).reverse(), idas = rs.filter(x => x.tipo).length;
          return <button key={dia} onClick={() => setAberto(dia)} disabled={dia > hoje} aria-current={dia === hoje ? 'date' : undefined} aria-pressed={dia === aberto}
            aria-label={`${i + 1}, ${idas ? plural(idas, 'registro', 'registros') : rs.length ? 'não fui' : 'sem registro'}`}>{i + 1}
            <span>{rs.slice(0, 3).map(x => <i key={x.id} className={x.tipo ? C.BRISTOL[x.tipo - 1].faixa : 'nao'} />)}</span></button>;
        })}</div>
      <p className="legenda">{Object.entries({ ...C.FAIXAS, nao: 'Não fui' }).map(([k, n]) => <span key={k}><i className={k} />{n}</span>)}</p>
    </section>
    <section><h2>{dataLonga(aberto)}</h2>{doDia(aberto).length
      ? <ul className="lista">{doDia(aberto).map(x => <Registro key={x.id} r={x} aoApagar={() => roda(() => apaga(x.id))} />)}</ul>
      : <p className="vazio">Nada anotado neste dia.</p>}</section>
    <section className="painel"><h2>Últimos 30 dias</h2>
      <p>{plural(r.idas, 'ida', 'idas')} ao banheiro em {plural(r.diasAnotados, 'dia anotado', 'dias anotados')}{r.porSemana === null ? '. A média semanal aparece depois de uma semana de uso.'
        : <>, cerca de <strong>{r.porSemana.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} por semana</strong>.</>}</p>
      {r.idas > 0 && <div className="colunas">{C.BRISTOL.map(({ tipo, faixa }) => <div key={tipo}><b>{r.tipos[tipo]}</b><i className={faixa} style={{ height: r.tipos[tipo] / maior * 80 + 2 }} /><Bristol tipo={tipo} /><small>Tipo {tipo}</small></div>)}</div>}
    </section>
  </>;
}
function Registro({ r, aoApagar }) {
  const b = C.BRISTOL[r.tipo - 1], cor = C.CORES_COCO[r.cor];
  const detalhes = b ? [hora(r.ts), cor?.nome, r.dor !== 'nenhuma' && `dor ${C.DORES[r.dor].toLowerCase()}`, r.sangue && 'com sangue'] : [hora(r.ts)];
  return <li>{r.temFoto ? <Foto id={r.id} /> : b ? <Bristol tipo={r.tipo} cor={cor?.hex} /> : <span className="emoji" aria-hidden="true">🚽</span>}
    <div><strong>{b ? `${b.nome} (tipo ${b.tipo})` : 'Não fui'}</strong><small>{detalhes.filter(Boolean).join(' · ')}</small>{r.nota && <p>{r.nota}</p>}</div>
    <button className="redondo" onClick={aoApagar} aria-label={`Apagar registro das ${hora(r.ts)}`}>🗑️</button></li>;
}
function Foto({ id }) {
  const [url, setUrl] = useState(), [nitida, setNitida] = useState(false);
  useEffect(() => { leFoto(id).then(foto => foto && setUrl(URL.createObjectURL(foto))); }, [id]);
  return <button className={`foto ${nitida ? 'nitida' : ''}`} onClick={() => setNitida(!nitida)} aria-label="Mostrar ou borrar a foto" aria-pressed={nitida}>
    {url && <img src={url} alt="" onLoad={() => URL.revokeObjectURL(url)} />}</button>;
}

const CORES = {
  marrom: 'A cor mais comum.', verde: 'Costuma vir da comida, como folhas verdes, ou de suplemento de ferro.', amarelo: 'Uma vez ou outra pode ser da comida. Se continuar, vale uma consulta.',
  claro: 'Cor de argila que não volta ao normal é motivo para consulta.', vermelho: 'Pode ser beterraba ou tomate, mas também sangue. Na dúvida, procure atendimento.',
  preto: 'Pode ser ferro ou alcaçuz, mas também sangue de dentro do corpo. Procure atendimento com urgência.',
};
const FONTES = {
  'Escala de Bristol (Stanford Medicine)': 'https://pediatricsurgery.stanford.edu/Conditions/BowelManagement/bristol-stool-form-scale.html',
  'Escala de Bristol (NHS Hertfordshire)': 'https://www.hpft.nhs.uk/bowel-health/bristol-stool-chart/',
  'Prisão de ventre (NIDDK)': 'https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/symptoms-causes',
  'Diarreia (NIDDK)': 'https://www.niddk.nih.gov/health-information/digestive-diseases/diarrhea/symptoms-causes',
  'Sangramento (NHS)': 'https://www.nhs.uk/conditions/bleeding-from-the-bottom-rectal-bleeding/',
  'Mudanças no cocô (Cleveland Clinic)': 'https://my.clevelandclinic.org/health/articles/9663-stool-changes-what-do-they-mean-when-should-i-see-a-doctor',
};
export function Aprender() {
  return <>
    <header className="topo"><h1>Aprender</h1></header>
    <section className="alerta grave"><strong>Procure atendimento se tiver</strong>
      <ul><li>sangue, ou cocô preto ou vermelho-escuro</li><li>diarreia por mais de 2 dias, ou 6 ou mais idas num dia</li><li>dor forte ou constante, febre alta ou vômitos</li><li>sinais de desidratação, ou perda de peso sem motivo</li></ul>
      <p>Muito sangue, ou sangramento que não para: <a href="tel:192">ligue 192 (SAMU)</a>.</p></section>
    <section><h2>Os 7 tipos de cocô</h2><p>A escala de Bristol descreve o formato. Ela ajuda você a contar ao médico o que viu.</p>
      <ul className="lista">{C.BRISTOL.map(b => <li key={b.tipo}><Bristol tipo={b.tipo} /><div><strong>{b.tipo}. {b.nome}</strong><small>{b.desc}</small></div><span className={`etiqueta ${b.faixa}`}>{C.FAIXAS[b.faixa]}</span></li>)}</ul>
      <p className="miudo">As fontes divergem no tipo 5: algumas o consideram típico e outras, o começo de uma diarreia.</p></section>
    <section><h2>E a cor?</h2><ul className="lista">{Object.entries(CORES).map(([k, texto]) => <li key={k}><i className="bola" style={{ background: C.CORES_COCO[k].hex }} /><div><strong>{C.CORES_COCO[k].nome}</strong><small>{texto}</small></div></li>)}</ul></section>
    <section className="painel"><h2>Com que frequência?</h2><p>Cada corpo tem seu ritmo. Menos de 3 vezes por semana pode ser prisão de ventre. Cocô aguado 3 ou mais vezes por dia é diarreia. O que mais importa é notar o que mudou no <em>seu</em> normal.</p></section>
    <section><h2>De onde vem isso</h2><ul className="fontes">{Object.entries(FONTES).map(([nome, url]) => <li key={url}><a href={url} target="_blank" rel="noopener">{nome} ↗</a></li>)}</ul>
      <p className="miudo">Conteúdo educativo, ainda sem revisão de um profissional de saúde. Não serve para diagnóstico.</p></section>
  </>;
}

export function Turma({ estado, registros, roda, recado, aplica, adicionaAmigo }) {
  const seq = C.sequencia(registros, Date.now());
  const todos = [{ ...estado, seq, eu: true }, ...estado.turma].sort((a, b) => b.xp - a.xp);
  async function compartilha() {
    const url = `${location.origin}${location.pathname}#poop=${C.criaCartao(estado, registros, Date.now())}`;
    if (navigator.share) {
      try { return await navigator.share({ title: 'MyPoop', text: `Conheça ${estado.nome}, meu Poop!`, url }); } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); recado('Link copiado. Agora é só mandar no grupo.'); } catch { prompt('Copie o link:', url); }
  }
  async function adiciona(d, form) {
    const amigo = C.leCartao(d.get('link'));
    if (!amigo) return recado('Esse link não é de um Poop. Confira se copiou inteiro.');
    if (await adicionaAmigo(amigo)) form.reset();
  }
  async function tira({ id, nome }) {
    if (confirm(`Tirar ${nome} da turma?`)) await aplica({ estado: { ...estado, turma: estado.turma.filter(a => a.id !== id) } });
  }
  return <>
    <header className="topo"><h1>Turma</h1></header>
    <section className="painel"><p>Mostre seu Poop e compare com os da galera. O link leva só o bichinho, o nível e os dias seguidos. <strong>Fotos e diário nunca vão junto.</strong></p>
      <div className="dupla"><button className="botao" onClick={() => roda(compartilha)}>Mandar meu link</button><button className="botao claro" onClick={() => roda(async () => baixa(await cartaoPng(estado, seq), 'meu-poop.png'))}>Salvar imagem</button></div></section>
    <ol className="turma">{todos.map((p, i) => {
      const { nivel } = C.nivelDe(p.xp);
      return <li key={p.id} className={p.eu ? 'eu' : ''}><span className="lugar">{i + 1}º</span><Poop de={p} humor="radiante" />
        <div><strong>{p.nome}{p.eu && ' (você)'}</strong><small>{C.faseDe(nivel).nome} · nível {nivel}</small><small>🔥 {plural(p.seq, 'dia seguido', 'dias seguidos')}{!p.eu && ` · cartão de ${new Date(p.ts).toLocaleDateString('pt-BR')}`}</small></div>
        {!p.eu && <button className="redondo" onClick={() => roda(() => tira(p))} aria-label={`Tirar ${p.nome} da turma`}>✕</button>}</li>;
    })}</ol>
    {!estado.turma.length && <p className="vazio">Só você por aqui. Mande seu link e peça o dos amigos.</p>}
    <form className="painel" onSubmit={aoEnviar((d, form) => roda(() => adiciona(d, form)))}><label htmlFor="link">Recebeu um link?</label>
      <div className="linha"><input id="link" name="link" autoComplete="off" placeholder="Cole aqui" required /><button className="botao">Adicionar</button></div>
      <p className="miudo">O cartão é um retrato do momento. Para atualizar, peça o link de novo.</p></form>
  </>;
}
