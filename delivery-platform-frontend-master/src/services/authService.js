// Base de données des utilisateurs (simulée)
const USERS_DB = [
  {
    id: 1,
    username: 'admin',
    password: 'admin123',
    role: 'ADMIN',
    firstName: 'Administrateur',
    lastName: 'Système',
    email: 'admin@delivery.com'
  },
  {
    id: 2,
    username: 'livreur1',
    password: 'livreur123',
    role: 'DELIVERY_PERSON',
    firstName: 'Assaad',
    lastName: 'Taoussi',
    email: 'assaad@delivery.com',
    deliveryPersonId: 1,
    vehicleType: 'Moto'
  },
  {
    id: 3,
    username: 'client1',
    password: 'client123',
    role: 'CLIENT',
    firstName: 'Zakaria',
    lastName: 'Alaoui',
    email: 'zakaria@gmail.com',
    clientId: 1,
    address: '15 Avenue Mohammed V, Rabat'
  }
];

class AuthService {
  // Authentifier un utilisateur
  authenticate(username, password) {
    const user = USERS_DB.find(
      u => u.username === username && u.password === password
    );
    
    if (user) {
      // Créer un faux token JWT (base64)
      const token = btoa(JSON.stringify({
        userId: user.id,
        username: user.username,
        role: user.role,
        exp: Date.now() + 24 * 60 * 60 * 1000 // 24h
      }));
      
      // Sauvegarder dans localStorage
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { success: true, user, token };
    }
    
    return { success: false, message: 'Identifiants incorrects' };
  }

  // Récupérer l'utilisateur connecté
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Récupérer le token
  getToken() {
    return localStorage.getItem('auth_token');
  }

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated() {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Vérifier le rôle
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  // Vérifier plusieurs rôles
  hasAnyRole(roles) {
    const user = this.getCurrentUser();
    return user && roles.includes(user.role);
  }

  // Déconnexion
  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  // Rediriger vers le dashboard approprié
  getDefaultRoute() {
    const user = this.getCurrentUser();
    if (!user) return '/login';
    
    switch (user.role) {
      case 'ADMIN':
        return '/admin-dashboard';
      case 'DELIVERY_PERSON':
        return '/delivery-dashboard';
      case 'CLIENT':
        return '/client-dashboard';
      default:
        return '/login';
    }
  }
}

export default new AuthService();