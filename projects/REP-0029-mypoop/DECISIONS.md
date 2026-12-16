# Decisões

## 2026-12-16: começar pela web e depois ir para Android (decisão humana)
Pedido de quem conduz esta entrega. A ideia original previa Android direto.

## 2026-12-16: usar Next.js (decisão humana)
Pedido de quem conduz esta entrega: versão mais atual, com o mínimo de código. Escolhas da IA nessa migração:
- **Exportação estática (`output: 'export'`)**, porque o GitHub Pages não roda servidor e nada deve sair do aparelho.
- **Uma página só, em JavaScript.** As abas continuam sendo estado da tela; as regras e o armazenamento não mudaram.
- **Custo na proteção:** o Next.js embute scripts no HTML, então a CSP passou a aceitar `'unsafe-inline'` em scripts. Conexões com outros endereços continuam bloqueadas.

## Escolhas da IA em 2026-12-16, a confirmar pelo grupo
- **Nada vai para servidor.** Foto de fezes ligada a uma pessoa é dado de saúde, sensível pela LGPD. Tudo fica no aparelho. Custo: sem sincronização, e perder o aparelho sem backup perde o diário.
- **Comparar Poops por link, não numa rede aberta.** Dispensa conta, servidor e moderação de imagens. Custo: o cartão não se atualiza sozinho, e alguém pode forjar um link com pontos altos.
- **Foto opcional, valendo pontos extras.** O app não verifica se a imagem é mesmo de cocô.
- **Pontos por anotar, não pelo resultado.** Tipo, cor e sintomas não mudam os pontos, há teto de 60 por dia e "hoje não rolou" vale. Assim o jogo não incentiva ninguém a forçar ou usar laxante para pontuar.
- **O Poop nunca morre.** Fome e ânimo param num mínimo, para não pressionar.
- **Avisos de saúde conservadores**, só com regras das fontes citadas no README, sem diagnóstico.

## Limites conhecidos
- No GitHub Pages, todas as páginas do maGbRAIN dividem o mesmo endereço de origem. Tecnicamente, outra página do mesmo site poderia ler os dados do MyPoop no navegador. Um endereço próprio ou o app Android resolve; vale fazer isso antes de divulgar para fora da rep.
- Os dados não são criptografados: quem usa o aparelho desbloqueado consegue ver o diário, e o backup não tem senha.
- O mapa em Docker não gera o MyPoop, porque a imagem só tem Python. Para vê-lo ali, rode antes `BASE_PATH=/mypoop npm run build` nesta pasta.

## Em aberto
- Idade mínima e regras para menores de 18 anos.
- Revisão do conteúdo por um profissional de saúde.
- Comunidade com servidor: só com consentimento específico, moderação e responsável definido.
