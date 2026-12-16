// Peças pequenas usadas por mais de uma tela.
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const aoEnviar = fn => ev => { ev.preventDefault(); fn(new FormData(ev.currentTarget), ev.currentTarget); };

export function baixa(blob, nome) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10e3);
}

export const Alerta = ({ grave, titulo, texto }) => <div className={`alerta ${grave ? 'grave' : ''}`}><strong>{titulo}</strong><p>{texto}</p></div>;

export function Arquivo({ children, aoEscolher, ...props }) {
  const escolhe = ev => {
    const arquivo = ev.target.files[0];
    ev.target.value = ''; // permite escolher o mesmo arquivo de novo
    if (arquivo) aoEscolher(arquivo);
  };
  return <label className="botao claro">{children}<input type="file" {...props} onChange={escolhe} /></label>;
}
