@AGENTS.md

## Mapa do projeto (graphify)

Existe um mapa do código em `graphify-out/graph.json` (fora do Git). Ele é local e é ferramenta de apoio,
não fonte de verdade: o código atual sempre vence.

- **Quando consultar:** antes de explorar relações entre arquivos ou avaliar o impacto de uma mudança
  (quem chama o quê, o que quebra se X mudar, onde um fluxo começa).
  - `graphify query "<pergunta>"` para uma pergunta;
  - `graphify explain "<símbolo>"` para uma função ou componente;
  - `graphify path "<A>" "<B>"` para o caminho entre dois pontos;
  - `graphify affected "<X>"` para o impacto de mexer em X.
- **Quando não precisa:** alterações triviais em arquivos já conhecidos.
- **Sempre confira no arquivo** as linhas que o mapa apontar antes de afirmar algo.
- **Se a consulta falhar** ou o resultado vier cortado ou desatualizado, diga isso e siga pela leitura
  normal dos arquivos.
- **Depois de mudar código**, `graphify update .` atualiza a parte de código do mapa (local, sem custo).
  Mudanças em `docs/` só entram com `/graphify --update`.
