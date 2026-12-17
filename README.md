# 📍 Couple's Location

Aplicativo web exclusivo (PWA instalável) para Junio e Eliane compartilharem
a localização em tempo real, por segurança. O compartilhamento é só entre os
dois, sem Life360 e sem conta de backend; opcionalmente, o app mostra uma
vista de trânsito ao vivo do Waze (ver versão 2.2).

## Como vocês dois usam

1. Os dois abrem o link do aplicativo no celular (Chrome no Android).
2. Para instalar na tela inicial: menu **⋮ do Chrome → Adicionar à tela inicial**
   (ou **Instalar app**). Fica com ícone próprio, como um aplicativo.
3. Cada um escolhe quem é neste celular: **Junio** ou **Eliane**.
4. Os dois digitam **exatamente o mesmo código secreto do casal**
   (uma frase longa, só de vocês, com pelo menos 10 caracteres).
5. Cada um toca em **▶ Compartilhar minha localização** e aceita a permissão
   de localização do navegador.
6. Pronto: os dois pinos aparecem no mapa (Junio verde, Eliane âmbar), com
   distância entre vocês, precisão do GPS, bateria e última atualização.
7. Botões extras: **💙 Estou bem** (check-in) e **🆘 SOS** (alerta em
   destaque no celular do outro, com link de rota até o local).
8. **📌 Meus Locais**: salvem os locais que mais frequentam (Casa, Trabalho…)
   a partir da posição atual ou por coordenadas, com raio de 100–500 m
   (padrão 150 m). Cada local mostra a distância até Junio e até Eliane e
   avisa quando um dos dois está dentro do raio. Dá para ver no mapa e
   excluir. Os locais ficam salvos no aparelho e são **sincronizados entre
   os dois celulares pelo mesmo canal criptografado** (tópico separado
   `locais`, mesmo código do casal): criar ou excluir num celular aparece
   no outro. Versões antigas do app ignoram esse tópico e continuam
   funcionando normalmente.

## Como a sincronização funciona (sem backend próprio)

- O transporte é um servidor público de mensagens **MQTT** (WebSocket seguro),
  com servidores reserva automáticos se o primeiro falhar.
- O “canal” do casal é derivado de um **hash SHA-256 do código secreto**:
  o código em si nunca é enviado, e o nome do canal não revela nada.
- Cada posição é **criptografada no celular** com AES-GCM (WebCrypto), usando
  uma chave derivada do código do casal (PBKDF2, 150 mil iterações).
  O servidor público só transporta dados embaralhados: ele **não consegue ler**
  onde vocês estão. Sem o código, ninguém decifra as posições.
- A última posição de cada um fica retida no canal (criptografada), então quem
  abrir o app depois já vê onde o outro estava por último.

## Limites honestos

- **GPS só com o app aberto e a tela acesa.** Navegador não roda GPS com a
  tela bloqueada nem com o app fechado. O app tenta manter a tela acesa
  enquanto compartilha, mas se fechar/bloquear, a posição para de atualizar
  (a última continua visível para o outro, com o tempo decorrido).
- Precisa de internet nos dois celulares.
- O código do casal é a única chave: se alguém descobrir o código, consegue
  entrar no canal. Usem uma frase longa e não compartilhem com ninguém.
  Para trocar o código, basta os dois passarem a usar um código novo.
- O servidor MQTT público é um transporte gratuito de terceiros: pode ficar
  fora do ar às vezes (o app tenta servidores reserva) e enxerga apenas
  metadados de conexão (horários, tamanho das mensagens), nunca o conteúdo.
- Não é um serviço de emergência: em perigo real, liguem **190**.

## Publicar no GitHub Pages (conta JunioMoraes)

1. No GitHub, criar um repositório novo chamado `couples-location`
   (pode ser público: o código do app é público, mas as posições são
   criptografadas e o código do casal não fica no repositório).
2. Enviar para a raiz do repositório estes arquivos:
   `index.html`, `manifest.webmanifest`, `sw.js`, `README.md` e a pasta
   `icons/` (com `icon.svg`).
3. No repositório: **Settings → Pages → Build and deployment**:
   Source = **Deploy from a branch**, Branch = **main**, pasta = **/ (root)**.
   Salvar.
4. Aguardar 1–2 minutos. O aplicativo fica em:
   `https://juniomoraes.github.io/couples-location/`
5. Abrir esse link nos dois celulares e instalar na tela inicial (passo 2 de
   “Como vocês dois usam”).

> Importante: nunca coloquem o código secreto do casal em nenhum arquivo do
> repositório. Ele é digitado só nos celulares de vocês.

## Arquivos

- `index.html` — o aplicativo inteiro (mapa Leaflet/OpenStreetMap, GPS,
  criptografia WebCrypto e MQTT via CDN).
- `manifest.webmanifest` — dados para instalar como aplicativo.
- `sw.js` — service worker (abre rápido; não guarda posições).
- `icons/icon.svg` — ícone do aplicativo (SVG, usado na instalação).

## Novidades da versão 2.0

- **Zoom do mapa respeitado**: dar zoom ou arrastar o mapa não é mais
  desfeito a cada atualização de posição. Botões no mapa: **🎯 Eu**,
  **❤️ Parceiro**, **👫 Os dois** e **🧭 Seguir** (desligado / eu /
  parceiro / os dois). Arrastar ou dar zoom manualmente desliga o seguir.
  O último centro/zoom do mapa fica salvo no aparelho.
- **Compartilhamento que se mantém**: reconexão automática ao canal com
  republicação da última posição, locais e foto; retomada automática ao
  reabrir o app se estava compartilhando; tela acesa reacendida ao voltar
  para o app; republicação periódica (heartbeat) e reinício do GPS se ele
  travar; selo de estado (🟢 ao vivo / 🟠 sem conexão ou sem sinal /
  ⚪ não compartilhando). Continua valendo o limite: com a tela bloqueada
  ou o app fechado, o navegador pausa o GPS — ao reabrir, retoma sozinho.
- **Foto de cada um no mapa**: em **Configurações → Minha foto no mapa**,
  cada um escolhe sua foto. Ela é reduzida no próprio celular (128×128),
  aparece como marcador circular com borda colorida (Junio verde, Eliane
  âmbar), fica salva no aparelho e é sincronizada criptografada pelo mesmo
  código do casal (tópicos `foto-junio`/`foto-esposa`). Dá para trocar ou
  remover; sem foto, volta o pino padrão.
- **⚙️ Configurações**: foto, código do casal (mascarado, com troca),
  retomada automática, manter tela acesa, precisão do GPS, intervalo de
  envio, seguir no mapa, zoom ao centralizar, vibração e notificação de
  SOS/check-in, raio padrão de Meus Locais, tema claro/escuro, apagar
  meus dados deste aparelho e sobre/versão com os limites. Tudo persiste
  no aparelho.


## Novidades da versão 2.1

- **Endereço de cada um no app**: abaixo do mapa aparece o endereço
  aproximado de Junio e de Eliane (geocodificação reversa do
  OpenStreetMap/Nominatim), também no popup do pino/foto, no SOS e no
  check-in. O endereço viaja criptografado junto com a posição.
- **🛣️ Correção de nomes de rua** (em **Configurações**): o nome desenhado
  no fundo do mapa vem do OpenStreetMap e pode estar errado — o app não
  consegue reescrever o desenho do mapa, mas corrige o endereço que ele
  mostra. Já vem cadastrada a correção pedida: “Maria Luíza do Val
  Penteado” aparece como **Rua Nossa Senhora de Fátima** (com ou sem
  acentos). Dá para adicionar/excluir correções; elas ficam salvas no
  aparelho e são sincronizadas, criptografadas, para o outro celular
  (tópico `correcoes`; versões antigas ignoram esse tópico).

## Novidades da versão 2.2

- **🚗 Trânsito ao vivo (Waze)**: botão **Ver trânsito ao vivo** abaixo do
  mapa abre o mapa ao vivo oficial do Waze incorporado ao app, com trânsito
  e alertas em tempo real, centrado em Junio ou em Eliane (botões
  **🎯 Em mim** / **❤️ Em Eliane** e **🔄 Recentralizar** para atualizar o
  centro com a posição mais recente). O Waze incorporado só aceita um centro
  com um pino por vez — as fotos dos dois continuam no mapa principal. A
  vista só carrega quando é aberta (a posição do centro é enviada ao Waze
  para montar o mapa) e para ao fechar; não recarrega sozinha. Se o mapa
  incorporado ficar em branco em algum navegador, o botão
  **↗ Abrir o trânsito em tela cheia** abre a mesma vista do Waze em
  página inteira.

## Novidades da versão 2.3

- **🗺️ Fundo do Google Maps**: em **Configurações → Mapa → Fundo do mapa**
  dá para escolher **Google Maps — ruas** (com **trânsito ao vivo** sobre as
  ruas, ligável/desligável), **satélite com ruas**, **satélite** ou voltar ao
  **OpenStreetMap**. O fundo do Google vem da **Map Tiles API oficial** e
  exige uma **chave de API da conta Google do Junio** (projeto no Google
  Cloud, faturamento ativado, Map Tiles API ligada, chave restrita a
  `juniomoraes.github.io/*`): o uso dos dois fica muito abaixo da cota
  gratuita mensal de tiles. A chave é colada em **Configurações → Mapa**,
  fica salva só nos aparelhos, é **sincronizada criptografada** para o outro
  celular (tópico `googlekey`) e nunca vai para o repositório. Sem chave —
  ou se o Google recusar a chave — o fundo volta sozinho para o
  OpenStreetMap e o app avisa o motivo; fotos, Meus Locais, SOS e o
  compartilhamento criptografado não mudam. O Waze não oferece o mapa dele
  como fundo com marcadores próprios, por isso ele continua como a vista de
  trânsito separada da versão 2.2.

## Novidades da versão 2.4

- **🗺️ Mapa das ruas corrigido (sem chave)**: novo fundo padrão, vetorial
  (OpenFreeMap/MapLibre, gratuito e sem chave), desenhado no próprio
  aparelho. Como o desenho é feito no celular, o app **apaga o nome errado
  desenhado no fundo** no trecho perto de Junio e Eliane e escreve
  **Rua Nossa Senhora de Fátima** sobre a rua — não é só o endereço em
  texto. O trecho ao sul, onde a Rua Maria Luísa do Val Penteado existe de
  fato, continua com o nome dela. Se a correção for excluída em
  **Configurações → Correção de nomes de rua**, o nome desenhado volta ao
  original. O fundo do Google Maps (versão 2.3) continua disponível para
  quem colar a chave; sem chave, o app usa o mapa corrigido em vez do
  OpenStreetMap comum. Fotos, Meus Locais, SOS e o compartilhamento
  criptografado não mudam.

## Ajuste da versão 2.5

- O rótulo **Rua Nossa Senhora de Fátima** sobre o trecho corrigido agora é
  desenhado sem ser escondido por colisão com outros nomes, e a camada do
  mapa corrigido sincroniza com a vista atual já na primeira abertura.
  Quem estava com fundo do Google selecionado mas sem chave passa a ver
  "Mapa das ruas corrigido" selecionado em Configurações → Mapa.

## Versões 2.6 a 3.1 — nome da rua no fundo do mapa

- Rótulo fixo **Rua Nossa Senhora de Fátima** desenhado sobre a rua no mapa
  corrigido, correção estendida a toda a extensão da rua no bairro e
  endereço em texto casando também "Luisa" com s.
- Fundo de reserva: se o mapa vetorial corrigido não carregar no aparelho,
  o app cobre o nome errado desenhado e escreve o nome certo por cima,
  com uma notinha no canto do mapa mostrando a versão e o fundo em uso
  (ex.: "v3.1 • fundo reserva").

## Versões 3.2 e 3.3 — Google Maps como fundo padrão

- **Google Maps é o fundo padrão**, pelo Maps JavaScript API oficial sob as
  fotos, pinos e Meus Locais, com trânsito ao vivo opcional. O
  **OpenStreetMap saiu das opções**; o mapa corrigido fica só como reserva
  enquanto não há chave.
- A chave pode ser a **chave de demonstração oficial do Google** (sem
  cartão nem faturamento, limite de 100 carregamentos do mapa por dia),
  colada em **Configurações → Mapa**. Ela fica só nos aparelhos, é
  sincronizada criptografada para o outro celular e nunca vai para o
  repositório.
- Se o Google recusar a chave, o app avisa claramente e volta ao mapa
  corrigido de reserva. A notinha no canto do mapa mostra a versão e o
  fundo ativo (ex.: "v3.3 • Google Maps").
