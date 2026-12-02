# ❄️ Globo de Neve

**No ar:** https://globo-de-neve-app.vercel.app

App web (PWA) de globo de neve: balance o celular e a neve rodopia. O boneco, a árvore e os outros cenários balançam como se estivessem presos numa mola.

## Modos

- **Advento**: de 1 a 24 de dezembro abre uma portinha por dia, com uma mensagem e um globo diferente. No dia 25 aparece o **globo especial de Natal** (base dourada, neve com glitter e aurora). Fora da época, o app mostra quantos dias faltam.
- **Freestyle**: escolha entre 8 globos (Boneco de Neve, Árvore de Natal, Cabana, Vila, Rena, Pinguins, Presentes, Aurora), 5 tipos de neve e 5 bases.

## Baixar libera tudo

Ao abrir no navegador, aparece a mensagem **"Baixe para a melhor experiência"**, com o botão de instalar (Android/Chrome) ou o passo a passo do iPhone (Compartilhar → Adicionar à Tela de Início).

| | No navegador | Instalado |
|---|---|---|
| Globos do Freestyle | Boneco e Árvore | Todos os 8 |
| Neves | Neve e Dourada | Todas |
| Bases | Madeira e Vermelha | Todas |
| Advento | Só a portinha de hoje | Hoje e todos os dias anteriores |
| Sem internet | — | Funciona |

O app sabe que foi instalado quando abre em tela cheia (`display-mode: standalone`).

## Compartilhar

O botão no canto superior esquerdo abre um **QR code** para outra pessoa escanear, mais o botão **Compartilhar…**, que abre a tela nativa do iPhone ou do Android, e o **Copiar link**. O link leva o modo e o globo escolhidos (`?modo=freestyle&globo=rena&neve=colorida&base=azul`).

## Movimento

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

## Estrutura

```
index.html            página e diálogos
style.css             visual
manifest.webmanifest  dados de instalação (nome, ícones, cores)
sw.js                 service worker (funciona offline)
js/app.js             modos, bloqueio até instalar, calendário, compartilhar
js/globe.js           física da neve, balanço, vidro e base
js/scenes.js          desenho dos globos
js/advent.js          mensagens do Advento e o globo de cada dia
js/vendor/qrcode.mjs  gerador de QR code (MIT, Kazuhiko Arase)
icons/                ícones do app
```
