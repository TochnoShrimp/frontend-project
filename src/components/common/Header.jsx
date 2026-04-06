import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          Сознательный гражданин
        </Link>
        
        <nav className="nav">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">Личный кабинет</Link>
              <Link to="/incidents" className="nav-link">Мои заявки</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-link">Админ-панель</Link>
              )}
              <button onClick={handleLogout} className="logout-btn">
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Вход</Link>
              <Link to="/register" className="nav-link">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;