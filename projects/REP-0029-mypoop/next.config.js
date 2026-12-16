/** @type {import('next').NextConfig} */
export default {
  output: 'export', // site estático em out/, servido pelo GitHub Pages
  basePath: process.env.BASE_PATH, // ex.: /maGbRAIN/mypoop; vazio quando o site fica na raiz
  // As instruções para agentes ficam só no AGENTS.md da raiz; sem isto o Next.js cria outro aqui.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
