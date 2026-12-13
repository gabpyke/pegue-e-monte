# UP FEST — Pegue & Monte

Catálogo de aluguel com site + painel de administração. O site continua funcionando aberto direto no navegador (modo estático), e ganha edição de preços, descrições, fotos e WhatsApp quando rodado com o pequeno servidor Node incluído.

## Como rodar com o painel

Requisito: Node.js instalado (versão 18 ou superior).

```bash
cd pegue_monte_backend
node server.js
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin
- Senha padrão do painel: `upfest`

Para trocar a senha ou a porta, defina antes de iniciar:

```powershell
$env:ADMIN_PASSWORD="minha-senha"
$env:PORT="8080"
node server.js
```

Não há dependências para instalar e nenhum `npm install` é necessário.

## O que dá para editar no painel

- **Kits** e **peças avulsas**: nome, preço, estoque, rótulo e descrição.
- **Foto de cada item**: envie PNG, JPG ou WEBP (até 10 MB). A foto é salva em `images/kits/` ou `images/pecas/` e aplicada imediatamente no site.
- **WhatsApp da empresa**: número com DDI + DDD, apenas dígitos (padrão `558882141935`).
- **Ponto de retirada** exibido no pedido.
- Adicionar e remover itens do catálogo.

Clique em **Salvar alterações** para gravar preços, textos e configurações. O upload de foto é gravado na hora.

## Onde ficam os dados

- Catálogo, textos e configurações: `data/catalog.json`
- Fotos enviadas: `images/kits/<id>.<ext>` e `images/pecas/<id>.<ext>`
- Fotos que já existem na pasta continuam sendo usadas automaticamente.

## Modo estático (sem servidor)

Abrindo `index.html` com duplo clique, o site usa o catálogo embutido no próprio arquivo e o WhatsApp padrão. Nesse modo não existe painel nem upload; para editar, use o servidor.

Para publicar na internet, envie o projeto inteiro para uma hospedagem que rode Node.js. Se for publicar apenas como site estático, envie `index.html` e a pasta `images/`.

## O que o site faz

- 8 kits promocionais e 27 peças avulsas (incluindo conjuntos e capas). **Cada item tem apenas 1 unidade disponível.**
- Adicionar/remover kits e peças pelo contador `−` / `+` ou pelo `✕` no resumo.
- Tema da festa no momento: **Barbie** ou **Peças sem decoração**.
- Escolha de doceiras: 1× Boleira Slim, 2× Vasos Popi Pequenos, 2× Mini Boleiras Slim e 2× Bandejas Pérola.
- Ponto de retirada configurável (padrão: São Felipe, Trici - Casa da Eliakeli).
- Modalidade "Entrega e montagem" com valores a combinar.
- Resumo copiável ou enviado pelo WhatsApp, com código de pedido gerado no navegador.
- UI minimalista em 2 colunas: fundo cinza claro em gradiente, cards brancos com sombra suave, foto retangular e selo preto com o preço. Responsivo para celular.
- Aviso de que **cada tema tem seu preço**, conforme informado.

## Fotos

- Kits sem upload: `images/kits/kit-1.jpg` … `kit-8.jpg`
- Peças sem upload: `images/pecas/<id>.jpg`
- Capa: `images/hero.jpg`

Extensões aceitas: `.jpg`, `.jpeg`, `.png`, `.webp`. Tamanho recomendado: **1200 × 900 px** (proporção 4:3). Veja `images/README.md`.
