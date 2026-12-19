# Episódio 1 — A Arca de Noé (protótipo para gravação de tela)

Protótipo navegável de animação para o episódio piloto do canal. Roda 100% no
navegador, sem build/instalação, usando apenas **HTML5 Canvas + JavaScript
puro (ES modules)**. Música, efeitos sonoros e narração são gerados
proceduralmente via **Web Audio API** e **Web Speech API** — não há nenhum
arquivo de áudio/imagem externo no projeto.

Roteiro completo, personagens e justificativas técnicas estão em
`docs/plano-episodio-piloto.md` (Agent Store do projeto).

## Como rodar localmente (para gravar a tela)

Navegadores bloqueiam `import`/módulos ES carregados direto de `file://`, então
é preciso servir a pasta por um servidor estático simples (qualquer um destes
funciona, escolha o que já tiver instalado):

```bash
cd episodes/01-arca-de-noe

# Opção 1 — Python (já vem em quase todo sistema)
python3 -m http.server 8080

# Opção 2 — Node.js (sem instalar nada, usa npx)
npx serve -l 8080

# Opção 3 — VS Code: extensão "Live Server"
```

Depois abra no navegador:

```
http://localhost:8080
```

1. Clique em **"Clique para começar"** (isso ativa o áudio — navegadores
   exigem um clique antes de tocar som).
2. O episódio toca sozinho: narração/diálogo falado (voz do navegador em
   `pt-BR`), legendas na tela, música de fundo e efeitos sonoros (chuva,
   trovão, marteladas, etc.).
3. Use os controles abaixo do vídeo para pausar, reiniciar, pular de cena,
   ligar/desligar legendas, ligar/desligar a voz sintetizada e ajustar o
   volume da música.
4. Para gravar: deixe a janela do navegador em **1280×720** (o palco mantém
   a proporção 16:9) e grave com **áudio do sistema/aba ativado** no seu
   gravador de tela (ex.: OBS Studio, gravador de tela nativo do SO,
   extensão de gravação do navegador).

## Dicas de compatibilidade

- A **narração por voz** usa `speechSynthesis`, disponível em Chrome, Edge e
  Safari. A qualidade/idioma da voz `pt-BR` depende das vozes instaladas no
  sistema operacional. Se o navegador não tiver nenhuma voz em português, ele
  usa a voz padrão disponível (o texto em legenda continua sempre certo).
- Se preferir gravar sem a voz sintetizada (por exemplo, para dublar depois
  com uma voz profissional ou de dublador), desmarque **"Narração (voz)"**
  nos controles — a cena ainda avança sozinha, usando apenas a duração
  estimada de leitura do texto, e a legenda continua aparecendo.
- Todo o áudio (música/efeitos/voz) é gerado em tempo real pelo
  `AudioContext` do navegador; não há arquivos `.mp3`/`.wav` para baixar ou
  licenciar.

## Estrutura

```
episodes/01-arca-de-noe/
  index.html        # palco (canvas 1280x720) + legendas + controles
  style.css          # visual do player
  js/
    audio.js         # música, efeitos sonoros e narração (Web Audio + Speech API)
    draw.js           # formas "cartoon flat" reutilizáveis (personagens, bichos, cenário)
    characters.js      # vozes e paletas de cor por personagem
    scenes.js         # roteiro das 7 cenas (texto, timing, desenho de cada cena)
    main.js            # orquestração: player, controles, loop de animação
```

## Próximos passos sugeridos (pós-piloto)

- Trocar a voz sintetizada por dublagem gravada (humana) quando o formato for
  validado, mantendo as legendas como fallback de acessibilidade.
- Trocar música/efeitos procedurais por trilha de bibliotecas royalty-free
  (sugestões em `docs/plano-episodio-piloto.md`) se quiser um som mais rico.
- Extrair `draw.js`/`audio.js` como "motor" comum para os próximos episódios
  do canal (ex.: Davi e Golias, Daniel na cova dos leões), reaproveitando a
  mesma arquitetura de cenas.
