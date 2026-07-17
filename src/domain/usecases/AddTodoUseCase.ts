import type { TodoRepository } from '../repositories/TodoRepository';
import type { Todo } from '../entities/Todo';

export class AddTodoUseCase {
  private todoRepository: TodoRepository;
  constructor(todoRepository: TodoRepository) {
    this.todoRepository = todoRepository;
  }

  async execute(todoData: Omit<Todo, 'id' | 'createdAt' | 'completed'>): Promise<Todo> {
    if (!todoData.title.trim()) {
      throw new Error('Todo title cannot be empty.');
    }

    const newTodo: Todo = {
      ...todoData,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      completed: false,
      createdAt: new Date(),
    };

    return this.todoRepository.addTodo(newTodo);
  }
}
