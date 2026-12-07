// Importa o Express para criar as rotas HTTP da aplicação.
import express from 'express';

// Importa o banco e seu caminho, configurados em database.js.
import { database, databasePath } from './database.js';

// Cria o servidor e define a porta local da API.
const app = express();
const PORT = 3000;

// Permite que o Express leia corpos de requisições enviados em JSON.
app.use(express.json());

// Converte os valores do SQLite para o formato utilizado no Angular.
function formatTask(row) {
  if (!row) return null;
  return { ...row, completed: Boolean(row.completed) };
}

// Verifica se os campos obrigatórios e os valores recebidos são válidos.
function validateTask(body) {
  const priorities = ['Baixa', 'Média', 'Alta'];
  const categories = ['Estudos', 'Trabalho', 'Pessoal'];

  if (!body.title || !String(body.title).trim()) return 'Informe o título da tarefa.';
  if (String(body.title).trim().length > 100) return 'O título deve ter no máximo 100 caracteres.';
  if (!body.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(body.dueDate))) return 'Informe uma data de conclusão válida.';
  if (body.description !== undefined && String(body.description).length > 500) return 'A descrição deve ter no máximo 500 caracteres.';
  if (!priorities.includes(body.priority)) return 'Selecione uma prioridade válida.';
  if (!categories.includes(body.category)) return 'Selecione uma categoria válida.';
  return null;
}

// Rota simples para verificar se o servidor está ativo.
app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: databasePath });
});

// Lista todas as tarefas, colocando as mais recentes primeiro.
app.get('/api/tasks', (_request, response) => {
  const rows = database.prepare('SELECT * FROM tasks ORDER BY id DESC').all();
  response.json(rows.map(formatTask));
});

// Cadastra uma nova tarefa no banco de dados.
app.post('/api/tasks', (request, response) => {
  const error = validateTask(request.body);
  if (error) return response.status(400).json({ message: error });

  const { title, description = '', dueDate, priority, category } = request.body;
  const result = database.prepare(`
    INSERT INTO tasks (title, description, dueDate, priority, category)
    VALUES (?, ?, ?, ?, ?)
  `).run(String(title).trim(), String(description), dueDate, priority, category);

  const createdTask = database.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(result.lastInsertRowid));
  response.status(201).json(formatTask(createdTask));
});

// Atualiza os dados de uma tarefa existente.
app.put('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id);
  const error = validateTask(request.body);
  if (!Number.isInteger(id) || id <= 0) return response.status(400).json({ message: 'Identificador inválido.' });
  if (error) return response.status(400).json({ message: error });

  const { title, description = '', dueDate, priority, category } = request.body;
  const result = database.prepare(`
    UPDATE tasks SET title = ?, description = ?, dueDate = ?, priority = ?, category = ?
    WHERE id = ?
  `).run(String(title).trim(), String(description), dueDate, priority, category, id);

  if (Number(result.changes) === 0) return response.status(404).json({ message: 'Tarefa não encontrada.' });
  const updatedTask = database.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  response.json(formatTask(updatedTask));
});

// Alterna a tarefa entre pendente e concluída.
app.patch('/api/tasks/:id/toggle', (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id <= 0) return response.status(400).json({ message: 'Identificador inválido.' });

  const task = database.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return response.status(404).json({ message: 'Tarefa não encontrada.' });

  database.prepare('UPDATE tasks SET completed = ? WHERE id = ?').run(task.completed ? 0 : 1, id);
  const updatedTask = database.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  response.json(formatTask(updatedTask));
});

// Exclui definitivamente uma tarefa pelo identificador.
app.delete('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id <= 0) return response.status(400).json({ message: 'Identificador inválido.' });

  const result = database.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  if (Number(result.changes) === 0) return response.status(404).json({ message: 'Tarefa não encontrada.' });
  response.status(204).send();
});

// Consulta uma frase motivacional na API externa Advice Slip.
// Se a internet ou o serviço estiver indisponível, devolve uma frase alternativa.
app.get('/api/motivation', async (_request, response) => {
  try {
    const apiResponse = await fetch('https://api.adviceslip.com/advice', {
      headers: { 'User-Agent': 'TaskEasy/1.0' },
      signal: AbortSignal.timeout(5000)
    });
    if (!apiResponse.ok) throw new Error('A API externa não respondeu corretamente.');
    const data = await apiResponse.json();
    response.json({ message: data.slip?.advice || 'Um passo de cada vez também leva longe.' });
  } catch {
    response.json({ message: 'Pequenos passos também levam a grandes conquistas.' });
  }
});

// Trata erros inesperados sem encerrar o processo do servidor.
app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: 'Ocorreu um erro interno no servidor.' });
});

// Inicia a API e informa no terminal o endereço e o arquivo do banco.
app.listen(PORT, () => {
  console.log(`TaskEasy API disponível em http://localhost:${PORT}`);
  console.log(`Banco de dados local: ${databasePath}`);
});
