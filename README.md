# Inflorescência em Movimento

Portal rápido (até 2 minutos) para medir os resultados da comunidade Inflorescência, com painel de resultados.

- `index.html`: formulário com barra de progresso (dados + 3 blocos curtos). Considera automaticamente os últimos 30 dias e grava mês e período.
- `painel.html`: painel com indicadores, evolução mensal, principais resultados, tabela por mês e exportação CSV (abre no Excel). Mostra só totais, sem dados pessoais.
- `config.js`: links do Google Forms, da planilha e do painel publicado.

## Como funciona

1. O portal envia cada resposta para um **Google Forms** da conta comunidadeinflorescencia@gmail.com (não precisa de autorização de app).
2. As respostas caem na planilha **"Inflorescência em Movimento (respostas)"**, aba "Respostas ao formulário 1" (dados completos, com nome e e-mail).
3. A aba **"Painel"** da planilha calcula os totais por mês e os principais resultados. Só essa aba é publicada na Web (CSV), e o `painel.html` lê esses totais.
4. E-mails: a conta da comunidade recebe um aviso do Google Forms a cada nova resposta (Respostas > ⋮ > Receber notificações por e-mail). O portal também tenta enviar, em segundo plano, a resposta completa e a confirmação para a participante pelo FormSubmit (precisa clicar em "Activate" no primeiro e-mail do FormSubmit). Não ative "Coletar endereços de e-mail" no Forms: isso faz o Google recusar as respostas do portal.

O painel publicado pode demorar uns 5 minutos para refletir novas respostas (cache do Google).

## Publicação

GitHub Pages: **Settings > Pages > Deploy from a branch > main / (root)**.

- Portal: `https://souzabrvaleria-pixel.github.io/inflorescencia-em-movimento/`
- Painel: `https://souzabrvaleria-pixel.github.io/inflorescencia-em-movimento/painel.html`

## Se mudar uma pergunta

Não apague nem reordene perguntas no Google Forms: cada campo do portal aponta para um `entry.` do Forms em `config.js`. Para mudar só o texto de uma pergunta, edite o `index.html`.
