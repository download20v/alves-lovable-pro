# ALVES LOVABLE PRO

**Produzido por Francisco Alves**

Primeira versão do estúdio independente de criação de sites e aplicativos.

## Recursos desta versão
- Interface em português do Brasil.
- Editor de HTML, CSS e JavaScript.
- Prévia ao vivo em iframe isolado.
- Salvamento automático no armazenamento local do navegador.
- Exportação de um HTML único para download.
- Assistente local com orientações e respostas-modelo.
- Manifesto PWA e cache básico para uso offline após o primeiro acesso.

## Limitações conhecidas
- O assistente ainda não está conectado a um modelo de IA. Ele não substitui um agente de programação.
- Os projetos ficam no armazenamento do navegador e não são sincronizados entre dispositivos.
- A exportação atual gera um HTML único; exportação ZIP e integração GitHub ainda serão implementadas.
- Não há backend nem chaves de provedores configuradas.

## Publicação
Projeto estático: publique a raiz do repositório em um serviço de hospedagem estática. Não são necessários comandos de build.

## Segurança
Não coloque tokens, senhas ou chaves privadas nos arquivos do frontend ou no repositório.


## Backend seguro de IA

O proxy de IA fica em `backend/` e é publicado separadamente como serviço Node.js no Render.

- Endpoint de status: `/api/health`
- Endpoint de conversa: `POST /api/chat`
- Compatível com APIs no formato OpenAI Chat Completions.
- A chave do provedor fica exclusivamente na variável privada `AI_API_KEY` do serviço Render.
- Variáveis opcionais: `AI_BASE_URL`, `AI_MODEL` e `APP_ORIGIN`.

### Ativação do provedor

No serviço **alves-lovable-pro-api** do Render, abra Environment e adicione `AI_API_KEY` com uma chave válida de um provedor compatível. Nunca coloque essa chave nos arquivos do site, no navegador ou no GitHub. O backend usa por padrão `https://api.openai.com/v1` e o modelo `gpt-4o-mini`; altere `AI_BASE_URL` e `AI_MODEL` se usar outro provedor compatível.

Sem essa chave, o endpoint informa que a IA ainda não foi configurada. A infraestrutura não simula uma integração ativa.


## Versão de desenvolvimento
Interface web com backup/importação de projeto, gestão básica de arquivos e assistente conectado ao proxy de IA. Consulte o indicador de conexão dentro do painel Assistente IA para verificar a configuração do provedor.
