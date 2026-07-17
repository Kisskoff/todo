import type { AuthRepository } from '../repositories/AuthRepository';
import type { User } from '../entities/User';

export class LoginUseCase {
  private authRepository: AuthRepository;

  constructor(authRepository: AuthRepository) {
    this.authRepository = authRepository;
  }

  async execute(email: string, password: string): Promise<User> {
    if (!email.trim() || !password.trim()) {
      throw new Error('L\'email et le mot de passe ne peuvent pas être vides.');
    }
    if (!email.includes('@')) {
      throw new Error('Veuillez entrer une adresse email valide.');
    }
    return this.authRepository.login(email.trim(), password);
  }
}
