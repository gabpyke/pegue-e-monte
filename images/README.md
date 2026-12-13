# Onde colocar as fotos

O site lê as imagens das pastas abaixo, que ficam **ao lado dele**. Enquanto a foto não existe, aparece um espaço com "Foto em breve".

> **Painel:** com o servidor rodando (`node server.js`), você pode enviar a foto de cada kit ou peça pelo painel em `http://localhost:3000/admin`. O arquivo é salvo automaticamente aqui com o ID do item, então não precisa renomear nada.

## Kits (`images/kits/`)

Use o nome do kit + uma extensão aceita:

| Arquivo | Kit |
|---|---|
| `kit-1.jpg` | KIT 1 Elegance |
| `kit-2.jpg` | KIT 2 Premium Fest |
| `kit-3.jpg` | KIT 3 Glow Fest |
| `kit-4.jpg` | KIT 4 Mood Fest |
| `kit-5.jpg` | KIT 5 Start Fest |
| `kit-6.jpg` | KIT 6 Glamour |
| `kit-7.jpg` | KIT 7 Imperial |
| `kit-8.jpg` | KIT 8 Encanto |

## Peças avulsas (`images/pecas/`)

Use o ID do produto + extensão. Exemplos:

| Arquivo | Peça |
|---|---|
| `cortina-luz.jpg` | Cortina de luz branco frio (3x3m) |
| `tecido-voil.jpg` | 2 tecidos voil/voal branco |
| `mesa-teia-comprida.jpg` | Mesa teia comprida |
| `mesa-teia-g.jpg` / `mesa-teia-m.jpg` / `mesa-teia-p.jpg` | Mesas teia |
| `arco-retangular.jpg` / `arco-romano.jpg` | Arcos |
| `painel-redondo.jpg` | Painel redondo |
| `cilindro-g.jpg` / `cilindro-m.jpg` / `cilindro-p.jpg` | Cilindros |
| `capa-cilindro.jpg`, `capa-painel-redondo.jpg`, `capa-arco-romano.jpg` | Capas |
| `tapete.jpg` | Tapete felpudo marrom mesclado |
| `pisca-led-verde.jpg` / `pisca-led-branco.jpg` | Pisca-piscas |

A lista completa de IDs fica em `data/catalog.json` (com o servidor) e no array de produtos dentro do `index.html` (modo estático).

## Capa do site (`images/`)

- `hero.jpg` — imagem de destaque da página inicial (opcional).

## Formato e tamanho (enquadramento)

Todas as fotos usam a mesma proporção, definida no início do CSS do `index.html`:

```css
:root{ ... ; --foto-ratio:4/3; --foto-pos:center}
```

- `--foto-ratio:4/3` → **padrão atual**, paisagem. Exporte em **1200 × 900 px**.
- `--foto-ratio:1/1` → quadrada. Exporte em **1200 × 1200 px**.
- `--foto-ratio:1227/1600` → vertical. Exporte em **1227 × 1600 px** (sem corte).

As fotos são recortadas para preencher o espaço (`object-fit: cover`). Se alguma ficar com o assunto cortado, ajuste `--foto-pos` (ex.: `center top`, `center 30%`) ou configure só aquela foto no objeto `PHOTO_POSITIONS` no JavaScript do `index.html`.

## Extensões aceitas

O site procura, nesta ordem: `.jpg`, `.jpeg`, `.png`, `.webp`. Use a extensão que quiser, mas **sem duplicar** (ex.: `kit-1.jpg`, não `kit-1.jpg.jpeg`).

Imagens com cerca de 1200 px e poucos MB carregam rápido. O site não redimensiona o arquivo; ele só ajusta a exibição.
