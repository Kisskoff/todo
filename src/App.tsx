import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Check, 
  Trash2, 
  Edit2, 
  Calendar, 
  AlertCircle, 
  Search, 
  Folder, 
  X, 
  Sparkles, 
  Clock, 
  SlidersHorizontal,
  ChevronDown,
  RotateCcw,
  CheckSquare,
  Square,
  Mail,
  Lock,
  User as UserIcon,
  LogOut
} from 'lucide-react';
import { diContainer } from './di/diContainer';
import type { Todo } from './domain/entities/Todo';
import type { User } from './domain/entities/User';
import './App.css';

function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Auth Form State
  const [authName, setAuthName] = useState<string>('');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  
  // Todo State
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Todo Form State
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('');
  const [formPriority, setFormPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [formDueDate, setFormDueDate] = useState<string>('');
  
  // Editing state
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  // Check user session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const user = await diContainer.getCurrentUserUseCase.execute();
        setCurrentUser(user);
        if (user) {
          await fetchTodos();
        }
      } catch (err: any) {
        console.error(err);
      } finally {
        setIsAuthChecking(false);
      }
    };
    checkSession();
  }, []);

  // Fetch Todos
  const fetchTodos = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await diContainer.getTodosUseCase.execute();
      setTodos(list);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erreur lors du chargement des tâches.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper: date format for HTML input
  const formatDateForInput = (date?: Date): string => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Helper: check if a date is overdue
  const isOverdue = (date?: Date): boolean => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  // Auth Handlers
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
      
      setCurrentUser(loggedInUser);
      
      // Clear forms
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
      
      // Load user's todos
      await fetchTodos();
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de l\'authentification.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await diContainer.logoutUseCase.execute();
      setCurrentUser(null);
      setTodos([]);
      resetFilters();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la déconnexion.');
    } finally {
      setIsLoading(false);
    }
  };

  // Todo Handlers
  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setError('Le titre ne peut pas être vide.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const dueDate = formDueDate ? new Date(formDueDate) : undefined;
      const category = formCategory.trim() || 'Général';

      if (editingTodo) {
        // Update mode
        const updated: Todo = {
          ...editingTodo,
          title: formTitle.trim(),
          description: formDescription.trim() || undefined,
          category,
          priority: formPriority,
          dueDate,
        };
        const result = await diContainer.updateTodoUseCase.execute(updated);
        setTodos(prev => prev.map(t => t.id === result.id ? result : t));
        setEditingTodo(null);
      } else {
        // Add mode
        const newTodoData = {
          title: formTitle.trim(),
          description: formDescription.trim() || undefined,
          category,
          priority: formPriority,
          dueDate,
        };
        const result = await diContainer.addTodoUseCase.execute(newTodoData);
        setTodos(prev => [result, ...prev]);
      }

      // Reset Form
      setFormTitle('');
      setFormDescription('');
      setFormCategory('');
      setFormPriority('medium');
      setFormDueDate('');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la sauvegarde de la tâche.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    setIsLoading(true);
    try {
      const result = await diContainer.toggleTodoUseCase.execute(todo);
      setTodos(prev => prev.map(t => t.id === result.id ? result : t));
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la modification de la tâche.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) return;
    setIsLoading(true);
    try {
      await diContainer.deleteTodoUseCase.execute(id);
      setTodos(prev => prev.filter(t => t.id !== id));
      if (editingTodo?.id === id) {
        handleCancelEdit();
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la suppression.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setFormTitle(todo.title);
    setFormDescription(todo.description || '');
    setFormCategory(todo.category);
    setFormPriority(todo.priority);
    setFormDueDate(formatDateForInput(todo.dueDate));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingTodo(null);
    setFormTitle('');
    setFormDescription('');
    setFormCategory('');
    setFormPriority('medium');
    setFormDueDate('');
  };

  // Dynamic values
  const uniqueCategories = useMemo(() => {
    const cats = todos.map(t => t.category).filter(Boolean);
    return Array.from(new Set(cats));
  }, [todos]);

  // Statistics
  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const highPriority = todos.filter(t => !t.completed && t.priority === 'high').length;
    const overdueCount = todos.filter(t => !t.completed && t.dueDate && isOverdue(t.dueDate)).length;

    return { total, completed, completionRate, highPriority, overdueCount };
  }, [todos]);

  // Filter & Sort logic
  const filteredAndSortedTodos = useMemo(() => {
    let result = [...todos];

    // 1. Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(query) ||
          (t.description && t.description.toLowerCase().includes(query))
      );
    }

    // 2. Filter Category
    if (filterCategory !== 'all') {
      result = result.filter(t => t.category === filterCategory);
    }

    // 3. Filter Priority
    if (filterPriority !== 'all') {
      result = result.filter(t => t.priority === filterPriority);
    }

    // 4. Filter Status
    if (filterStatus === 'completed') {
      result = result.filter(t => t.completed);
    } else if (filterStatus === 'active') {
      result = result.filter(t => !t.completed);
    }

    // 5. Sorting
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === 'priority') {
        comparison = priorityWeight[a.priority] - priorityWeight[b.priority];
      } else if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [todos, searchQuery, filterCategory, filterPriority, filterStatus, sortBy, sortOrder]);

  const resetFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterPriority('all');
    setFilterStatus('all');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  // 1. Screen: Loading Session State
  if (isAuthChecking) {
    return (
      <div className="auth-loading-screen">
        <div className="spinner"></div>
        <p>Vérification de la session en cours...</p>
      </div>
    );
  }

  // 2. Screen: Authentication (Login / Register)
  if (!currentUser) {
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
              <button className="close-btn" onClick={() => setError(null)}><X size={16} /></button>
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

  // 3. Screen: Dashboard (Logged In)
  return (
    <div className="dashboard-container">
      {/* Header section with abstract mesh background */}
      <header className="hero-section">
        <div className="hero-grid">
          <div className="title-area">
            <div className="user-profile-badge">
              <div className="avatar">
                {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
              </div>
              <span className="welcome-text">Bonjour, {currentUser.name}</span>
              <button 
                className="logout-icon-btn" 
                title="Se déconnecter" 
                onClick={handleLogout}
                disabled={isLoading}
              >
                <LogOut size={16} />
              </button>
            </div>
            <h1>Neo<span>Todo</span></h1>
            <p>Gestionnaire de tâches ultra-fluide au design premium et structuré.</p>
          </div>
          
          {/* Real-time stats panel */}
          <div className="stats-panel">
            <div className="stat-card">
              <span className="stat-value">{stats.completed}/{stats.total}</span>
              <span className="stat-label">Tâches Terminées</span>
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${stats.completionRate}%` }}
                ></div>
              </div>
              <span className="progress-percentage">{stats.completionRate}%</span>
            </div>

            <div className="mini-stats">
              <div className="mini-stat-item priority-high-item">
                <span className="mini-val">{stats.highPriority}</span>
                <span className="mini-label">Priorité Haute</span>
              </div>
              <div className="mini-stat-item overdue-item">
                <span className="mini-val">{stats.overdueCount}</span>
                <span className="mini-label">En retard</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Global alert for errors */}
      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button className="close-btn" onClick={() => setError(null)}><X size={16} /></button>
        </div>
      )}

      {/* Main Layout Area */}
      <main className="content-layout">
        {/* Left Column: Input Form */}
        <section className="form-column">
          <div className="glass-card sticky-card">
            <div className="card-header">
              <h2>{editingTodo ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2>
              <p className="card-subtitle">
                {editingTodo ? 'Ajustez les détails de votre tâche' : 'Ajoutez un nouvel objectif à votre liste'}
              </p>
            </div>

            <form onSubmit={handleAddOrUpdate} className="todo-form">
              <div className="form-group">
                <label htmlFor="todo-title">Titre *</label>
                <input
                  id="todo-title"
                  type="text"
                  placeholder="Ex: Rédiger le rapport technique..."
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="todo-desc">Description</label>
                <textarea
                  id="todo-desc"
                  placeholder="Ajoutez des détails ou notes supplémentaires..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="todo-cat">Catégorie</label>
                  <input
                    id="todo-cat"
                    type="text"
                    placeholder="Ex: Architecture, Design..."
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    list="category-suggestions"
                    maxLength={30}
                  />
                  <datalist id="category-suggestions">
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label htmlFor="todo-due">Date d'échéance</label>
                  <input
                    id="todo-due"
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Niveau de Priorité</label>
                <div className="priority-selector">
                  {(['low', 'medium', 'high'] as const).map((prio) => (
                    <label 
                      key={prio} 
                      className={`prio-btn ${formPriority === prio ? 'active' : ''} prio-${prio}`}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={prio}
                        checked={formPriority === prio}
                        onChange={() => setFormPriority(prio)}
                        className="sr-only"
                      />
                      <span className="dot"></span>
                      {prio === 'low' && 'Basse'}
                      {prio === 'medium' && 'Moyenne'}
                      {prio === 'high' && 'Haute'}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                {editingTodo ? (
                  <>
                    <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
                      Annuler
                    </button>
                    <button type="submit" className="btn-primary glow-btn" disabled={isLoading}>
                      <Check size={18} /> Sauvegarder
                    </button>
                  </>
                ) : (
                  <button type="submit" className="btn-primary glow-btn" disabled={isLoading}>
                    <Plus size={18} /> Ajouter la tâche
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* Right Column: List & Filters */}
        <section className="list-column">
          {/* Controls / Filter Bar */}
          <div className="glass-card controls-card">
            <div className="search-bar">
              <Search className="search-icon" size={18} />
              <input
                type="text"
                placeholder="Rechercher une tâche par titre ou description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="clear-search" onClick={() => setSearchQuery('')}>
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="filters-grid">
              <div className="filter-item">
                <label>Statut</label>
                <div className="select-wrapper">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option value="all">Tous les statuts</option>
                    <option value="active">Actives</option>
                    <option value="completed">Terminées</option>
                  </select>
                  <ChevronDown className="select-arrow" size={14} />
                </div>
              </div>

              <div className="filter-item">
                <label>Priorité</label>
                <div className="select-wrapper">
                  <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                    <option value="all">Toutes les priorités</option>
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                  </select>
                  <ChevronDown className="select-arrow" size={14} />
                </div>
              </div>

              <div className="filter-item">
                <label>Catégorie</label>
                <div className="select-wrapper">
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                    <option value="all">Toutes les catégories</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <ChevronDown className="select-arrow" size={14} />
                </div>
              </div>

              <div className="filter-item">
                <label>Trier par</label>
                <div className="sort-group">
                  <div className="select-wrapper flex-grow">
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="createdAt">Date de création</option>
                      <option value="dueDate">Date d'échéance</option>
                      <option value="priority">Priorité</option>
                      <option value="title">Alphabétique</option>
                    </select>
                    <ChevronDown className="select-arrow" size={14} />
                  </div>
                  <button 
                    className="sort-order-toggle"
                    title={sortOrder === 'asc' ? 'Ordre croissant' : 'Ordre décroissant'}
                    onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  >
                    <SlidersHorizontal 
                      size={16} 
                      style={{ transform: sortOrder === 'desc' ? 'scaleY(-1)' : 'none', transition: 'transform 0.2s' }} 
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Chips indicator if filters are active */}
            {(searchQuery || filterCategory !== 'all' || filterPriority !== 'all' || filterStatus !== 'all') && (
              <div className="active-filters-bar">
                <span className="active-filters-label">Filtres actifs :</span>
                <button className="reset-filters-btn" onClick={resetFilters}>
                  <RotateCcw size={12} /> Réinitialiser
                </button>
              </div>
            )}
          </div>

          {/* Task cards wrapper */}
          <div className="tasks-feed">
            {isLoading && todos.length === 0 ? (
              // Skeletal Loaders
              Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="skeleton-card">
                  <div className="skeleton-checkbox"></div>
                  <div className="skeleton-content">
                    <div className="skeleton-title"></div>
                    <div className="skeleton-text"></div>
                    <div className="skeleton-badges">
                      <div className="skeleton-badge"></div>
                      <div className="skeleton-badge"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : filteredAndSortedTodos.length === 0 ? (
              // Empty State
              <div className="empty-state glass-card">
                <Folder size={48} className="empty-icon" />
                <h3>Aucune tâche trouvée</h3>
                <p>Modifiez vos filtres ou créez une nouvelle tâche pour commencer à vous organiser.</p>
                {(searchQuery || filterCategory !== 'all' || filterPriority !== 'all' || filterStatus !== 'all') && (
                  <button className="btn-secondary" onClick={resetFilters}>
                    Effacer les filtres
                  </button>
                )}
              </div>
            ) : (
              // Todo items
              filteredAndSortedTodos.map((todo) => {
                const isTodoOverdue = !todo.completed && todo.dueDate && isOverdue(todo.dueDate);
                return (
                  <div 
                    key={todo.id} 
                    className={`task-card glass-card ${todo.completed ? 'completed' : ''} ${editingTodo?.id === todo.id ? 'editing' : ''}`}
                  >
                    {/* Completion checkbox check toggle button */}
                    <button 
                      type="button"
                      className={`custom-checkbox ${todo.completed ? 'checked' : ''}`}
                      onClick={() => handleToggleComplete(todo)}
                      title={todo.completed ? 'Marquer comme non complétée' : 'Marquer comme complétée'}
                    >
                      {todo.completed ? (
                        <CheckSquare className="checkbox-icon checked-icon" size={22} />
                      ) : (
                        <Square className="checkbox-icon unchecked-icon" size={22} />
                      )}
                    </button>

                    <div className="task-body">
                      <div className="task-header-row">
                        <h3 className="task-title">{todo.title}</h3>
                        <div className="task-actions">
                          <button 
                            className="action-btn edit-btn" 
                            title="Modifier la tâche"
                            onClick={() => handleStartEdit(todo)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            className="action-btn delete-btn" 
                            title="Supprimer la tâche"
                            onClick={() => handleDelete(todo.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {todo.description && (
                        <p className="task-description">{todo.description}</p>
                      )}

                      <div className="task-footer">
                        {/* Category badge */}
                        <span className="task-badge category-badge">
                          <Folder size={12} /> {todo.category}
                        </span>

                        {/* Priority badge */}
                        <span className={`task-badge priority-badge prio-${todo.priority}`}>
                          <span className="dot"></span>
                          {todo.priority === 'low' && 'Basse'}
                          {todo.priority === 'medium' && 'Moyenne'}
                          {todo.priority === 'high' && 'Haute'}
                        </span>

                        {/* Due Date badge */}
                        {todo.dueDate && (
                          <span className={`task-badge date-badge ${isTodoOverdue ? 'overdue' : ''}`}>
                            <Calendar size={12} />
                            {new Date(todo.dueDate).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                            })}
                            {isTodoOverdue && ' (En retard)'}
                          </span>
                        )}

                        {/* Created at date */}
                        <span className="created-at-label" title="Date de création">
                          <Clock size={11} />
                          Créée le {new Date(todo.createdAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer-credits">
        <p>&copy; {new Date().getFullYear()} NeoTodo. Conçu avec soin en Clean Architecture.</p>
      </footer>
    </div>
  );
}

export default App;
