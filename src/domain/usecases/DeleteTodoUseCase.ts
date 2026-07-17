import type { TodoRepository } from '../repositories/TodoRepository';

export class DeleteTodoUseCase {
  private todoRepository: TodoRepository;
  constructor(todoRepository: TodoRepository) {
    this.todoRepository = todoRepository;
  }

  async execute(id: string): Promise<void> {
    return this.todoRepository.deleteTodo(id);
  }
}
