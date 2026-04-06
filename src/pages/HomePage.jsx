// src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { incidentsAPI } from '../api/incidents';
import IncidentsMapView from '../components/incidents/IncidentsMapView';
import Button from '../components/common/Button';
import './HomePage.css';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    active: 0
  });

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const data = await incidentsAPI.getAllPublic();
      setIncidents(data);

      setStats({
        total: data.length,
        resolved: data.filter(i => i.status === 'resolved').length,
        active: data.filter(i =>
          i.status === 'active' || i.status === 'in_progress'
        ).length
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const mapIncidents = incidents.filter(
    i => i.status === 'active' || i.status === 'in_progress'
  );

  const handleMarkerClick = (incident) => {
    if (isAuthenticated) {
      navigate(`/incidents/${incident.id}`);
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="home-page">

      {/* HERO */}
      <section className="hero">
        <div className="container">
          <h1>Сознательный гражданин</h1>
          <p className="hero-subtitle">
            Сообщайте о проблемах города и следите за их решением
          </p>

          <div className="hero-buttons">
            {isAuthenticated ? (
              <>
                <Link to="/incidents/create">
                  <Button size="large">Создать заявку</Button>
                </Link>
                <Link to="/incidents">
                  <Button size="large">Мои заявки</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/register">
                  <Button size="large">Регистрация</Button>
                </Link>
                <Link to="/login">
                  <Button size="large">Вход</Button>
                </Link>
              </>
            )}
          </div>

          <div className="hero-stats">
            <Stat value={stats.resolved} label="Решено" />
            <Stat label="Круглосуточный приём заявок" />
            <Stat value={stats.active} label="Активные" />
          </div>
        </div>
      </section>

      {/* MAP */}
      <section className="map-section">
        <div className="container">
          <h2>Карта проблем</h2>

          {loading ? (
            <div className="map-loading">Загрузка...</div>
          ) : (
            <IncidentsMapView
              incidents={mapIncidents}
              onMarkerClick={handleMarkerClick}
            />
          )}
        </div>
      </section>

      {/* HOW */}
      <section className="how-it-works">
        <div className="container">
          <h2>Как это работает</h2>

          <div className="steps">
            <Step n="1" title="Создайте заявку" text="Укажите проблему и точку на карте" />
            <Step n="2" title="Следите за статусом" text="Отслеживайте процесс" />
            <Step n="3" title="Получите результат" text="Проблема будет решена" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="container">
          <h2>Сделаем город лучше</h2>

          <Link to={isAuthenticated ? "/incidents/create" : "/register"}>
            <Button size="large">
              {isAuthenticated ? "Создать заявку" : "Начать"}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

const Stat = ({ value, label }) => (
  <div className="stat-card">
    <div className="stat-number">{value !== undefined ? value : '—'}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const Step = ({ n, title, text }) => (
  <div className="step">
    <div className="step-icon">{n}</div>
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

export default HomePage;
