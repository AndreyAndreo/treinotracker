# TreinoTracker

App de treino em página única (HTML/CSS/JS puro, sem build) para registrar rotinas de treino, marcar presença, acompanhar evolução de carga e visualizar quais músculos estão sendo mais e menos trabalhados. Tem uma função serverless opcional (Netlify) pra sincronizar os dados entre aparelhos.

## Funcionalidades

- Rotinas de treino com múltiplos dias (A, B, C...) e exercícios com carga, séries e execução.
- Calendário de frequência com sequência de dias e histórico de check-ins.
- Relatórios: evolução de carga por exercício, volume semanal, exercícios mais realizados, distribuição por treino, consistência (13 semanas) e recordes de carga.
- Mapa muscular com boneco ilustrado (frente e costas): reconhece o músculo pelo nome do exercício (palavras-chave em português) e calcula um mapa de calor, incluindo ativação secundária com peso reduzido (ex: supino ativa peito como primário e tríceps/ombro como secundário).
- Exportar/importar dados em JSON.
- Tema claro/escuro.
- Funciona 100% offline: os dados são sempre salvos no `localStorage` do navegador, isso nunca depende de rede.
- Sincronização opcional entre aparelhos (celular + computador), guardando uma cópia dos dados no Netlify (veja abaixo).

## Rodando localmente

Não há build. Pra usar só a parte local (sem sincronização), basta abrir o arquivo `index.html` diretamente no navegador, ou servir a pasta com qualquer servidor estático:

```bash
npx serve .
# ou
python3 -m http.server 8000
```

Pra testar a sincronização localmente também, use a CLI da Netlify (`npm i -g netlify-cli` e depois `netlify dev`), que roda a função `netlify/functions/data.mjs` junto com o site.

## Deploy

### Netlify (recomendado — é o único jeito de ter a sincronização entre aparelhos)

1. Suba este repositório para o GitHub (veja abaixo).
2. Em [app.netlify.com](https://app.netlify.com), clique em "Add new site" → "Import an existing project" e conecte o repositório.
3. Build command: deixe em branco (ou `npm install`, a Netlify já roda isso sozinha por causa do `package.json`). Publish directory: `.` (raiz).
4. Deploy.

Alternativa rápida sem Git: arraste a pasta do projeto para [app.netlify.com/drop](https://app.netlify.com/drop) — mas nesse caso você não consegue atualizar o site depois sem arrastar de novo, então o ideal é conectar pelo GitHub.

#### Ativando a sincronização entre aparelhos

1. No painel do site na Netlify, vá em **Site configuration → Environment variables**.
2. Adicione uma variável `APP_PASSCODE` com uma senha à sua escolha (só você vai usar essa senha, guarde ela em algum lugar seguro).
3. Faça um novo deploy (ou espere o próximo deploy automático) pra variável entrar em vigor.
4. No app, clique em **Sincronizar entre aparelhos** (barra lateral no computador, rodapé no celular), cole a mesma senha e confirme.
5. Repita o passo 4 em cada aparelho que você quiser manter sincronizado, usando a mesma senha.

Sem a variável `APP_PASSCODE` configurada, o botão de sincronizar mostra uma mensagem de erro e o app continua funcionando normalmente, salvando só localmente — nada quebra.

**Como funciona:** os dados continuam sendo salvos primeiro no `localStorage` do navegador (rápido, funciona offline). Se a sincronização estiver ativada, toda alteração também é enviada (com um pequeno atraso, pra não gerar uma chamada de rede a cada tecla digitada) para um espaço de armazenamento próprio do Netlify (Netlify Blobs), através da função em `netlify/functions/data.mjs`. Quando você abre o app em outro aparelho e ativa a sincronização com a mesma senha, ele pergunta se você quer trazer os dados da nuvem ou manter os deste aparelho.

**Limitação importante:** como é "a última alteração que vale" (sem mesclagem automática), evite editar o mesmo treino ao mesmo tempo em dois aparelhos diferentes — quem salvar por último sobrescreve o outro. Pra um uso normal (abre no celular, depois abre no computador), isso não é problema.

**Sobre a senha:** a proteção é simples (uma senha compartilhada, sem criptografia extra) — suficiente pra impedir que alguém que encontre a URL do seu site leia ou apague seus dados, mas não é nível banco. Não reutilize uma senha importante sua.

### GitHub Pages

GitHub Pages também funciona pra hospedar o app, mas **sem a sincronização** (GitHub Pages não roda funções serverless). Os dados ficam só no `localStorage` de cada navegador.

1. Suba o repositório para o GitHub.
2. Em Settings → Pages, selecione a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://<seu-usuario>.github.io/<repositorio>/`.

## Estrutura

```
.
├── index.html                    # aplicação inteira (HTML + CSS + JS)
├── netlify/functions/data.mjs    # função serverless da sincronização (Netlify Blobs)
├── netlify.toml                  # configuração de deploy para a Netlify
├── package.json                  # dependência da função (@netlify/blobs)
└── README.md
```

## Dados

Os dados (rotinas, histórico, check-ins) ficam sempre salvos localmente no navegador (`localStorage`). Com a sincronização ativada, uma cópia também fica guardada no Netlify Blobs do seu próprio site, acessível só com a senha que você definir. Use "Exportar dados" a qualquer momento para gerar um backup em JSON.

---

Desenvolvido por Andrey Andreo.
