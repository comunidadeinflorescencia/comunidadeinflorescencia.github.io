# Inflorescência em Movimento

Formulário rápido (até 2 minutos) para medir os resultados da comunidade Inflorescência, com painel de resultados.

- `index.html`: formulário com barra de progresso (dados + 3 blocos curtos).
- `painel.html`: painel com senha, indicadores, evolução mensal, principais resultados, tabela e exportação CSV/Excel.
- `config.js`: link da API (Apps Script).
- `apps-script/Codigo.gs`: API gratuita no Google Apps Script. Grava as respostas numa Planilha Google e envia os e-mails pelo Gmail da comunidade.

Enquanto `config.js` estiver sem link, o site funciona em modo de prévia (não grava nada).

## Instalação da API (uma vez, ~10 minutos)

1. Entre no Google com a conta **comunidadeinflorescencia@gmail.com** e crie uma planilha em sheets.new chamada "Inflorescência em Movimento".
2. Na planilha: **Extensões > Apps Script**. Apague o conteúdo de `Código.gs` e cole o de `apps-script/Codigo.gs`. Salve.
3. Lá embaixo no código, troque `TROQUE-ESTA-SENHA` pela senha do painel. Salve.
4. No topo, escolha a função **definirSenhaPainel** e clique em **Executar**. Autorize: conta da comunidade > Avançado > Acessar (não seguro) > Permitir. Depois pode voltar o texto para `TROQUE-ESTA-SENHA`: a senha já ficou guardada.
5. **Implantar > Nova implantação** > engrenagem > **App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Implantar.
6. Copie o link que termina em `/exec` e cole em `config.js` (`window.API_URL = 'https://script.google.com/.../exec';`).

Depois de alterar o `Codigo.gs`: **Implantar > Gerenciar implantações > lápis > Nova versão > Implantar** (o link continua o mesmo).

## Publicação do site

GitHub Pages: **Settings > Pages > Deploy from a branch > main / (root)**. Em conta gratuita do GitHub, o Pages exige repositório público (o código não tem senhas: a senha do painel fica guardada no Google).

- Formulário: `https://souzabrvaleria-pixel.github.io/inflorescencia-em-movimento/`
- Painel: `https://souzabrvaleria-pixel.github.io/inflorescencia-em-movimento/painel.html`

## Bom saber

- Cada resposta grava data, horário e mês automaticamente e considera os 30 dias anteriores.
- O Gmail gratuito envia cerca de 100 e-mails por dia pelo script (2 por resposta). A resposta sempre fica gravada na planilha, mesmo se o limite acabar.
