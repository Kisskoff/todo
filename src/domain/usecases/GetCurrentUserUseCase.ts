import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class GetCurrentUserUseCase {
  private authRepository: AuthRepository;

  constructor(authRepository: AuthRepository) {
    this.authRepository = authRepository;
  }

  async execute(): Promise<User | null> {
    return this.authRepository.getCurrentUser();
  }
}
