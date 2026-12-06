# The Christmas Advent Experience
*Vinte dias de magia de Natal — de 5 a 24 de dezembro de 2026.*

Um pequeno mundo de Natal feito à mão: um portão secreto, uma aldeia ilustrada com 20 casas e uma experiência nova atrás de cada porta (jogos, desafios, uma carta, um poema, um globo de neve, uma playlist e um grande final na Consoada).

É uma **aplicação web estática, sem passo de compilação nem dependências**. As ilustrações são todas SVG/Canvas e os sons e as músicas são sintetizados no próprio navegador (canções de Natal de domínio público tocadas como caixa de música). Não há ficheiros de áudio nem licenças com que te preocupares.

---

## 1. Correr no teu computador

Precisas do [Node.js](https://nodejs.org) 18 ou mais recente.

```bash
node tools/serve.mjs          # → http://localhost:5173
```

**Acesso de demonstração:** nome `Mariana`, palavra-passe `flocodeneve`. Muda a palavra-passe antes de tudo (ponto 3).

> Abrir o `index.html` diretamente a partir do disco **não** funciona: os navegadores só permitem a verificação da palavra-passe (Web Crypto) e os módulos em `http(s)://`.

## 2. Ensaiar todas as portas antes de enviares

Em `src/config.js`:

```js
dev: {
  unlockAll: true,          // abre todas as portas
  allowDateOverride: true,  // permite abrir  http://localhost:5173/?date=2026-12-14
}
```

**Volta a pôr os dois a `false` antes de publicares.** Para recomeçar do zero, usa Definições (⚙) → *Recomeçar*.

## 3. Personalizar

| O quê | Onde |
|---|---|
| Nome dela e palavra-passe | `node tools/set-password.mjs "Mariana" "a palavra-passe"` (escreve um hash em `src/config.js`) |
| A tua assinatura | `CONFIG.fromName` em `src/config.js` (já está “Diogo”) |
| Todos os textos: boas-vindas, carta, poema, quizzes, filmes, pistas da caça ao tesouro, resultados do teste, legendas, final | `src/content.js` |
| Fotografias | `assets/images/` (ver `assets/images/README.md`) |
| As tuas músicas na playlist | `assets/audio/` + `CONTENT.playlist` (ver `assets/audio/README.md`) |

Os marcadores `{name}` e `{from}` nos textos são preenchidos automaticamente. Os textos dos botões, jogos, mensagens e acessibilidade estão no código de cada dia (`src/days/`).

**Dia 21 (caça ao tesouro):** a última mensagem aponta para um esconderijo no mundo real (“o bolso do teu casaco de inverno”). Muda-a para onde esconderes mesmo alguma coisa.

## 4. Publicar

Funciona em qualquer alojamento estático. O recomendado é o **Netlify**, porque também corre as duas pequenas funções em `netlify/functions/`:

- `/api/time` é um relógio de confiança para o calendário.
- `/api/login` é uma verificação opcional da palavra-passe no servidor.

**Netlify (arrastar e largar):** entra em app.netlify.com → *Add new site* → *Deploy manually* → larga esta pasta inteira. (As funções precisam do deploy por Git ou pela CLI: `npx netlify deploy --prod`.)

**Outros alojamentos** (GitHub Pages, Vercel, Cloudflare Pages, qualquer servidor web) também funcionam: carrega a pasta tal como está. Sem as funções, a aplicação lê a hora do cabeçalho HTTP `Date` do servidor, que continua a não poder ser alterado a partir do telemóvel dela.

## 5. Segurança: o que o portão faz e o que não faz

- **Por omissão (`auth.mode: "local"`)**, o nome e a palavra-passe são verificados no navegador contra um **hash PBKDF2-SHA256** com sal (210 000 iterações). A palavra-passe nunca está no código nem fica guardada no navegador (só um “sessão iniciada até…”). **Mas** num site puramente estático, todo o conteúdo (textos, fotografias) pode ser descarregado por quem tiver o link e abrir as ferramentas de programador. O portão é um ritual bonito e afasta visitas ocasionais. **Não** é controlo de acesso a sério.
- **`auth.mode: "server"`** (Netlify) verifica as credenciais no servidor, contra as variáveis de ambiente `ADVENT_NAME` e `ADVENT_PASSWORD`. Nenhum hash é enviado para o navegador. Os ficheiros de conteúdo continuam públicos.
- **Para privacidade a sério** (por exemplo, fotografias muito pessoais), protege o site inteiro ao nível do alojamento: *Site protection / password* no Netlify, *Password Protection* no Vercel ou Cloudflare Access. Mantém o portão secreto por cima, pela experiência.
- O site envia cabeçalhos e meta tags `noindex` para não aparecer nos motores de pesquisa.

## 6. Como o calendário se mantém honesto

- As datas são calculadas na hora de **Lisboa** (`src/core/dates.js`, funções puras, testadas com `node tools/test-dates.mjs`).
- A hora vem de `/api/time` ou do cabeçalho `Date` do servidor. Fica ancorada ao `performance.now()`, que avança de forma constante e **não** é afetado se alguém mudar a data do telemóvel. Volta a sincronizar a cada 10 minutos, quando o separador volta a ficar visível e à meia-noite de Lisboa.
- O relógio do telemóvel só é usado se o site for aberto sem ligação ou a partir do disco.
- As portas trancadas são verificadas em cada navegação, incluindo endereços escritos à mão como `#day-24`.
- **O limite:** alguém determinado, com ferramentas de programador, consegue sempre ler os ficheiros de um site estático. Conteúdo diário verdadeiramente secreto exigiria um servidor que só envia cada dia quando esse dia começa. Para um presente, esta abordagem é o equilíbrio certo.

## 7. Estrutura do projeto

```
index.html            ponto de entrada
styles/               sistema de design (base), portão, aldeia, moldura dos dias
src/config.js         definições (nome, hash, datas, interruptores de teste, volumes)
src/content.js        todos os textos, quizzes, legendas e caminhos das imagens
src/main.js           arranque + navegação
src/core/             datas (puras), relógio de confiança, autenticação, armazenamento, som, música, imagens, utilitários
src/fx/               neve, estrelas, partículas (confettis, brilhos, corações)
src/screens/          portão, aldeia, casas (SVG), moldura dos dias, definições
src/shared/           cenários, presente, símbolos, kit de jogos
src/days/             um ficheiro por dia (05 … 24), carregado só quando é aberto
assets/images/        fotografias (+ images.png de substituição)
assets/audio/         ficheiros de áudio opcionais
tools/                serve.mjs, set-password.mjs, test-dates.mjs
netlify/              funções opcionais (time, login)
```

## 8. Acessibilidade e conforto

- Respeita a definição de sistema “reduzir movimento” e tem o seu próprio interruptor *Efeitos mais calmos*.
- O som só arranca depois do primeiro toque dela. Há um botão para desligar tudo e outro só para a caixa de música.
- Todos os jogos funcionam com toque, rato e teclado.

Feliz Natal. 🎄
