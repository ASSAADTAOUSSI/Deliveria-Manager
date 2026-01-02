import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { useTheme } from '../../context/ThemeContext';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // For email login, extract username from email or use email as username
    const username = email.includes('@') ? email.split('@')[0] : email;
    const result = authService.authenticate(username, password);
    
    if (result.success) {
      navigate(authService.getDefaultRoute());
    } else {
      setError(result.message);
    }
  };

  const handleGoogleLogin = () => {
    // Placeholder for Google OAuth integration
    alert('Google login coming soon!');
  };

  const quickLogin = (user, pass) => {
    setEmail(user.includes('@') ? user : `${user}@delivery.com`);
    setPassword(pass);
    const result = authService.authenticate(user, pass);
    if (result.success) {
      navigate(authService.getDefaultRoute());
    }
  };

  return (
    <div className="login-container">
      {/* Theme Toggle Button */}
      <button 
        className="login-theme-toggle"
        onClick={toggleTheme}
        title={isDarkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
        aria-label={isDarkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
      >
        <i className={isDarkMode ? 'fas fa-sun' : 'fas fa-moon'}></i>
      </button>

      {/* Left Side - Login Form */}
      <div className="login-form-section">
        <div className="login-form-content">
          <h1 className="login-title">
            <i className="fas fa-shipping-fast" style={{ marginRight: '12px', color: '#667eea' }}></i>
            Bienvenue sur Deliveria-manager
          </h1>
          <p className="login-subtitle">
            Commencez maintenant, c'est gratuit. Aucune carte de crédit nécessaire.
          </p>

          {error && (
            <div className="login-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <button 
            type="button" 
            className="google-login-btn"
            onClick={handleGoogleLogin}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.96-2.184l-2.908-2.258c-.806.54-1.837.86-3.052.86-2.347 0-4.33-1.585-5.04-3.716H.957v2.332C2.438 15.983 5.482 18 9 18z" fill="#34A853"/>
              <path d="M3.96 10.702c-.18-.54-.282-1.117-.282-1.702s.102-1.162.282-1.702V4.966H.957C.348 5.988.5 7.16.5 8.5s.152 2.512.457 3.534l3.003-2.332z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.966L3.96 7.298C4.67 5.163 6.653 3.58 9 3.58z" fill="#EA4335"/>
            </svg>
            Continuer avec Google
          </button>

          <div className="login-separator">
            <span>Ou</span>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@entreprise.com"
                required
              />
            </div>

            {email && (
              <div className="form-group">
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mot de passe"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="continue-btn">
              {email && password ? 'Se connecter' : 'Continuer'}
            </button>
          </form>

          <p className="login-terms">
            En poursuivant, vous acceptez les{' '}
            <a href="#" className="link">Conditions d'utilisation</a> et la{' '}
            <a href="#" className="link">Politique de confidentialité</a>
          </p>

          <p className="login-switch">
            Vous avez déjà un compte ?{' '}
            <a href="#" className="link">Connexion</a>
          </p>

          {/* Quick Login for Testing */}
          <div className="quick-login-section">
            <p className="quick-login-label">Connexion rapide (test)</p>
            <div className="quick-login-buttons">
              <button 
                className="quick-login-btn"
                onClick={() => quickLogin('admin', 'admin123')}
              >
                Admin
              </button>
              <button 
                className="quick-login-btn"
                onClick={() => quickLogin('livreur1', 'livreur123')}
              >
                Livreur
              </button>
              <button 
                className="quick-login-btn"
                onClick={() => quickLogin('client1', 'client123')}
              >
                Client
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="login-illustration-section">
        <div className="illustration-content">
          <div className="delivery-board">
            <div className="board-header">
              <div className="board-title">Gestion des Livraisons</div>
            </div>
            <div className="board-rows">
              <div className="board-row">
                <div className="row-icon">📦</div>
                <div className="row-content">
                  <div className="row-text">Commande #1234</div>
                  <div className="row-status status-green">En route</div>
                </div>
                <div className="row-progress">
                  <div className="progress-bar green"></div>
                </div>
              </div>
              <div className="board-row">
                <div className="row-icon">📦</div>
                <div className="row-content">
                  <div className="row-text">Commande #1235</div>
                  <div className="row-status status-yellow">En attente</div>
                </div>
                <div className="row-progress">
                  <div className="progress-bar yellow"></div>
                </div>
              </div>
              <div className="board-row">
                <div className="row-icon">📦</div>
                <div className="row-content">
                  <div className="row-text">Commande #1236</div>
                  <div className="row-status status-red">Retard</div>
                </div>
                <div className="row-progress">
                  <div className="progress-bar red"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="illustration-hand hand-left">👋</div>
          <div className="illustration-hand hand-right">👉</div>
          <div className="illustration-circle circle-1"></div>
          <div className="illustration-circle circle-2">🚚</div>
        </div>
      </div>
    </div>
  );
}

export default Login;