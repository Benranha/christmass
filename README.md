# ❄️ Globo de Neve

**No ar:** https://globo-de-neve-app.vercel.app

App web (PWA) de globo de neve: balance o celular e a neve rodopia. O boneco, a árvore e os outros cenários balançam como se estivessem presos numa mola.

## Modos

- **Advento**: um calendário cristão de 1 a 25 de dezembro. Cada dia traz um versículo, uma explicação de como aquilo aponta para Jesus e uma prática simples, com um globo próprio. Fora da época, o app mostra quantos dias faltam.
- **Freestyle**: os 8 globos de inverno (Boneco de Neve, Árvore de Natal, Cabana, Vila, Rena, Pinguins, Presentes, Aurora), mais os globos do Advento, que entram na coleção um por dia, 5 tipos de neve e 7 bases.

## O Advento cristão

O roteiro junta duas tradições:

- **As velas da coroa do Advento**: dias 1 a 6, Esperança (vela da profecia); 7 a 12, Paz (vela de Belém); 13 a 18, Alegria (vela dos pastores, a rosa); 19 a 24, Amor (vela dos anjos); dia 25, a vela de Cristo. A base do globo segue as cores litúrgicas: roxa, rosa na semana da alegria e dourada no Natal.
- **A Árvore de Jessé**: um símbolo bíblico por dia, contando a história da salvação em ordem, da Criação até Belém (arca e arco-íris, estrelas de Abraão, escada de Jacó, túnica de José, mar aberto, campo de Rute, Davi pastor, profecia de Isaías, tronco de Jessé, lobo e cordeiro, Belém, voz no deserto, anunciação, cântico de Maria, sonho de José, Emanuel, viagem a Belém, não havia lugar, pastores, anjos, magos, coroa do Advento e manjedoura).

Os globos não mostram Cristo nem Deus. Pessoas aparecem só como silhuetas com manto, sem rosto, e no Natal a manjedoura aparece apenas como luz.

Versículos: Bíblia de João Ferreira de Almeida (domínio público), com a ortografia atualizada e o texto mantido. O conteúdo de cada dia fica em `js/advent.js` e os desenhos em `js/advent-scenes.js`.

## Baixar libera tudo

Ao abrir no navegador, aparece a mensagem **"Baixe para a melhor experiência"**, com o botão de instalar (Android/Chrome) ou o passo a passo do iPhone (Compartilhar → Adicionar à Tela de Início).

| | No navegador | Instalado |
|---|---|---|
| Globos do Freestyle | Boneco e Árvore | Todos os 8 |
| Neves | Neve e Dourada | Todas |
| Bases | Madeira e Vermelha | Todas |
| Advento | Só o dia de hoje | Hoje e todos os dias anteriores |
| Globos do Advento no Freestyle | Só o de hoje | Todos os já liberados |
| Sem internet | — | Funciona |

O app sabe que foi instalado quando abre em tela cheia (`display-mode: standalone`).

## Compartilhar

O botão no canto superior esquerdo abre um **QR code** para outra pessoa escanear, mais o botão **Compartilhar…**, que abre a tela nativa do iPhone ou do Android, e o **Copiar link**. O link leva o modo e o globo escolhidos (`?modo=freestyle&globo=rena&neve=colorida&base=azul`).

## Movimento

- **Balançar** agita a neve, e o cenário balança como boneco de mola.
- **Inclinar** muda a gravidade: deitado de lado, a neve escorrega para a lateral do vidro; de cabeça para baixo, cai para o "teto" do globo. Deitado na mesa, ela fica quase flutuando.
- No app instalado a tela fica travada em pé, para a inclinação funcionar mesmo com a rotação automática ligada.
- **Android**: o sensor liga sozinho.
- **iPhone**: o iOS exige um toque em **"Ativar o balanço do celular"** para liberar o sensor.
- **Computador**: clique ou arraste o globo.

O sensor de movimento e a instalação só funcionam em **HTTPS**.

## Rodar localmente

Não tem build nem dependências. Sirva a pasta:

```bash
python3 -m http.server 8080
```

E abra `http://localhost:8080`. Para testar um dia específico do Advento, use `?dia=25` (de 1 a 25).

## Publicar

O projeto `globo-de-neve-app` no Vercel está ligado a este repositório:

- todo push na `main` publica em https://globo-de-neve-app.vercel.app
- cada pull request ganha um link de prévia próprio

Não tem build: o Vercel serve os arquivos como estão.

## Identidade visual

Cartão de Natal impresso: papel creme com grão, tinta vermelha (`#c4362b`) e verde-pinheiro (`#1e5a3e`), contornos de tinta com sombra "carimbada", sem brilho nem vidro fosco.

- Fontes: **Caprasimo** (títulos) e **Bricolage Grotesque** (texto), guardadas em `fonts/` para funcionar offline (licença OFL).
- Formatos próprios: mensagem do dia como selo de correio picotado, botão de baixar como etiqueta de presente, botão de compartilhar como bola de árvore, calendário de papel com janelinhas que mostram o globo de cada dia, folhas com borda recortada.

## Estrutura

```
index.html            página e diálogos
style.css             visual
manifest.webmanifest  dados de instalação (nome, ícones, cores)
sw.js                 service worker (funciona offline)
js/app.js             modos, bloqueio até instalar, calendário, compartilhar
js/globe.js           física da neve, balanço, vidro e base
js/scenes.js          desenho dos globos
js/advent.js          versículos, reflexões e o globo de cada dia
js/advent-scenes.js   desenhos dos 25 globos do Advento
js/vendor/qrcode.mjs  gerador de QR code (MIT, Kazuhiko Arase)
fonts/                fontes (Caprasimo e Bricolage Grotesque, OFL)
icons/                ícones do app
```
