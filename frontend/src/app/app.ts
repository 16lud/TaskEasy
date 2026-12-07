// Importa os recursos necessários do Angular para criar o componente,
// fazer requisições HTTP e controlar atualizações da tela.
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

// Define o formato de cada tarefa usada pelo frontend.
interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  priority: 'Baixa' | 'Média' | 'Alta';
  category: 'Estudos' | 'Trabalho' | 'Pessoal';
  completed: boolean;
}

// Define os campos do formulário de criação e edição.
type TaskForm = Omit<Task, 'id' | 'completed'>;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  // Guarda todas as tarefas recebidas do banco de dados.
  tasks: Task[] = [];

  // Guarda os valores digitados nos campos de pesquisa e filtro.
  searchText = '';
  statusFilter: 'Todas' | 'Pendentes' | 'Concluídas' = 'Todas';
  categoryFilter = 'Todas';
  priorityFilter = 'Todas';

  // Controla a abertura do formulário e identifica uma edição em andamento.
  showForm = false;
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  motivation = 'Pequenos passos também levam a grandes conquistas.';

  // Valores iniciais do formulário de tarefa.
  form: TaskForm = this.emptyForm();

  constructor(private http: HttpClient, private changeDetector: ChangeDetectorRef) {}

  // Ao abrir a aplicação, busca as tarefas salvas e a frase motivacional.
  ngOnInit(): void {
    this.loadTasks();
    this.loadMotivation();
  }

  // Retorna um formulário vazio para cadastro de uma nova tarefa.
  private emptyForm(): TaskForm {
    return {
      title: '',
      description: '',
      dueDate: '',
      priority: 'Média',
      category: 'Estudos'
    };
  }

  // Solicita ao backend a lista atualizada de tarefas.
  async loadTasks(): Promise<void> {
    this.loading = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch('/api/tasks', { signal: controller.signal });
      if (!response.ok) throw new Error('Não foi possível carregar as tarefas.');
      this.tasks = await response.json() as Task[];
      this.errorMessage = '';
    } catch {
      this.errorMessage = 'Não foi possível carregar as tarefas. Confira se o backend está iniciado.';
    } finally {
      window.clearTimeout(timeoutId);
      this.loading = false;
      this.changeDetector.detectChanges();
    }
  }

  // Busca uma frase na API externa. O backend oferece uma frase alternativa se a internet falhar.
  loadMotivation(): void {
    this.http.get<{ message: string }>('/api/motivation').subscribe({
      next: (response) => this.motivation = response.message,
      error: () => this.motivation = 'Pequenos passos também levam a grandes conquistas.'
    });
  }

  // Calcula os números dos cartões do Dashboard com base nas tarefas reais.
  get totalTasks(): number { return this.tasks.length; }
  get completedTasks(): number { return this.tasks.filter(task => task.completed).length; }
  get pendingTasks(): number { return this.tasks.filter(task => !task.completed).length; }

  // Aplica pesquisa, situação, categoria e prioridade antes de mostrar as tarefas.
  get filteredTasks(): Task[] {
    const term = this.searchText.trim().toLocaleLowerCase('pt-BR');
    return this.tasks.filter(task => {
      const matchesText = !term || task.title.toLocaleLowerCase('pt-BR').includes(term)
        || task.description.toLocaleLowerCase('pt-BR').includes(term);
      const matchesStatus = this.statusFilter === 'Todas'
        || (this.statusFilter === 'Pendentes' && !task.completed)
        || (this.statusFilter === 'Concluídas' && task.completed);
      const matchesCategory = this.categoryFilter === 'Todas' || task.category === this.categoryFilter;
      const matchesPriority = this.priorityFilter === 'Todas' || task.priority === this.priorityFilter;
      return matchesText && matchesStatus && matchesCategory && matchesPriority;
    });
  }

  // Abre o formulário no modo de cadastro.
  openNewTask(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.errorMessage = '';
    this.showForm = true;
  }

  // Copia os dados da tarefa selecionada para o formulário de edição.
  editTask(task: Task): void {
    this.editingId = task.id;
    this.form = {
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      priority: task.priority,
      category: task.category
    };
    this.errorMessage = '';
    this.showForm = true;
  }

  // Valida os campos e envia a tarefa para ser criada ou atualizada no banco.
  async saveTask(): Promise<void> {
    if (this.saving) return;

    if (!this.form.title.trim() || !this.form.dueDate) {
      this.errorMessage = 'Preencha o título e a data da tarefa.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    const wasEditing = this.editingId !== null;
    const editingId = this.editingId;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(editingId === null ? '/api/tasks' : `/api/tasks/${editingId}`, {
        method: editingId === null ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form),
        signal: controller.signal
      });

      if (!response.ok) {
        const responseBody = await response.json().catch(() => null);
        throw new Error(responseBody?.message || 'Não foi possível salvar a tarefa.');
      }

      this.saving = false;
      this.showForm = false;
      this.editingId = null;
      this.successMessage = wasEditing ? 'Tarefa atualizada com sucesso!' : 'Tarefa cadastrada com sucesso!';
      this.loadTasks();
    } catch (error) {
      this.saving = false;
      this.errorMessage = error instanceof Error && error.name === 'AbortError'
        ? 'A conexão demorou demais. Confira se o backend está iniciado e tente novamente.'
        : error instanceof Error
          ? error.message
          : 'Não foi possível salvar a tarefa.';
    } finally {
      window.clearTimeout(timeoutId);
      this.changeDetector.detectChanges();
    }
  }

  // Pede confirmação antes de excluir uma tarefa permanentemente.
  deleteTask(task: Task): void {
    if (!confirm(`Deseja realmente excluir a tarefa "${task.title}"?`)) return;
    this.http.delete(`/api/tasks/${task.id}`).subscribe({
      next: () => {
        this.successMessage = 'Tarefa excluída.';
        this.loadTasks();
      },
      error: () => this.errorMessage = 'Não foi possível excluir a tarefa.'
    });
  }

  // Alterna a situação entre pendente e concluída no banco de dados.
  toggleTask(task: Task): void {
    this.http.patch<Task>(`/api/tasks/${task.id}/toggle`, {}).subscribe({
      next: () => this.loadTasks(),
      error: () => this.errorMessage = 'Não foi possível atualizar a situação da tarefa.'
    });
  }

  // Limpa os filtros para voltar a exibir todas as tarefas.
  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'Todas';
    this.categoryFilter = 'Todas';
    this.priorityFilter = 'Todas';
  }

  // Fecha o formulário sem salvar alterações.
  closeForm(): void {
    if (this.saving) return;
    this.showForm = false;
    this.errorMessage = '';
  }

  // Converte a data ISO para o formato brasileiro exibido na tela.
  formatDate(date: string): string {
    if (!date) return '';
    return new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR');
  }
}
