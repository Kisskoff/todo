import { TodoLocalStorageRepository } from '../data/repositories/TodoLocalStorageRepository';
import { GetTodosUseCase } from '../domain/usecases/GetTodosUseCase';
import { AddTodoUseCase } from '../domain/usecases/AddTodoUseCase';
import { ToggleTodoUseCase } from '../domain/usecases/ToggleTodoUseCase';
import { DeleteTodoUseCase } from '../domain/usecases/DeleteTodoUseCase';
import { UpdateTodoUseCase } from '../domain/usecases/UpdateTodoUseCase';

// Auth
import { AuthLocalStorageRepository } from '../data/repositories/AuthLocalStorageRepository';
import { LoginUseCase } from '../domain/usecases/LoginUseCase';
import { RegisterUseCase } from '../domain/usecases/RegisterUseCase';
import { GetCurrentUserUseCase } from '../domain/usecases/GetCurrentUserUseCase';
import { LogoutUseCase } from '../domain/usecases/LogoutUseCase';

const todoRepository = new TodoLocalStorageRepository();
const authRepository = new AuthLocalStorageRepository();

export const diContainer = {
  getTodosUseCase: new GetTodosUseCase(todoRepository),
  addTodoUseCase: new AddTodoUseCase(todoRepository),
  toggleTodoUseCase: new ToggleTodoUseCase(todoRepository),
  deleteTodoUseCase: new DeleteTodoUseCase(todoRepository),
  updateTodoUseCase: new UpdateTodoUseCase(todoRepository),
  
  // Auth
  loginUseCase: new LoginUseCase(authRepository),
  registerUseCase: new RegisterUseCase(authRepository),
  getCurrentUserUseCase: new GetCurrentUserUseCase(authRepository),
  logoutUseCase: new LogoutUseCase(authRepository),
};

export type DIContainer = typeof diContainer;
