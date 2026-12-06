# Guia de entendimento do código — TaskEasy

Este guia acompanha os comentários escritos diretamente nos arquivos. A ideia é que você consiga localizar cada parte e explicar o que ela faz durante a apresentação.

## 1. Organização das pastas

- `frontend/`: parte visual feita com Angular. É onde o usuário vê e manipula as tarefas.
- `frontend/src/app/app.html`: estrutura da página, campos, botões, cartões e listagem.
- `frontend/src/app/app.ts`: regras da tela. Faz chamadas à API, calcula os indicadores, filtra e prepara os dados do formulário.
- `frontend/src/app/app.css`: aparência da aplicação, cores, tamanhos, posicionamento e adaptação para celular.
- `frontend/src/app/app.config.ts`: registra serviços globais do Angular, inclusive o serviço HTTP.
- `frontend/proxy.conf.json`: encaminha as chamadas `/api` feitas pelo Angular para o backend local na porta 3000.
- `backend/`: servidor que recebe as requisições do frontend.
- `backend/src/server.js`: rotas da API para listar, cadastrar, editar, concluir, excluir tarefas e buscar a frase.
- `backend/src/database.js`: cria/abre o arquivo SQLite e cria a tabela de tarefas.
- `backend/data/taskeasy.db`: arquivo criado automaticamente na primeira execução. Ele guarda os dados localmente e não é enviado ao GitHub.

## 2. Como os dados percorrem o sistema

1. A pessoa preenche o formulário no Angular.
2. O arquivo `app.ts` envia uma requisição HTTP para uma rota `/api`.
3. O proxy do Angular encaminha a requisição para `http://localhost:3000`.
4. O Express, em `server.js`, recebe os dados e executa a instrução SQL no SQLite.
5. O backend devolve uma resposta JSON.
6. O Angular atualiza a lista e os indicadores na tela.

## 3. Conceitos principais do frontend

### `app.html`

- `div`: agrupa elementos sem atribuir significado semântico próprio.
- `aside`: identifica a área lateral/complementar, usada aqui para a barra lateral.
- `nav`: identifica o conjunto de links de navegação.
- `main`: identifica o conteúdo principal da página.
- `header`: contém informações de cabeçalho do Dashboard.
- `section`: separa áreas temáticas, como indicadores, mensagem e tarefas.
- `article`: representa um cartão de tarefa independente.
- `*ngIf`: mostra um elemento somente quando a condição é verdadeira.
- `*ngFor`: repete o cartão para cada tarefa da lista.
- `{{ ... }}`: interpolação; mostra na tela o valor de uma propriedade do TypeScript.
- `[class...]` e `[ngClass]`: aplicam classes CSS de acordo com os dados.
- `(click)`: executa uma função quando o botão é clicado.
- `[(ngModel)]`: mantém o campo do formulário sincronizado com uma propriedade do TypeScript.
- `(ngSubmit)`: executa o salvamento quando o formulário é enviado.

### `app.ts`

- `interface Task`: descreve os campos que uma tarefa possui e os tipos de cada campo.
- `TaskForm`: representa os campos editáveis do formulário, sem o identificador e o estado de conclusão.
- `tasks`: lista de tarefas carregadas da API.
- `loadTasks()`: consulta o backend e atualiza a lista.
- `loadMotivation()`: pede ao backend uma frase motivacional.
- `totalTasks`, `completedTasks` e `pendingTasks`: calculam os indicadores com base na lista real.
- `filteredTasks`: aplica os filtros e a pesquisa antes de exibir as tarefas.
- `openNewTask()` e `editTask()`: preparam o formulário para cadastro ou edição.
- `saveTask()`: valida os campos e escolhe entre POST (cadastro) e PUT (edição).
- `deleteTask()`: solicita confirmação e envia DELETE.
- `toggleTask()`: envia PATCH para alternar entre pendente e concluída.
- `clearFilters()`: restaura os filtros iniciais.

### `app.css`

O CSS não executa as regras de negócio: ele controla a apresentação. Os seletores com ponto, como `.sidebar`, selecionam elementos pela classe HTML. `display: flex` organiza elementos em uma direção; `display: grid` organiza em linhas e colunas; `gap` cria espaço entre itens; `@media` adapta o layout a telas menores.

## 4. Conceitos principais do backend

### `server.js`

- `express()`: cria a aplicação do servidor HTTP.
- `express.json()`: permite interpretar requisições com corpo JSON.
- `GET`: consulta dados.
- `POST`: cria uma nova tarefa.
- `PUT`: atualiza os dados de uma tarefa existente.
- `PATCH`: altera parcialmente a tarefa, neste caso o estado de conclusão.
- `DELETE`: remove uma tarefa.
- `validateTask()`: verifica se os campos obrigatórios e opções recebidas são válidos.
- `formatTask()`: converte o valor numérico de conclusão do SQLite para `true` ou `false` no JSON.

### `database.js`

- `node:sqlite`: módulo nativo do Node.js para trabalhar com SQLite.
- `mkdirSync`: cria a pasta de dados caso ainda não exista.
- `DatabaseSync`: abre ou cria o arquivo do banco.
- `CREATE TABLE IF NOT EXISTS`: cria a tabela somente se ela ainda não existir.
- `PRIMARY KEY AUTOINCREMENT`: gera um identificador único para cada tarefa.
- `NOT NULL`: impede que um campo obrigatório fique vazio no banco.
- `CHECK`: limita prioridade e categoria aos valores previstos.

## 5. Banco local e GitHub

O GitHub guarda o código-fonte, não precisa guardar o banco de dados com as tarefas pessoais. O `.gitignore` impede que o arquivo `taskeasy.db` e as pastas `node_modules` sejam enviados. Quando o backend inicia pela primeira vez em outro computador, ele cria um banco vazio automaticamente.

**Importante:** para usar a aplicação, é necessário manter o backend e o frontend rodando em dois terminais. O GitHub hospeda o código, mas não mantém o servidor local ligado.
