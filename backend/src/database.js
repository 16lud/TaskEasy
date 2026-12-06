// Importa ferramentas nativas do Node.js para trabalhar com caminhos e arquivos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Importa o banco SQLite que já faz parte do Node.js 22.13 ou superior.
import { DatabaseSync } from 'node:sqlite';

// Descobre a pasta deste arquivo para montar um caminho seguro até o banco.
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const dataDirectory = path.resolve(currentDirectory, '../data');

// Cria a pasta data caso ela ainda não exista.
fs.mkdirSync(dataDirectory, { recursive: true });

// Abre (ou cria na primeira execução) o arquivo que guarda os dados localmente.
const databasePath = path.join(dataDirectory, 'taskeasy.db');
export const database = new DatabaseSync(databasePath);

// Cria a tabela de tarefas. IF NOT EXISTS evita recriá-la a cada inicialização.
database.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    dueDate TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('Baixa', 'Média', 'Alta')),
    category TEXT NOT NULL CHECK (category IN ('Estudos', 'Trabalho', 'Pessoal')),
    completed INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Exporta também o caminho para facilitar a conferência durante o desenvolvimento.
export { databasePath };
