# Passagem de trabalho

- Data e participante: 2026-12-16, Daniel (DanielznRtm)
- Agente/ambiente: Claude Code em Codespaces
- Ideia e Issue: REP-0029, sem Issue
- Branch: `feat/rep-0029-mypoop-web`
- Objetivo: primeira versão web do MyPoop, pronta para ser empacotada para Android depois

## O que mudou
Projeto criado em `projects/REP-0029-mypoop/`, publicado em `mypoop/` pelo `scripts/build_site.py`, com teste em `tests/test_mypoop.py`.

## Verificações e evidências
- `npm test`: 17 testes das regras, incluindo avisos de saúde, link adulterado e backup inválido.
- Chromium com Pixel 7 emulado (Playwright, roteiro não versionado): entrada com consentimento, registro com foto, remoção dos metadados, foto borrada, alerta de sangue, teto diário, loja, link aberto por outra pessoa, imagem, backup e restauração, apagar, recarregar e abrir offline. Sem erros de console e sem conexões externas. Sem rolagem lateral em 320 px.

**Não verificado:** celular de verdade, câmera real, Safari/iPhone, Firefox, instalação na tela inicial, leitor de tela e o endereço publicado. O conteúdo de saúde não passou por profissional.

## Pendências e bloqueios
Ver "Em aberto" e "Limites conhecidos" em [DECISIONS](../DECISIONS.md).

## Próxima ação concreta
Depois do merge, abrir o endereço publicado no celular, instalar e usar por uma semana.

## Estado da tarefa
Protótipo concluído; projeto em andamento.
