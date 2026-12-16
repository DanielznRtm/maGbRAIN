// Tudo fica no IndexedDB deste aparelho. No Android, só este arquivo e foto.js devem precisar de troca.
import { validaEstado, validaRegistro } from './core.js';

let banco;
const espera = req => new Promise((ok, erro) => { req.onsuccess = () => ok(req.result); req.onerror = () => erro(req.error); });

export async function abre() {
  const req = indexedDB.open('mypoop', 1);
  req.onupgradeneeded = () => {
    req.result.createObjectStore('geral');
    req.result.createObjectStore('registros', { keyPath: 'id' });
    req.result.createObjectStore('fotos');
  };
  banco = await espera(req);
  banco.onversionchange = () => banco.close();
}
function grava(acao) { // ou grava tudo, ou nada
  return new Promise((ok, erro) => {
    const t = banco.transaction(['geral', 'registros', 'fotos'], 'readwrite');
    t.oncomplete = () => ok();
    t.onabort = t.onerror = () => erro(t.error ?? new Error('gravação cancelada'));
    acao(n => t.objectStore(n));
  });
}
const le = (loja, metodo, ...args) => espera(banco.transaction(loja).objectStore(loja)[metodo](...args));

export const leEstado = () => le('geral', 'get', 'estado');
export const leRegistros = () => le('registros', 'getAll');
export const leFoto = id => le('fotos', 'get', id);
export const gravaEstado = estado => grava(l => l('geral').put(estado, 'estado'));
export const gravaRegistro = (registro, foto, estado, apagarIds = []) => grava(l => {
  apagarIds.forEach(id => { l('registros').delete(id); l('fotos').delete(id); });
  l('registros').put(registro);
  if (foto) l('fotos').put(foto, registro.id);
  l('geral').put(estado, 'estado');
});
export const apagaRegistro = id => grava(l => { l('registros').delete(id); l('fotos').delete(id); });
export const apagaTudo = () => grava(l => ['geral', 'registros', 'fotos'].forEach(n => l(n).clear()));

const paraTexto = blob => new Promise((ok, erro) => {
  const r = new FileReader();
  r.onload = () => ok(r.result); r.onerror = () => erro(r.error);
  r.readAsDataURL(blob);
});
function paraBlob(texto) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(texto);
  return m && new Blob([Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' });
}
export async function exporta() {
  const registros = await leRegistros(), fotos = {};
  for (const r of registros) {
    const foto = r.temFoto && await leFoto(r.id);
    if (foto) fotos[r.id] = await paraTexto(foto);
  }
  return new Blob([JSON.stringify({ app: 'mypoop', v: 1, estado: await leEstado(), registros, fotos })], { type: 'application/json' });
}
/** Troca tudo pelo conteúdo do arquivo. Devolve quantos registros entraram. */
export async function importa(texto) {
  const d = JSON.parse(texto), agora = Date.now();
  const estado = d?.app === 'mypoop' && d.v === 1 && validaEstado(d.estado, agora);
  if (!estado || !Array.isArray(d.registros)) throw new Error('não é um backup do MyPoop');
  const registros = d.registros.map(r => validaRegistro(r, agora)).filter(Boolean), fotos = new Map();
  for (const r of registros) {
    const foto = r.temFoto && typeof d.fotos?.[r.id] === 'string' ? paraBlob(d.fotos[r.id]) : null;
    if (foto) fotos.set(r.id, foto);
    r.temFoto = Boolean(foto);
  }
  await grava(l => {
    ['geral', 'registros', 'fotos'].forEach(n => l(n).clear());
    l('geral').put(estado, 'estado');
    registros.forEach(r => l('registros').put(r));
    fotos.forEach((foto, id) => l('fotos').put(foto, id));
  });
  return registros.length;
}
