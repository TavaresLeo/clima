# Clima

App de previsão do tempo com visual de vidro (glassmorphism), feito para funcionar no navegador e também como aplicativo no Android.

## O que ele faz

- Busca de cidade por nome (com sugestões) ou pela localização atual (GPS).
- Clima atual: temperatura, sensação térmica, vento (velocidade e direção), umidade (com classificação do ar), horário local e condição do céu.
- Fundo dinâmico que adapta o gradiente ao clima/horário e exibe fotos da cidade via Wikipedia/Wikimedia quando online.
- Previsão por hora (próximas 24h) e para os próximos 5 dias (painel retrátil), exibindo chance de chuva discreta quando ≥ 30%.
- Favoritas: até 12 cidades que você marca e que **nunca são removidas** quando o limite de cidades salvas enche.
- Cidades salvas: até 40, indexadas por coordenadas (evitando conflito entre cidades homônimas), com painel "Salvas" para abrir ou remover cada uma.
- Funciona offline: guarda a última previsão de cada cidade no aparelho e pode ser instalado como PWA no navegador.
- Atualiza sozinho a cada 10 minutos (com espera de 2 minutos em caso de falha) e ao voltar para o app depois de 5 minutos ou mais.
- Puxar a tela para baixo atualiza na hora, com vibração leve no celular.
- Avisa com discrição quando os dados exibidos são antigos/offline e mostra "Atualizado agora" nas atualizações automáticas.

## Como usar no navegador

Abra o arquivo `web/index.html` no navegador (ou sirva a pasta `web/` em um servidor HTTP/HTTPS para habilitar o Service Worker e a instalação como PWA).

A previsão vem da internet, então é preciso estar conectado pelo menos na primeira vez que abre uma cidade (por padrão, abre São Paulo). Depois disso, a última previsão fica guardada no próprio aparelho e aparece mesmo sem internet.

## Como instalar no celular (Android)

O arquivo `apk/Clima.apk` é o aplicativo pronto. Copie para o celular e toque nele para instalar. Pode ser preciso permitir "instalar de fontes desconhecidas" nas configurações do Android.

O APK é assinado sempre com a mesma chave, então versões novas instalam por cima da anterior, sem precisar desinstalar. Se o Android recusar a instalação, provavelmente existe uma versão instalada de outra origem: desinstale uma vez e instale de novo.

> **Nota:** após alterações em `web/` ou `android/`, é necessário recompilar e assinar novamente o `apk/Clima.apk` para refletir as mudanças no aplicativo Android.

## Estrutura dos arquivos

```
README.md                 documentação do projeto
LEIA-ME.txt               guia rápido das pastas
web/
  index.html              tela do app
  styles.css              visual (vidro, painéis, animações)
  app.js                  funcionamento (busca, GPS, previsão, cache, favoritas, atualização)
  sw.js                   service worker (uso offline e instalação como app)
  manifest.webmanifest    nome, ícone e cor do app instalado
  icons/                  ícones do app (192x192 e 512x512)
android/
  AndroidManifest.xml     manifesto e permissões do app Android
  src/app/clima/tempo/
    MainActivity.java     WebView seguro, assets locais e permissões de localização
  res/mipmap-xxxhdpi/
    ic_launcher.png       ícone do aplicativo Android
apk/
  Clima.apk               aplicativo Android compilado e assinado
```

## Detalhes técnicos (para quem for mexer)

- Sem frameworks nem dependências: HTML, CSS e JavaScript puros.
- APIs usadas (nenhuma exige chave):
  - **Open-Meteo**: previsão do tempo e busca de cidades.
  - **BigDataCloud**: geocodificação reversa para o botão de localização.
  - **Wikipedia / Wikimedia**: foto de fundo da cidade.
  - **flagcdn.com**: bandeiras dos países.
- Armazenamento no `localStorage`:
  - `clima:place:v1`: última cidade aberta.
  - `clima:weather:v1`: cache offline de previsões (limite de 40 cidades, indexado por coordenadas, remoção da menos usada primeiro).
  - `clima:favorites:v1`: cidades favoritas (máximo de 12), sempre poupadas na remoção do cache.
- Dentro do APK, o app é carregado por um `WebView` a partir de `https://clima.local/assets/www/index.html`; o service worker e o manifesto ficam desativados tanto no APK quanto ao abrir via `file://`.
- Ao alterar `styles.css` ou `app.js`, aumente o número em `?v=` no `web/index.html` e a constante `ASSET_VERSION` no `web/sw.js` (que atualiza `VERSION` e `SHELL` automaticamente).

## Limitações conhecidas

- Os testes foram feitos no navegador simulando um celular; valide em um aparelho Android real após recompilar o APK.
- A previsão depende dos serviços externos de clima; se um deles sair do ar, o app mostra os dados guardados e avisa que estão antigos.
