import { useState } from 'react';
import { BRISTOL, CORES_COCO, DORES, PONTOS, diaDe, limpaNome } from '../lib/core.js';
import { exporta } from '../lib/dados.js';
import { preparaFoto } from '../lib/foto.js';
import { Bristol } from './desenho';
import { Arquivo, aoEnviar, baixa } from './pecas';

const abre = el => el?.showModal();
export const Dialogo = ({ aoFechar, children }) => <dialog ref={abre} aria-labelledby="titulo-dialogo" onClose={aoFechar}>{children}</dialog>;

const Topo = ({ children }) => <header className="topo"><h2 id="titulo-dialogo">{children}</h2>
  <button type="button" className="redondo" onClick={ev => ev.currentTarget.closest('dialog').close()} aria-label="Fechar">✕</button></header>;

const Opcao = ({ children, ...props }) => <label><input type="radio" {...props} /><span>{children}</span></label>;

export function Registrar({ estado, roda, registra }) {
  const [foto, setFoto] = useState(null); // { blob, url } ou { erro: true }
  const [agora] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 16));
  const escolhe = arquivo => roda(async () => {
    try {
      const blob = await preparaFoto(arquivo);
      setFoto({ blob, url: URL.createObjectURL(blob) });
    } catch { setFoto({ erro: true }); }
  });
  const salva = d => roda(() => registra({
    ts: Math.min(Date.now(), new Date(d.get('quando')).getTime() || Date.now()), tipo: Number(d.get('tipo')),
    cor: d.get('cor'), dor: d.get('dor'), sangue: d.has('sangue'), nota: d.get('nota').trim(),
  }, foto?.blob));
  return <form onSubmit={aoEnviar(salva)}>
    <Topo>Como foi?</Topo>
    <fieldset className="tipos"><legend>Formato</legend>
      {BRISTOL.map(b => <Opcao key={b.tipo} name="tipo" value={b.tipo} required><Bristol tipo={b.tipo} /><b>{b.tipo}. {b.nome}</b><small>{b.desc}</small></Opcao>)}</fieldset>
    <fieldset><legend>Foto <small>(opcional, +{PONTOS.foto} pontos)</small></legend>
      <div id="previa">{foto?.erro ? <p className="erro">Não consegui abrir essa imagem. Tente outra, em JPG ou PNG.</p>
        : foto && <><img src={foto.url} onLoad={() => URL.revokeObjectURL(foto.url)} alt="Foto escolhida" /><button type="button" className="botao claro" onClick={() => setFoto(null)}>Remover</button></>}</div>
      <div className="dupla"><Arquivo accept="image/*" capture="environment" aoEscolher={escolhe}>📷 Tirar foto</Arquivo><Arquivo accept="image/*" aoEscolher={escolhe}>🖼️ Galeria</Arquivo></div>
      <p className="miudo">{estado.guardarFoto ? 'Fica só neste aparelho, sem localização, e aparece borrada no diário.' : 'Você escolheu não guardar fotos: ela vale os pontos e é descartada.'}</p></fieldset>
    <fieldset className="cores"><legend>Cor <small>(opcional, +{PONTOS.cor} pontos)</small></legend>
      {Object.entries(CORES_COCO).map(([k, c]) => <Opcao key={k} name="cor" value={k}><i className="bola" style={{ background: c.hex }} />{c.nome}</Opcao>)}</fieldset>
    <fieldset className="pilulas"><legend>Dor</legend>
      {Object.entries(DORES).map(([k, nome]) => <Opcao key={k} name="dor" value={k} defaultChecked={k === 'nenhuma'}>{nome}</Opcao>)}</fieldset>
    <label className="marca"><input type="checkbox" name="sangue" /><span>Vi sangue no cocô, no papel ou no vaso</span></label>
    <label>Quando<input type="datetime-local" name="quando" defaultValue={agora} max={agora} required /></label>
    <label>Observação<textarea name="nota" maxLength={280} rows={2} placeholder="Comida diferente, remédio, viagem…" /></label>
    <button className="botao grande fixo">Salvar registro</button>
  </form>;
}

export function Ajustes({ estado, roda, atualiza, restaura, apagaTudo, setDialogo }) {
  const troca = d => roda(async () => {
    const nome = limpaNome(d.get('nome'));
    if (nome) { await atualiza({ ...estado, nome }); setDialogo(null); }
  });
  return <>
    <Topo>Ajustes</Topo>
    <form onSubmit={aoEnviar(troca)}><label htmlFor="novo-nome">Nome do Poop</label>
      <div className="linha"><input id="novo-nome" name="nome" maxLength={16} required autoComplete="off" defaultValue={estado.nome} /><button className="botao">Trocar</button></div></form>
    <label className="marca"><input type="checkbox" checked={estado.guardarFoto} onChange={ev => { const guardarFoto = ev.target.checked; roda(() => atualiza({ ...estado, guardarFoto })); }} /><span>Guardar as fotos no diário</span></label>
    <h3>Seus dados</h3>
    <p>Tudo fica neste navegador. Limpar os dados do navegador, ou trocar de celular, apaga o diário: faça um backup de vez em quando. O arquivo leva suas anotações e fotos <strong>sem senha</strong>, então guarde num lugar seguro.</p>
    <div className="dupla"><button className="botao claro" onClick={() => roda(async () => baixa(await exporta(), `mypoop-backup-${diaDe(Date.now())}.json`))}>Baixar backup</button>
      <Arquivo accept="application/json,.json" aoEscolher={a => roda(() => restaura(a))}>Restaurar</Arquivo></div>
    <button className="botao perigo" onClick={() => roda(apagaTudo)}>Apagar tudo</button>
  </>;
}
