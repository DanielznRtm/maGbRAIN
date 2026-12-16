# MyPoop

Objetivo: um diário de cocô educativo que rende pontos para cuidar do **Poop**, um bichinho virtual, e deixa comparar o seu com o dos amigos. Começa como site instalável no celular e depois vira app Android. Ideia em [REP-0029](../../ideas/REP-0029-mypoop/IDEA.md).

## O que já faz
- **Registrar**: formato pela escala de Bristol (7 tipos), foto, cor, dor, sangue, horário e observação. Só o formato é obrigatório. "Hoje não rolou" também conta.
- **Meu Poop**: cresce em 4 fases, sente fome e saudade (mas nunca morre), come e usa cores, chapéus e óculos comprados com moedas.
- **Diário**: calendário, fotos borradas até o toque e resumo de 30 dias.
- **Aprender**: os 7 tipos, as cores, sinais para procurar atendimento e as fontes.
- **Turma**: um link ou uma imagem mostra o Poop aos amigos. O link leva nome, aparência, pontos, dias seguidos, um código aleatório e a data; nunca fotos nem registros.
- Funciona sem internet depois da primeira visita, tem modo escuro, backup em arquivo e "apagar tudo".

## Onde ficam os dados
No navegador do aparelho (IndexedDB). Não há servidor, conta nem estatística de uso, e a página proíbe o navegador de se conectar a outros endereços (CSP). As fotos são reduzidas e perdem os metadados, inclusive localização. Limites conhecidos em [DECISIONS](DECISIONS.md).

## Usar e testar
Site em [Next.js](https://nextjs.org/) (App Router), exportado como arquivos estáticos. Nesta pasta, com Node 20.9 ou mais novo:

    npm install
    npm run dev    # abre em http://localhost:3000
    npm test       # regras do jogo, avisos, link e backup
    npm run build  # gera o site em out/

O uso offline só funciona no site gerado, não no `npm run dev`. Para publicar fora da raiz de um endereço, informe a pasta: `BASE_PATH=/maGbRAIN/mypoop npm run build`. O `pages.yml` já faz isso.

## Código
| Arquivo | Papel |
|---|---|
| `app/` | Página, estilos, ícones e manifesto, nas convenções do Next.js. |
| `components/mypoop.js` | Estado e ações. |
| `components/telas.js`, `dialogos.js`, `pecas.js` | Telas, diálogos e peças repetidas. |
| `components/desenho.js` | Desenhos em SVG: Poop, escala de Bristol e cartão. |
| `lib/core.js` | Regras: pontos, níveis, loja, avisos, link. Sem tela, testável no Node. |
| `lib/dados.js` | Armazenamento e backup. |
| `lib/foto.js` | Reduz a foto e tira os metadados. |
| `public/sw.js` | Uso offline. A lista de arquivos sai do próprio HTML gerado. |

## Caminho para o Android
Sugestão da IA, a confirmar: empacotar a pasta `out/` com o [Capacitor](https://capacitorjs.com/), que coloca um site dentro de um app Android. As regras e telas seguem iguais; `dados.js` e `foto.js` são os pontos previstos para trocar por armazenamento e câmera nativos. O lembrete diário, no estilo BeReal, entra nessa etapa. Antes de ir para a loja, conferir as regras do Google Play para apps de saúde e imagens sensíveis.

## Fontes de saúde
Conteúdo educativo, **ainda sem revisão de um profissional de saúde**.
- Escala de Bristol: [Stanford Medicine](https://pediatricsurgery.stanford.edu/Conditions/BowelManagement/bristol-stool-form-scale.html) e [NHS Hertfordshire](https://www.hpft.nhs.uk/bowel-health/bristol-stool-chart/) (divergem sobre o tipo 5).
- Menos de 3 idas por semana: [NIDDK, prisão de ventre](https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/symptoms-causes).
- Mais de 2 dias, ou 6 ou mais idas num dia: [NIDDK, diarreia](https://www.niddk.nih.gov/health-information/digestive-diseases/diarrhea/symptoms-causes).
- Sangue e cocô preto: [NHS](https://www.nhs.uk/conditions/bleeding-from-the-bottom-rectal-bleeding/). O número 999 foi adaptado para o 192 (SAMU).
- Cores: [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/9663-stool-changes-what-do-they-mean-when-should-i-see-a-doctor), consultada só pelo resumo da busca.
