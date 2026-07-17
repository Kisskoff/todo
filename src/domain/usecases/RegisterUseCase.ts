import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class RegisterUseCase {
  private authRepository: AuthRepository;

  constructor(authRepository: AuthRepository) {
    this.authRepository = authRepository;
  }

  async execute(name: string, email: string, password: string): Promise<User> {
    if (!name.trim() || !email.trim() || !password.trim()) {
      throw new Error('Tous les champs sont obligatoires.');
    }
    if (!email.includes('@')) {
      throw new Error('Veuillez entrer une adresse email valide.');
    }
    if (password.length < 6) {
      throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
    }
    return this.authRepository.register(name.trim(), email.trim(), password);
  }
}
