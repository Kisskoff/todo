import type { TodoRepository } from '../repositories/TodoRepository';
import type { Todo } from '../entities/Todo';

export class UpdateTodoUseCase {
  private todoRepository: TodoRepository;
  constructor(todoRepository: TodoRepository) {
    this.todoRepository = todoRepository;
  }

  async execute(todo: Todo): Promise<Todo> {
    if (!todo.title.trim()) {
      throw new Error('Todo title cannot be empty.');
    }
    return this.todoRepository.updateTodo(todo);
  }
}
