# TaskEasy — Gerenciador de Tarefas e Lembretes Pessoais

Aplicação acadêmica com frontend Angular, API Node.js/Express e banco de dados local SQLite.

## Requisitos

- Node.js 22.13 ou superior (recomendado Node 24 LTS/current compatível).
- npm.
- Acesso à internet apenas para instalar as dependências e consultar a API de frases motivacionais. O cadastro e a consulta das tarefas funcionam localmente.

## Como executar

Abra dois terminais no VS Code, dentro da pasta `TaskEasy`.

### 1. Instalar e iniciar o backend

```bash
cd backend
npm install
npm start
```

A API ficará disponível em `http://localhost:3000`. Na primeira inicialização, o servidor cria automaticamente `backend/data/taskeasy.db` e a tabela `tasks`.

### 2. Instalar e iniciar o frontend

Em outro terminal:

```bash
cd frontend
npm install
npm start
```

Abra `http://localhost:4200` no navegador. O Angular usa `proxy.conf.json` para encaminhar chamadas `/api` ao backend em `localhost:3000`.

## Funcionalidades

- Cadastrar tarefas com título, descrição, prazo, prioridade e categoria.
- Listar tarefas salvas no SQLite.
- Editar e excluir tarefas.
- Marcar tarefas como concluídas ou pendentes.
- Pesquisar por título ou descrição.
- Filtrar por situação, categoria e prioridade.
- Exibir total, pendentes e concluídas com valores calculados a partir do banco.
- Consultar uma frase motivacional pela Advice Slip API, com mensagem alternativa se a API estiver indisponível.

## Banco de dados

O SQLite é utilizado por meio do módulo `node:sqlite`, incluído no Node.js a partir da versão 22.13. Não é necessário instalar MySQL ou iniciar outro servidor de banco. O arquivo `backend/data/taskeasy.db` é criado automaticamente e não deve ser apagado se quiser preservar as tarefas.

## Rotas da API

| Método | Rota | Função |
|---|---|---|
| GET | `/api/health` | Verificar servidor e caminho do banco |
| GET | `/api/tasks` | Listar tarefas |
| POST | `/api/tasks` | Cadastrar tarefa |
| PUT | `/api/tasks/:id` | Editar tarefa |
| PATCH | `/api/tasks/:id/toggle` | Alternar conclusão |
| DELETE | `/api/tasks/:id` | Excluir tarefa |
| GET | `/api/motivation` | Buscar frase motivacional |

## Observações

- Mantenha os dois terminais abertos durante o uso: um para o backend e outro para o frontend.
- Os dados ficam no arquivo SQLite local. O arquivo do banco não precisa ser enviado ao GitHub; cada pessoa cria o seu ao iniciar o backend.
- Não publique `node_modules` no GitHub. Eles são recriados com `npm install`.
