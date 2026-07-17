import { useState } from 'react';
import { Sparkles, AlertCircle, X, Mail, Lock, User as UserIcon } from 'lucide-react';
import { diContainer } from '../../di/diContainer';
import type { User } from '../../domain/entities/User';

interface AuthPageProps {
  onAuthSuccess: (user: User) => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState<string>('');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let loggedInUser: User;
      if (authMode === 'login') {
        loggedInUser = await diContainer.loginUseCase.execute(authEmail, authPassword);
      } else {
        loggedInUser = await diContainer.registerUseCase.execute(authName, authEmail, authPassword);
      }
      
      onAuthSuccess(loggedInUser);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de l\'authentification.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg-decorations">
        <div className="blob-1"></div>
        <div className="blob-2"></div>
      </div>

      <div className="glass-card auth-card">
        <header className="auth-header">
          <div className="badge-glow"><Sparkles size={14} /> Sécurisé par LocalStorage</div>
          <h1>Neo<span>Todo</span></h1>
          <p>Connectez-vous pour commencer à structurer vos journées.</p>
        </header>

        {error && (
          <div className="error-alert auth-error">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button type="button" className="close-btn" onClick={() => setError(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="auth-form">
          {authMode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name">Nom complet</label>
              <div className="input-with-icon">
                <UserIcon className="input-icon" size={18} />
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Ex: Jean Dupont"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required={authMode === 'register'}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Adresse Email</label>
            <div className="input-with-icon">
              <Mail className="input-icon" size={18} />
              <input
                id="auth-email"
                type="email"
                placeholder="Ex: jean.dupont@email.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Mot de passe</label>
            <div className="input-with-icon">
              <Lock className="input-icon" size={18} />
              <input
                id="auth-password"
                type="password"
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary glow-btn auth-submit" disabled={isLoading}>
            {isLoading ? (
              <span className="btn-spinner"></span>
            ) : authMode === 'login' ? (
              'Se connecter'
            ) : (
              'Créer mon compte'
            )}
          </button>
        </form>

        <footer className="auth-footer-toggle">
          {authMode === 'login' ? (
            <p>
              Pas encore de compte ?{' '}
              <button 
                type="button" 
                onClick={() => {
                  setAuthMode('register');
                  setError(null);
                }}
              >
                Créer un compte
              </button>
            </p>
          ) : (
            <p>
              Déjà un compte ?{' '}
              <button 
                type="button" 
                onClick={() => {
                  setAuthMode('login');
                  setError(null);
                }}
              >
                Se connecter
              </button>
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}
