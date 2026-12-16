// Redesenha a foto num canvas: fica menor e perde os metadados (local, aparelho, horário).
const MAIOR_LADO = 1080;

export async function preparaFoto(arquivo) {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const escala = Math.min(1, MAIOR_LADO / Math.max(img.width, img.height));
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(img.width * escala));
  tela.height = Math.max(1, Math.round(img.height * escala));
  const ctx = tela.getContext('2d');
  ctx.fillStyle = '#fff'; // PNG transparente viraria preto no JPEG
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.drawImage(img, 0, 0, tela.width, tela.height);
  img.close();
  const blob = await new Promise(ok => tela.toBlob(ok, 'image/jpeg', 0.8));
  if (!blob) throw new Error('não deu para ler a foto');
  return blob;
}
