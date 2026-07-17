import type { Todo } from '../../domain/entities/Todo';

export interface TodoModel {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string; // ISO String
  priority: 'low' | 'medium' | 'high';
  category: string;
  dueDate?: string; // ISO String
}

export class TodoMapper {
  static toDomain(model: TodoModel): Todo {
    return {
      id: model.id,
      title: model.title,
      description: model.description,
      completed: model.completed,
      createdAt: new Date(model.createdAt),
      priority: model.priority,
      category: model.category,
      dueDate: model.dueDate ? new Date(model.dueDate) : undefined,
    };
  }

  static toModel(domain: Todo): TodoModel {
    return {
      id: domain.id,
      title: domain.title,
      description: domain.description,
      completed: domain.completed,
      createdAt: domain.createdAt.toISOString(),
      priority: domain.priority,
      category: domain.category,
      dueDate: domain.dueDate?.toISOString(),
    };
  }
}
