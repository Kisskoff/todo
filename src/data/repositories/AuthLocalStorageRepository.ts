import type { User } from '../../domain/entities/User';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';

const USERS_STORAGE_KEY = 'clean_architecture_registered_users';
const SESSION_STORAGE_KEY = 'clean_architecture_active_user';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // simulating hashes for demo simplicity
}

export class AuthLocalStorageRepository implements AuthRepository {
  private simulateDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 400));
  }

  private getStoredUsers(): UserRecord[] {
    const data = localStorage.getItem(USERS_STORAGE_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  private saveStoredUsers(users: UserRecord[]): void {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }

  async login(email: string, password: string): Promise<User> {
    await this.simulateDelay();
    const users = this.getStoredUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error('Aucun compte trouvé avec cet email.');
    }

    if (user.passwordHash !== password) {
      throw new Error('Mot de passe incorrect.');
    }

    const domainUser: User = {
      id: user.id,
      name: user.name,
      email: user.email,
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(domainUser));
    return domainUser;
  }

  async register(name: string, email: string, password: string): Promise<User> {
    await this.simulateDelay();
    const users = this.getStoredUsers();
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());

    if (exists) {
      throw new Error('Cet email est déjà utilisé par un autre compte.');
    }

    const newUserRecord: UserRecord = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      name,
      email,
      passwordHash: password, // Store password directly as fake "hash"
    };

    users.push(newUserRecord);
    this.saveStoredUsers(users);

    const domainUser: User = {
      id: newUserRecord.id,
      name: newUserRecord.name,
      email: newUserRecord.email,
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(domainUser));
    return domainUser;
  }

  async getCurrentUser(): Promise<User | null> {
    await this.simulateDelay();
    const session = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!session) return null;
    try {
      return JSON.parse(session);
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    await this.simulateDelay();
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}
