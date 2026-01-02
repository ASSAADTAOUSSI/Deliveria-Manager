import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { useTheme } from '../../context/ThemeContext';
import '../Dashboards/Dashboard.css';

function AppNavbar({ title }) {
  const user = authService.getCurrentUser();
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const getRoleInfo = () => {
    const roles = {
      ADMIN: { class: 'admin', icon: 'user-shield', text: 'Admin' },
      DELIVERY_PERSON: { class: 'delivery', icon: 'motorcycle', text: 'Livreur' },
      CLIENT: { class: 'client', icon: 'user', text: 'Client' }
    };
    return roles[user.role] || roles.CLIENT;
  };

  const roleInfo = getRoleInfo();
  const userInitials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <nav className="professional-navbar">
      <div className="navbar-content">
        <Link to={authService.getDefaultRoute()} className="navbar-brand">
          <div className="navbar-brand-icon">
            <i className="fas fa-shipping-fast"></i>
          </div>
          <span>{title || 'Deliveria-manager'}</span>
        </Link>

        <div className="navbar-user">
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            title={isDarkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
            aria-label={isDarkMode ? 'Passer au mode clair' : 'Passer au mode sombre'}
          >
            <i className={isDarkMode ? 'fas fa-sun' : 'fas fa-moon'}></i>
          </button>
          <div className="user-info">
            <div className="user-avatar">
              {userInitials || <i className={`fas fa-${roleInfo.icon}`}></i>}
            </div>
            <div className="user-details">
              <p className="user-name">{user.firstName} {user.lastName}</p>
              <p className="user-role">
                <span className={`role-badge ${roleInfo.class}`}>
                  <i className={`fas fa-${roleInfo.icon}`}></i>
                  {roleInfo.text}
                </span>
              </p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            <span className="logout-text">Déconnexion</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;