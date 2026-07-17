import type { TodoRepository } from '../repositories/TodoRepository';
import type { Todo } from '../entities/Todo';

export class ToggleTodoUseCase {
  private todoRepository: TodoRepository;
  constructor(todoRepository: TodoRepository) {
    this.todoRepository = todoRepository;
  }

  async execute(todo: Todo): Promise<Todo> {
    const updatedTodo: Todo = {
      ...todo,
      completed: !todo.completed,
    };
    return this.todoRepository.updateTodo(updatedTodo);
  }
}
