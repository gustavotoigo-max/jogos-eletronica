# Marca da Oficina Faísca

| Arquivo | Uso |
|---|---|
| `logo.svg` | Símbolo principal (raio ligando dois fios). Cabeçalho do site e PWA. |
| `favicon.svg` / `../favicon.ico` | Ícone da aba do navegador (versão simplificada, legível em 16 px). |
| `logo-maskable.svg` | Versão sem cantos, com margem de segurança, para Android e iPhone. |
| `icone-192.png`, `icone-512.png`, `icone-maskable-512.png`, `apple-touch-icon.png` | Ícones ao instalar o site na tela inicial. |
| `compartilhar.png` | Prévia ao mandar o link no WhatsApp e redes sociais (1200×630). |
| `site.webmanifest` | Nome, cores e ícones do app instalável. |

Para regerar os PNGs depois de mudar um SVG: `node marca/gerar-icones.js` (na raiz, com Playwright).

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Tinta | `#1E2944` | Textos, fundo do símbolo |
| Volt | `#FFC93C` | Raio, destaques |
| Céu | `#3E8EF7` | Fios, links, foco |
| Menta | `#1FB39A` | Terminal positivo, acertos |
| Amora | `#EC4D6A` | Terminal, alertas |
| Uva | `#8E6CEF` | Código em blocos |
| Papel | `#F2F6FB` | Fundo do site |

## Fontes

Títulos em **Baloo 2** (700–800) e texto em **Nunito** (500–800), ambas do Google Fonts.
