// Telas do MyPoop. Regras em core.js, armazenamento em dados.js, desenhos em desenho.js.
import * as C from './core.js';
import * as D from './dados.js';
import { preparaFoto } from './foto.js';
import { bristol, cartaoPng, esc, miniItem, poop } from './desenho.js';

const $ = s => document.querySelector(s);
const tela = $('#tela'), menu = $('#menu');
let estado, registros = [], aba = 'poop', mes = null, diaAberto = null, grupoLoja = 'comida';
let amigoPendente = null, fotoNova = null, urlNova = null, urls = [];

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const hora = ts => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataLonga = dia => new Date(dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

let tempoRecado;
function recado(texto) {
  const el = $('#recado');
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover(); // camada do topo: aparece até por cima de um diálogo aberto
  el.textContent = texto;
  clearTimeout(tempoRecado);
  tempoRecado = setTimeout(() => { el.textContent = ''; el.hidePopover(); }, 3800);
}
async function atualiza(novo) { // grava antes de mostrar: a tela nunca promete o que não salvou
  await D.gravaEstado(novo);
  estado = novo;
}

// ---------- telas ----------
const ABAS = { poop: ['Meu Poop', '🏠'], diario: ['Diário', '📅'], aprender: ['Aprender', '📖'], turma: ['Turma', '👯'] };
const TELAS = { poop: telaPoop, diario: telaDiario, aprender: telaAprender, turma: telaTurma };

function desenha() {
  const foco = document.activeElement?.closest?.('#tela [data-acao], #menu [data-acao]');
  const chave = foco && `[data-acao="${foco.dataset.acao}"]` + (foco.dataset.v ? `[data-v="${CSS.escape(foco.dataset.v)}"]` : '');
  urls.forEach(URL.revokeObjectURL); urls = [];
  menu.hidden = !estado;
  document.body.dataset.aba = estado ? aba : 'entrada';
  if (!estado) { tela.innerHTML = telaEntrada(); return; }
  tela.innerHTML = TELAS[aba]();
  const botao = id => `<button data-acao="aba" data-v="${id}" ${aba === id ? 'aria-current="page"' : ''}><span aria-hidden="true">${ABAS[id][1]}</span>${ABAS[id][0]}</button>`;
  menu.innerHTML = botao('poop') + botao('diario')
    + '<button class="mais" data-acao="registrar"><span aria-hidden="true">+</span>Registrar</button>' + botao('aprender') + botao('turma');
  if (chave) document.querySelector(chave)?.focus({ preventScroll: true });
  if (aba === 'diario') carregaFotos();
}

function telaEntrada() {
  return `<section class="entrada">
    <div class="azulejo">${poop({ xp: 200, pele: 'caramelo' }, 'radiante')}</div>
    <h1>MyPoop</h1>
    <p>Anote como foi no banheiro, conheça melhor o seu corpo e cuide do seu Poop.</p>
    <form data-form="entrada">
      <label for="nome">Nome do seu Poop</label>
      <input id="nome" name="nome" maxlength="16" autocomplete="off" required placeholder="Ex.: Cocolino">
      <label class="marca"><input type="checkbox" name="aceito" required>
        <span>Concordo em guardar <strong>neste aparelho</strong> minhas anotações e fotos sobre cocô, que são dados de saúde. Posso apagar tudo quando quiser.</span></label>
      <p class="miudo">Nada é enviado para servidor nenhum. O MyPoop é educativo: não faz diagnóstico nem substitui consulta médica.</p>
      <button class="botao grande">Começar</button>
    </form>
    <label class="botao claro">Tenho um backup<input type="file" accept="application/json,.json" data-muda="importar" hidden></label>
  </section>`;
}

const barra = (nome, v, alerta = true) => `<div class="barra"><span>${nome}</span><div role="meter" aria-label="${nome}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}"><i style="width:${v}%" class="${alerta && v < 35 ? 'baixa' : ''}"></i></div></div>`;
const cartaoAviso = a => `<div class="alerta ${a.grave ? 'grave' : ''}"><strong>${a.titulo}</strong><p>${a.texto}</p></div>`;

function telaPoop() {
  const agora = Date.now(), humor = C.humorDe(estado), { nivel, resto, falta } = C.nivelDe(estado.xp);
  const hoje = registros.filter(r => C.diaDe(r.ts) === C.diaDe(agora)), seq = C.sequencia(registros, agora);
  const fala = humor === 'carente' ? 'Senti sua falta! Bora cuidar de mim?' : hoje.length ? 'Dia anotado. Obrigado!' : 'E aí, como foi hoje?';
  const grupos = { comida: 'Comida', pele: 'Cores', chapeu: 'Chapéus', oculos: 'Óculos' };
  return `<header class="topo"><h1>${esc(estado.nome)}</h1>
      <span class="moedas" aria-label="${plural(estado.moedas, 'moeda', 'moedas')}">🪙 ${estado.moedas}</span>
      <button class="redondo" data-acao="ajustes" aria-label="Ajustes e privacidade">⚙️</button></header>
    ${C.avisos(registros, agora).map(cartaoAviso).join('')}
    <section class="azulejo cena"><p class="fala">${fala}</p>
      <button class="bicho" data-acao="carinho" aria-label="Fazer carinho em ${esc(estado.nome)}">${poop(estado, humor)}</button></section>
    <section class="painel">
      <div class="nivel"><strong>Nível ${nivel}</strong><span>${C.faseDe(nivel).nome}</span><span class="dir">${seq ? `🔥 ${plural(seq, 'dia seguido', 'dias seguidos')}` : 'Anote hoje para começar'}</span></div>
      ${barra('Barriga', estado.barriga)}${barra('Ânimo', estado.animo)}${barra('Experiência', resto / falta * 100, false)}
    </section>
    ${hoje.length ? '' : `<section class="dupla"><button class="botao grande" data-acao="registrar">Registrar cocô</button>
      <button class="botao claro grande" data-acao="nao-fui">Hoje não rolou</button></section>
      <p class="miudo centro">Os dois valem pontos. Ir ou não ir todo dia é normal.</p>`}
    <section><h2>Lojinha</h2>
      <div class="fichas" role="group" aria-label="Seções da lojinha">${Object.entries(grupos).map(([g, n]) => `<button data-acao="grupo" data-v="${g}" aria-pressed="${g === grupoLoja}">${n}</button>`).join('')}</div>
      <div class="loja">${grupoLoja === 'comida' ? comidas() : itens(grupoLoja, nivel)}</div></section>`;
}
const comidas = () => Object.entries(C.COMIDAS).map(([k, c]) => `<button data-acao="comer" data-v="${k}"><span class="emoji" aria-hidden="true">${c.icone}</span><b>${c.nome}</b><small>🪙 ${c.preco}</small></button>`).join('');
const itens = (g, nivel) => Object.entries(C.LOJA[g]).map(([k, i]) => {
  const meu = estado.itens.includes(`${g}:${k}`), usando = estado[g] === k;
  const situacao = usando ? 'Usando' : meu ? 'Usar' : nivel < i.nivel ? `🔒 Nível ${i.nivel}` : `🪙 ${i.preco}`;
  return `<button data-acao="item" data-v="${g}:${k}" class="${usando ? 'usando' : ''}">${miniItem(g, k)}<b>${i.nome}</b><small>${situacao}</small></button>`;
}).join('');

function telaDiario() {
  const agora = Date.now(), hoje = C.diaDe(agora);
  mes ??= hoje.slice(0, 7); diaAberto ??= hoje;
  const [ano, m] = mes.split('-').map(Number), vazios = new Date(ano, m - 1, 1).getDay(), dias = new Date(ano, m, 0).getDate();
  const porDia = Map.groupBy ? Map.groupBy(registros, r => C.diaDe(r.ts)) : registros.reduce((mapa, r) => mapa.set(C.diaDe(r.ts), [...(mapa.get(C.diaDe(r.ts)) ?? []), r]), new Map());
  const celulas = Array.from({ length: dias }, (_, i) => {
    const dia = `${mes}-${String(i + 1).padStart(2, '0')}`, rs = porDia.get(dia) ?? [];
    const marcas = rs.slice(0, 3).map(r => `<i class="${r.tipo ? C.BRISTOL[r.tipo - 1].faixa : 'nao'}"></i>`).join('');
    const idas = rs.filter(r => r.tipo).length;
    return `<button data-acao="dia" data-v="${dia}" ${dia > hoje ? 'disabled' : ''} ${dia === hoje ? 'aria-current="date"' : ''} aria-pressed="${dia === diaAberto}" aria-label="${i + 1}, ${rs.length ? (idas ? plural(idas, 'registro', 'registros') : 'não fui') : 'sem registro'}">${i + 1}<span>${marcas}</span></button>`;
  }).join('');
  const r = C.resumo(registros, agora), maior = Math.max(1, ...r.tipos), doDia = (porDia.get(diaAberto) ?? []).toSorted((a, b) => b.ts - a.ts);
  return `<header class="topo"><h1>Diário</h1></header>
    ${C.avisos(registros, agora).map(cartaoAviso).join('')}
    <section class="painel">
      <div class="mes"><button class="redondo" data-acao="mes" data-v="-1" aria-label="Mês anterior">‹</button>
        <h2>${new Date(ano, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
        <button class="redondo" data-acao="mes" data-v="1" aria-label="Próximo mês" ${mes >= hoje.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="calendario">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<abbr aria-hidden="true">${d}</abbr>`).join('')}${'<span></span>'.repeat(vazios)}${celulas}</div>
      <p class="legenda">${Object.entries(C.FAIXAS).map(([k, n]) => `<span><i class="${k}"></i>${n}</span>`).join('')}<span><i class="nao"></i>Não fui</span></p>
    </section>
    <section><h2>${dataLonga(diaAberto)}</h2>${doDia.length ? `<ul class="lista">${doDia.map(itemDiario).join('')}</ul>` : '<p class="vazio">Nada anotado neste dia.</p>'}</section>
    <section class="painel"><h2>Últimos 30 dias</h2>
      <p>${plural(r.idas, 'ida', 'idas')} ao banheiro em ${plural(r.diasAnotados, 'dia anotado', 'dias anotados')}${r.porSemana === null ? '. A média semanal aparece depois de uma semana de uso.' : `, cerca de <strong>${r.porSemana.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} por semana</strong>.`}</p>
      ${r.idas ? `<div class="colunas">${C.BRISTOL.map(b => `<div><b>${r.tipos[b.tipo]}</b><i class="${b.faixa}" style="height:${r.tipos[b.tipo] / maior * 80 + 2}px"></i>${bristol(b.tipo)}<small>Tipo ${b.tipo}</small></div>`).join('')}</div>` : ''}
    </section>`;
}
function itemDiario(r) {
  const b = C.BRISTOL[r.tipo - 1];
  const detalhes = b ? [C.CORES_COCO[r.cor]?.nome, r.dor !== 'nenhuma' && `dor ${C.DORES[r.dor].toLowerCase()}`, r.sangue && 'com sangue'].filter(Boolean).join(' · ') : '';
  return `<li>${r.temFoto ? `<button class="foto" data-acao="foto" data-v="${r.id}" aria-label="Mostrar ou borrar a foto" aria-pressed="false"></button>` : b ? bristol(r.tipo, C.CORES_COCO[r.cor]?.hex) : '<span class="emoji" aria-hidden="true">🚽</span>'}
    <div><strong>${b ? `${b.nome} (tipo ${b.tipo})` : 'Não fui'}</strong><small>${hora(r.ts)}${detalhes ? ` · ${detalhes}` : ''}</small>${r.nota ? `<p>${esc(r.nota)}</p>` : ''}</div>
    <button class="redondo" data-acao="apagar" data-v="${r.id}" aria-label="Apagar registro das ${hora(r.ts)}">🗑️</button></li>`;
}
async function carregaFotos() {
  for (const alvo of document.querySelectorAll('.foto')) {
    const foto = await D.leFoto(alvo.dataset.v);
    if (!foto || !alvo.isConnected) continue;
    const img = new Image();
    img.alt = ''; img.src = URL.createObjectURL(foto);
    urls.push(img.src); alvo.replaceChildren(img);
  }
}

function telaAprender() {
  const fontes = [
    ['Escala de Bristol (Stanford Medicine)', 'https://pediatricsurgery.stanford.edu/Conditions/BowelManagement/bristol-stool-form-scale.html'],
    ['Escala de Bristol (NHS Hertfordshire)', 'https://www.hpft.nhs.uk/bowel-health/bristol-stool-chart/'],
    ['Prisão de ventre (NIDDK)', 'https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/symptoms-causes'],
    ['Diarreia (NIDDK)', 'https://www.niddk.nih.gov/health-information/digestive-diseases/diarrhea/symptoms-causes'],
    ['Sangramento (NHS)', 'https://www.nhs.uk/conditions/bleeding-from-the-bottom-rectal-bleeding/'],
    ['Mudanças no cocô (Cleveland Clinic)', 'https://my.clevelandclinic.org/health/articles/9663-stool-changes-what-do-they-mean-when-should-i-see-a-doctor'],
  ];
  const cores = { marrom: 'A cor mais comum.', verde: 'Costuma vir da comida, como folhas verdes, ou de suplemento de ferro.', amarelo: 'Uma vez ou outra pode ser da comida. Se continuar, vale uma consulta.', claro: 'Cor de argila que não volta ao normal é motivo para consulta.', vermelho: 'Pode ser beterraba ou tomate, mas também sangue. Na dúvida, procure atendimento.', preto: 'Pode ser ferro ou alcaçuz, mas também sangue de dentro do corpo. Procure atendimento com urgência.' };
  return `<header class="topo"><h1>Aprender</h1></header>
    <section class="alerta grave"><strong>Procure atendimento se tiver</strong>
      <ul><li>sangue, ou cocô preto ou vermelho-escuro</li><li>diarreia por mais de 2 dias, ou 6 ou mais idas num dia</li><li>dor forte ou constante, febre alta ou vômitos</li><li>sinais de desidratação, ou perda de peso sem motivo</li></ul>
      <p>Muito sangue, ou sangramento que não para: <a href="tel:192">ligue 192 (SAMU)</a>.</p></section>
    <section><h2>Os 7 tipos de cocô</h2><p>A escala de Bristol descreve o formato. Ela ajuda você a contar ao médico o que viu.</p>
      <ul class="lista">${C.BRISTOL.map(b => `<li>${bristol(b.tipo)}<div><strong>${b.tipo}. ${b.nome}</strong><small>${b.desc}</small></div><span class="etiqueta ${b.faixa}">${C.FAIXAS[b.faixa]}</span></li>`).join('')}</ul>
      <p class="miudo">As fontes divergem no tipo 5: algumas o consideram típico e outras, o começo de uma diarreia.</p></section>
    <section><h2>E a cor?</h2><ul class="lista">${Object.entries(cores).map(([k, t]) => `<li><i class="bola" style="background:${C.CORES_COCO[k].hex}"></i><div><strong>${C.CORES_COCO[k].nome}</strong><small>${t}</small></div></li>`).join('')}</ul></section>
    <section class="painel"><h2>Com que frequência?</h2><p>Cada corpo tem seu ritmo. Menos de 3 vezes por semana pode ser prisão de ventre. Cocô aguado 3 ou mais vezes por dia é diarreia. O que mais importa é notar o que mudou no <em>seu</em> normal.</p></section>
    <section><h2>De onde vem isso</h2><ul class="fontes">${fontes.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n} ↗</a></li>`).join('')}</ul>
      <p class="miudo">Conteúdo educativo, ainda sem revisão de um profissional de saúde. Não serve para diagnóstico.</p></section>`;
}

function telaTurma() {
  const eu = { ...estado, seq: C.sequencia(registros, Date.now()), eu: true };
  const todos = [eu, ...estado.turma].sort((a, b) => b.xp - a.xp);
  return `<header class="topo"><h1>Turma</h1></header>
    <section class="painel"><p>Mostre seu Poop e compare com os da galera. O link leva só o bichinho, o nível e os dias seguidos. <strong>Fotos e diário nunca vão junto.</strong></p>
      <div class="dupla"><button class="botao" data-acao="compartilhar">Mandar meu link</button><button class="botao claro" data-acao="imagem">Salvar imagem</button></div></section>
    <ol class="turma">${todos.map((p, i) => { const { nivel } = C.nivelDe(p.xp); return `<li class="${p.eu ? 'eu' : ''}"><span class="lugar">${i + 1}º</span>${poop(p, 'radiante')}<div><strong>${esc(p.nome)}${p.eu ? ' (você)' : ''}</strong><small>${C.faseDe(nivel).nome} · nível ${nivel}</small><small>🔥 ${plural(p.seq, 'dia seguido', 'dias seguidos')}${p.eu ? '' : ` · cartão de ${new Date(p.ts).toLocaleDateString('pt-BR')}`}</small></div>
      ${p.eu ? '' : `<button class="redondo" data-acao="tirar-amigo" data-v="${p.id}" aria-label="Tirar ${esc(p.nome)} da turma">✕</button>`}</li>`; }).join('')}</ol>
    ${estado.turma.length ? '' : '<p class="vazio">Só você por aqui. Mande seu link e peça o dos amigos.</p>'}
    <form class="painel" data-form="amigo"><label for="link">Recebeu um link?</label>
      <div class="linha"><input id="link" name="link" autocomplete="off" placeholder="Cole aqui" required><button class="botao">Adicionar</button></div>
      <p class="miudo">O cartão é um retrato do momento. Para atualizar, peça o link de novo.</p></form>`;
}

// ---------- registrar ----------
function abreRegistro() {
  soltaFoto();
  const agora = new Date(Date.now() - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
  const opcoes = (nome, pares, marcado) => pares.map(([v, rotulo]) => `<label><input type="radio" name="${nome}" value="${v}" ${v === marcado ? 'checked' : ''}><span>${rotulo}</span></label>`).join('');
  $('#registrar').innerHTML = `<form data-form="registro"><header class="topo"><h2 id="t-registrar">Como foi?</h2><button type="button" class="redondo" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <fieldset class="tipos"><legend>Formato</legend>${C.BRISTOL.map(b => `<label><input type="radio" name="tipo" value="${b.tipo}" required><span>${bristol(b.tipo)}<b>${b.tipo}. ${b.nome}</b><small>${b.desc}</small></span></label>`).join('')}</fieldset>
    <fieldset><legend>Foto <small>(opcional, +${C.PONTOS.foto} pontos)</small></legend><div id="previa"></div>
      <div class="dupla"><label class="botao claro">📷 Tirar foto<input type="file" accept="image/*" capture="environment" data-muda="foto"></label><label class="botao claro">🖼️ Galeria<input type="file" accept="image/*" data-muda="foto"></label></div>
      <p class="miudo">${estado.guardarFoto ? 'Fica só neste aparelho, sem localização, e aparece borrada no diário.' : 'Você escolheu não guardar fotos: ela vale os pontos e é descartada.'}</p></fieldset>
    <fieldset class="cores"><legend>Cor <small>(opcional, +${C.PONTOS.cor} pontos)</small></legend>${opcoes('cor', Object.entries(C.CORES_COCO).map(([k, c]) => [k, `<i class="bola" style="background:${c.hex}"></i>${c.nome}`]))}</fieldset>
    <fieldset class="pilulas"><legend>Dor</legend>${opcoes('dor', Object.entries(C.DORES), 'nenhuma')}</fieldset>
    <label class="marca"><input type="checkbox" name="sangue"><span>Vi sangue no cocô, no papel ou no vaso</span></label>
    <label>Quando<input type="datetime-local" name="quando" value="${agora}" max="${agora}" required></label>
    <label>Observação<textarea name="nota" maxlength="280" rows="2" placeholder="Comida diferente, remédio, viagem…"></textarea></label>
    <button class="botao grande fixo">Salvar registro</button></form>`;
  $('#registrar').showModal();
}
function soltaFoto() {
  if (urlNova) URL.revokeObjectURL(urlNova);
  fotoNova = urlNova = null;
}
async function escolheFoto(arquivo) {
  soltaFoto();
  try {
    fotoNova = await preparaFoto(arquivo);
    urlNova = URL.createObjectURL(fotoNova);
    $('#previa').innerHTML = `<img src="${urlNova}" alt="Foto escolhida"><button type="button" class="botao claro" data-acao="tirar-foto">Remover</button>`;
  } catch {
    $('#previa').innerHTML = '<p class="erro">Não consegui abrir essa imagem. Tente outra, em JPG ou PNG.</p>';
  }
}
async function salvaRegistro(dados) {
  const agora = Date.now(), ts = Math.min(agora, new Date(dados.get('quando')).getTime() || agora);
  const registro = { id: C.novoId(), ts, tipo: Number(dados.get('tipo')), cor: dados.get('cor'), dor: dados.get('dor') ?? 'nenhuma', sangue: dados.has('sangue'), nota: dados.get('nota').trim(), temFoto: Boolean(fotoNova) };
  const pontos = C.pontosDe(registro);
  registro.temFoto &&= estado.guardarFoto;
  const trocados = registros.filter(r => r.tipo === 0 && C.diaDe(r.ts) === C.diaDe(ts)).map(r => r.id); // acabou indo
  await guarda(registro, registro.temFoto ? fotoNova : null, pontos, trocados);
  $('#registrar').close();
  const serio = C.avisos(registros, agora).filter(a => a.grave && (a.id !== 'sangue' || registro.sangue || ['vermelho', 'preto'].includes(registro.cor)));
  if (serio.length) {
    $('#aviso').innerHTML = `<h2 id="t-aviso">Registro salvo. Antes de seguir:</h2>${serio.map(cartaoAviso).join('')}<button class="botao grande" data-acao="fechar">Entendi</button>`;
    $('#aviso').showModal();
  }
}
async function guarda(registro, foto, pontos, trocados = []) {
  const { ganho, estado: novo } = C.premia(C.passaTempo(estado, Date.now()), pontos, Date.now()), antes = C.nivelDe(estado.xp).nivel;
  await D.gravaRegistro(registro, foto, novo, trocados);
  estado = novo;
  registros = [...registros.filter(r => !trocados.includes(r.id)), registro];
  aba = 'poop'; diaAberto = mes = null;
  desenha(); festeja();
  const { nivel } = C.nivelDe(novo.xp);
  recado(nivel > antes ? `+${ganho} pontos. ${estado.nome} chegou ao nível ${nivel}! 🎉` : ganho ? `Anotado! +${ganho} pontos.` : 'Anotado! Você já ganhou todos os pontos de hoje.');
}
function festeja() {
  const bicho = $('.bicho');
  bicho?.classList.remove('feliz');
  void bicho?.offsetWidth;
  bicho?.classList.add('feliz');
}

// ---------- ajustes ----------
function abreAjustes() {
  $('#ajustes').innerHTML = `<header class="topo"><h2 id="t-ajustes">Ajustes</h2><button class="redondo" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <form data-form="nome"><label for="novo-nome">Nome do Poop</label><div class="linha"><input id="novo-nome" name="nome" maxlength="16" required autocomplete="off" value="${esc(estado.nome)}"><button class="botao">Trocar</button></div></form>
    <label class="marca"><input type="checkbox" data-muda="guardar-foto" ${estado.guardarFoto ? 'checked' : ''}><span>Guardar as fotos no diário</span></label>
    <h3>Seus dados</h3><p>Tudo fica neste navegador. Limpar os dados do navegador, ou trocar de celular, apaga o diário: faça um backup de vez em quando. O arquivo leva suas anotações e fotos <strong>sem senha</strong>, então guarde num lugar seguro.</p>
    <div class="dupla"><button class="botao claro" data-acao="exportar">Baixar backup</button><label class="botao claro">Restaurar<input type="file" accept="application/json,.json" data-muda="importar"></label></div>
    <button class="botao perigo" data-acao="apagar-tudo">Apagar tudo</button>`;
  $('#ajustes').showModal();
}
function baixa(blob, nome) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10e3);
}
const meuLink = () => `${location.origin}${location.pathname}#poop=${C.criaCartao(estado, registros, Date.now())}`;

// ---------- ações ----------
async function aplica(resultado, texto) {
  if (resultado.erro) return recado(resultado.erro);
  await atualiza(resultado.estado);
  desenha();
  if (texto) recado(texto);
}
const ACOES = {
  aba: v => { aba = v; desenha(); scrollTo(0, 0); },
  grupo: v => { grupoLoja = v; desenha(); },
  registrar: abreRegistro,
  ajustes: abreAjustes,
  fechar: (_, el) => el.closest('dialog').close(),
  async 'nao-fui'() {
    if (registros.some(r => C.diaDe(r.ts) === C.diaDe(Date.now()))) return desenha();
    await guarda({ id: C.novoId(), ts: Date.now(), tipo: 0, cor: null, dor: 'nenhuma', sangue: false, nota: '', temFoto: false }, null, C.PONTOS.naoFui);
  },
  async carinho() { await atualiza(C.fazCarinho(C.passaTempo(estado, Date.now()), Date.now())); desenha(); festeja(); },
  async comer(v) { const r = C.alimenta(C.passaTempo(estado, Date.now()), v); await aplica(r, `${estado.nome} adorou!`); if (!r.erro) festeja(); },
  async item(v) { const r = C.usaItem(estado, ...v.split(':')); await aplica(r, r.comprou && 'Ficou ótimo!'); },
  mes: v => { const [a, m] = mes.split('-').map(Number); mes = C.diaDe(new Date(a, m - 1 + Number(v), 1, 12).getTime()).slice(0, 7); desenha(); },
  dia: v => { diaAberto = v; desenha(); },
  foto: (_, el) => el.setAttribute('aria-pressed', String(el.classList.toggle('nitida'))),
  async apagar(id) {
    if (!confirm('Apagar este registro e a foto dele? Não dá para desfazer.')) return;
    await D.apagaRegistro(id);
    registros = registros.filter(r => r.id !== id);
    desenha(); recado('Registro apagado.');
  },
  'tirar-foto': () => { soltaFoto(); $('#previa').replaceChildren(); },
  async compartilhar() {
    const url = meuLink();
    if (navigator.share) {
      try { await navigator.share({ title: 'MyPoop', text: `Conheça ${estado.nome}, meu Poop!`, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); recado('Link copiado. Agora é só mandar no grupo.'); } catch { prompt('Copie o link:', url); }
  },
  async imagem() { baixa(await cartaoPng(estado, C.sequencia(registros, Date.now())), 'meu-poop.png'); },
  async 'tirar-amigo'(id) {
    const a = estado.turma.find(x => x.id === id);
    if (a && confirm(`Tirar ${a.nome} da turma?`)) await aplica({ estado: { ...estado, turma: estado.turma.filter(x => x.id !== id) } });
  },
  async exportar() { baixa(await D.exporta(), `mypoop-backup-${C.diaDe(Date.now())}.json`); },
  async 'apagar-tudo'() {
    if (!confirm('Apagar o Poop, o diário e todas as fotos deste aparelho? Não dá para desfazer.')) return;
    await D.apagaTudo();
    estado = undefined; registros = []; aba = 'poop'; mes = diaAberto = null;
    $('#ajustes').close(); desenha(); recado('Tudo apagado.');
  },
};
const FORMS = {
  async entrada(d) {
    await atualiza(C.novoEstado(d.get('nome'), Date.now()));
    navigator.storage?.persist?.().catch(() => {});
    desenha(); await recebeAmigo();
  },
  registro: salvaRegistro,
  async amigo(d) {
    const amigo = C.leCartao(d.get('link'));
    if (!amigo) return recado('Esse link não é de um Poop. Confira se copiou inteiro.');
    const r = C.poeNaTurma(estado, amigo);
    await aplica(r, r.novo ? `${amigo.nome} entrou na turma!` : `${amigo.nome} foi atualizado.`);
  },
  async nome(d) { const nome = C.limpaNome(d.get('nome')); if (nome) { await atualiza({ ...estado, nome }); $('#ajustes').close(); desenha(); } },
};
const MUDANCAS = {
  foto: el => el.files[0] && escolheFoto(el.files[0]),
  'guardar-foto': el => atualiza({ ...estado, guardarFoto: el.checked }),
  async importar(el) {
    const arquivo = el.files[0];
    el.value = '';
    if (!arquivo || (estado && !confirm('Restaurar troca tudo o que está neste aparelho pelo conteúdo do backup. Continuar?'))) return;
    let n;
    try { n = await D.importa(await arquivo.text()); } catch { return recado('Esse arquivo não é um backup do MyPoop. Nada foi trocado.'); }
    await carrega();
    $('#ajustes').close(); desenha(); recado(`Backup restaurado: ${plural(n, 'registro', 'registros')}.`);
  },
};
async function recebeAmigo() {
  const codigo = location.hash.startsWith('#poop=') && location.hash;
  if (codigo) { amigoPendente = C.leCartao(codigo); history.replaceState(null, '', location.pathname + location.search); if (!amigoPendente) recado('Esse link de Poop está incompleto.'); }
  if (!amigoPendente || !estado) return;
  const amigo = amigoPendente; amigoPendente = null; aba = 'turma';
  const r = C.poeNaTurma(estado, amigo);
  desenha();
  if (r.erro) return recado(r.erro);
  if (!r.novo || confirm(`Adicionar ${amigo.nome} à sua turma?`)) await aplica(r, r.novo ? `${amigo.nome} entrou na turma!` : `${amigo.nome} foi atualizado.`);
}

let ocupado = false; // evita registro ou compra em dobro com toque duplo
async function roda(fn) {
  if (ocupado) return;
  ocupado = true;
  try { await fn(); } catch (e) { console.error(e); recado('Não consegui salvar. Veja se há espaço no aparelho e tente de novo.'); } finally { ocupado = false; }
}
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-acao]');
  if (el) roda(() => ACOES[el.dataset.acao](el.dataset.v, el));
});
document.addEventListener('submit', ev => { ev.preventDefault(); roda(() => FORMS[ev.target.dataset.form](new FormData(ev.target))); });
document.addEventListener('change', ev => { const el = ev.target.closest('[data-muda]'); if (el) roda(() => MUDANCAS[el.dataset.muda](el)); });
$('#registrar').addEventListener('close', () => { soltaFoto(); $('#registrar').replaceChildren(); });
addEventListener('hashchange', () => roda(recebeAmigo));
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]') && estado) roda(async () => { await carrega(); desenha(); }); });

async function carrega() {
  estado = await D.leEstado(); registros = await D.leRegistros();
  if (estado) estado = C.passaTempo(estado, Date.now());
}
try {
  await D.abre();
  await carrega();
  desenha();
  await recebeAmigo();
} catch (e) {
  console.error(e);
  tela.innerHTML = '<p class="alerta grave"><strong>Não consegui abrir o armazenamento.</strong> O modo anônimo de alguns navegadores bloqueia isso. Tente numa janela normal.</p>';
}
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(console.error);
