import type { Todo } from '../../domain/entities/Todo';
import type { TodoRepository } from '../../domain/repositories/TodoRepository';
import type { TodoModel } from '../models/TodoModel';
import { TodoMapper } from '../models/TodoModel';

const STORAGE_KEY = 'clean_architecture_todos';

const INITIAL_TODOS: TodoModel[] = [
  {
    id: '1',
    title: 'Architecture Propre (Clean Architecture)',
    description: 'Structurer l\'application avec les couches Domaine, Données et Présentation en respectant l\'inversion de dépendance.',
    completed: true,
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(), // 3 days ago
    priority: 'high',
    category: 'Architecture',
    dueDate: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  },
  {
    id: '2',
    title: 'Design Système & Glassmorphism',
    description: 'Mettre en place un thème sombre premium avec des effets de flou (backdrop-filter) et des dégradés néon élégants.',
    completed: true,
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), // 2 days ago
    priority: 'medium',
    category: 'Design',
    dueDate: new Date(Date.now()).toISOString() // today
  },
  {
    id: '3',
    title: 'Micro-animations réactives',
    description: 'Ajouter des transitions fluides sur le survol, l\'insertion et la suppression des tâches pour une UX vivante.',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    priority: 'high',
    category: 'UX/UI',
    dueDate: new Date(Date.now() + 3600000 * 24 * 2).toISOString() // in 2 days
  },
  {
    id: '4',
    title: 'Finaliser la documentation technique',
    description: 'Décrire la structure du projet, les choix d\'architecture et comment exécuter les tests ou l\'application.',
    completed: false,
    createdAt: new Date().toISOString(),
    priority: 'low',
    category: 'Documentation',
    dueDate: new Date(Date.now() + 3600000 * 24 * 5).toISOString() // in 5 days
  }
];

export class TodoLocalStorageRepository implements TodoRepository {
  private simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 300));
  }

  private getStoredModels(): TodoModel[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_TODOS));
      return INITIAL_TODOS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return INITIAL_TODOS;
    }
  }

  private saveStoredModels(models: TodoModel[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(models));
  }

  async getTodos(): Promise<Todo[]> {
    await this.simulateDelay();
    const models = this.getStoredModels();
    return models.map(TodoMapper.toDomain);
  }

  async saveTodos(todos: Todo[]): Promise<void> {
    await this.simulateDelay();
    const models = todos.map(TodoMapper.toModel);
    this.saveStoredModels(models);
  }

  async addTodo(todo: Todo): Promise<Todo> {
    await this.simulateDelay();
    const models = this.getStoredModels();
    models.unshift(TodoMapper.toModel(todo));
    this.saveStoredModels(models);
    return todo;
  }

  async updateTodo(todo: Todo): Promise<Todo> {
    await this.simulateDelay();
    const models = this.getStoredModels();
    const index = models.findIndex(m => m.id === todo.id);
    if (index !== -1) {
      models[index] = TodoMapper.toModel(todo);
      this.saveStoredModels(models);
    }
    return todo;
  }

  async deleteTodo(id: string): Promise<void> {
    await this.simulateDelay();
    const models = this.getStoredModels();
    const filtered = models.filter(m => m.id !== id);
    this.saveStoredModels(filtered);
  }
}
