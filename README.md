# Meus Treinos

App de ficha de treino que funciona offline, direto no navegador. Feito só com HTML, CSS e JavaScript (sem framework e sem build), pronto para o GitHub Pages. Todos os dados ficam no `localStorage` do aparelho.

## Funcionalidades

### Treinos
- Fichas de treino em abas (A, B, C…), com cartões de exercício expansíveis.
- Marcar exercícios como concluídos, com barra de progresso da ficha.
- Botão para resetar o progresso da ficha atual (zera também os contadores de séries).
- Um exercício aberto por vez; o aberto fica destacado com borda laranja.
- **Contador de séries** em cada exercício, com botões − e + para ajuste manual.
- Imagem de cada exercício, com ampliação (lightbox).
- Campos **Como fazer** e **Dicas** em cada exercício.
- Link do YouTube por exercício, com o vídeo exibido ao clicar.

### Cronômetro de descanso
- Tempos pré-definidos de 45s, 60s, 90s e 120s.
- Alarme com 3 apitos e aviso na tela ao terminar.
- Ao terminar o descanso, o contador de séries do exercício aberto sobe +1 automaticamente.
- Mantém a tela ligada enquanto o cronômetro roda (Wake Lock).

### Cadastro
- Criar e editar exercícios.
- Criar novos treinos (fichas).
- Enviar imagens, que são comprimidas antes de salvar.
- Biblioteca de imagens já enviadas, para reaproveitar em outros exercícios.

### Painel de progresso
- Treinos realizados na **semana**, no **mês** e no **ano**.
- Indicadores, gráfico do período e distribuição por treino.

### Backup
- Baixar todos os dados em um arquivo `.json`.
- Restaurar os dados a partir de um backup.
- Mostra o espaço usado e o total de exercícios, imagens e treinos registrados.

### Interface
- Tema claro e escuro.
- Layout pensado para celular.

## Estrutura

```
index.html     telas e marcação
css/styles.css estilos
js/            storage, data, treinos, cadastro, painel, backup, timer, ui, app
```

## Como usar

Abra o `index.html` no navegador ou publique a pasta no GitHub Pages. Não há dependências nem etapa de build.
