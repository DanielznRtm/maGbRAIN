import './globals.css';

export const metadata = {
  title: 'MyPoop',
  description: 'Um diário do seu cocô que cuida de um bichinho. Tudo fica no seu aparelho.',
  referrer: 'no-referrer',
};
export const viewport = { viewportFit: 'cover', themeColor: '#bfe6dc' };

// Nenhum dado sai do aparelho: o navegador bloqueia qualquer conexão com outro endereço.
// O Next.js precisa de scripts embutidos na página e, só no modo dev, de eval.
const CSP = `default-src 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'`;

export default function Layout({ children }) {
  return (
    <html lang="pt-BR">
      <head><meta httpEquiv="Content-Security-Policy" content={CSP} /></head>
      <body>{children}</body>
    </html>
  );
}
