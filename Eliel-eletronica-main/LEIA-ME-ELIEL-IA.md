# Eliel IA — instruções de publicação sem terminal

Este pacote adiciona o chat Eliel IA às páginas `index.html` e `principal.html`,
mais uma Netlify Function que chama o OpenRouter. A chave da API não fica no
JavaScript público.

## Antes de publicar

1. Crie uma conta no OpenRouter em https://openrouter.ai/ e gere uma API key.
2. No GitHub, abra o repositório da Eliel Eletrônica.
3. Envie os arquivos atualizados deste pacote mantendo as pastas e substituindo
   os arquivos antigos quando solicitado. O arquivo `netlify.toml` deve ficar
   na raiz do repositório.
4. No Netlify, conecte o site ao repositório GitHub (Site configuration /
   Build & deploy / Continuous deployment). A configuração `netlify.toml`
   define a pasta do site e a pasta da função.
5. No Netlify, abra Site configuration → Environment variables e adicione:
   - `OPENROUTER_API_KEY` = sua chave secreta do OpenRouter
   - `SITE_ORIGIN` = `https://eliel-eletronica.netlify.app`
   - `OPENROUTER_MODEL` = `openrouter/free` (opcional; pode deixar sem definir
     para usar o padrão)
6. Salve e faça um novo deploy. Não coloque a chave no HTML, no JavaScript,
   no GitHub, em mensagens ou em capturas de tela.

## Como testar

Abra o site publicado, clique em “Falar com a Eliel IA” e envie:
“Tenho uma pedaleira Boss que está sem áudio. O que vocês precisam saber?”

Se aparecer que o atendimento ainda não foi configurado, confira a variável
`OPENROUTER_API_KEY` no Netlify e faça novo deploy. Se o provedor gratuito não
estiver disponível, configure outro modelo disponível na sua conta em
`OPENROUTER_MODEL`.

## Limites importantes

- O chat com IA funciona no site.
- O botão de WhatsApp abre uma conversa com um resumo das últimas mensagens;
  o visitante ainda precisa tocar em Enviar.
- Responder automaticamente dentro do WhatsApp exige uma integração própria
  com a plataforma WhatsApp Business (normalmente a Cloud API oficial). Este
  pacote não ativa respostas automáticas dentro do WhatsApp.
- Modelos gratuitos podem ter limites, fila, indisponibilidade ou mudar.
- Não há histórico persistente do chat neste pacote.
- Endereço oficial confirmado para esta versão: Rua Presidente José Bento, 577,
  Alecrim, Natal/RN, CEP 59037-060. O WhatsApp comercial mantido do site é
  (84) 98856-4994.


## Segurança e limitações técnicas desta revisão

- A função valida método, tipo de conteúdo, tamanho, papéis e sequência das mensagens e interrompe chamadas à IA após 25 segundos.
- A validação de origem (CORS) ajuda a controlar chamadas feitas por navegadores, mas não substitui autenticação nem limitação de uso no servidor. Para produção pública, configure rate limiting no Netlify/serviço de borda ou um provedor com armazenamento compartilhado.
- O chat não armazena histórico persistente. Não prometa atendimento 24 horas sem monitoramento da disponibilidade do provedor e do deploy.
- A resposta automática dentro do WhatsApp não está incluída; o link abre o aplicativo com texto pré-preenchido e o cliente precisa enviar.
