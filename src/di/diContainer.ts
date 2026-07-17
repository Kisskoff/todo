import { TodoLocalStorageRepository } from '../data/repositories/TodoLocalStorageRepository';
import { GetTodosUseCase } from '../domain/usecases/GetTodosUseCase';
import { AddTodoUseCase } from '../domain/usecases/AddTodoUseCase';
import { ToggleTodoUseCase } from '../domain/usecases/ToggleTodoUseCase';
import { DeleteTodoUseCase } from '../domain/usecases/DeleteTodoUseCase';
import { UpdateTodoUseCase } from '../domain/usecases/UpdateTodoUseCase';

const todoRepository = new TodoLocalStorageRepository();

export const diContainer = {
  getTodosUseCase: new GetTodosUseCase(todoRepository),
  addTodoUseCase: new AddTodoUseCase(todoRepository),
  toggleTodoUseCase: new ToggleTodoUseCase(todoRepository),
  deleteTodoUseCase: new DeleteTodoUseCase(todoRepository),
  updateTodoUseCase: new UpdateTodoUseCase(todoRepository),
};

export type DIContainer = typeof diContainer;
