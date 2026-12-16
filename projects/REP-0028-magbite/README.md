# MagBite

Ferramenta experimental de inspeção visual. Abra `app/index.html` no navegador ou sirva a pasta por um servidor estático. Após a integração e execução do GitHub Pages, a rota será `magbite/`.

- Marque a silhueta com zoom, zoom por pinça, deslocamento, edição de pontos, brilho e contraste.
- Conclua o contorno para explorar seis vistas de uma extrusão de espessura ajustável; exporte PNG e JSON.
- Carregue referências autorizadas e ajuste a sobreposição visual manualmente.

O exemplo incluído é procedural e não contém fotos privadas. Uploads permanecem na memória da sessão; não há backend, API de IA ou armazenamento remoto. A extrusão não recupera regiões ocultas, profundidade real ou evidência dental. Não existe comparação de identidade, ranking ou identificação de pessoas.

Verificação: `node --check projects/REP-0028-magbite/app/app.js`; build do catálogo: `python scripts/build_site.py`.
