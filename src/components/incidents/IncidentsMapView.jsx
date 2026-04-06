// src/components/incidents/IncidentsMapView.jsx
import React, { useEffect, useRef, useState } from 'react';
import './IncidentsMapView.css';

const IncidentsMapView = ({ incidents, onMarkerClick }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const markersRef = useRef([]);
  const isInitializedRef = useRef(false);
  const defaultCoords = [53.195873, 50.100193]; // Самара

  useEffect(() => {
    if (!window.ymaps) {
      const script = document.createElement('script');
      script.src = `https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=${process.env.REACT_APP_YANDEX_MAPS_API_KEY || '4d6de659-595d-4dab-991f-fc3b92bc2fe4'}`;
      script.async = true;
      script.onload = () => window.ymaps.ready(initMap);
      document.body.appendChild(script);
    } else {
      window.ymaps.ready(initMap);
    }

    return () => {
      if (map) {
        markersRef.current.forEach(marker => {
          try {
            map.geoObjects.remove(marker);
          } catch (e) {
            console.warn('Error removing marker:', e);
          }
        });
        markersRef.current = [];
        try {
          map.destroy();
        } catch (e) {
          console.warn('Error destroying map:', e);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (map && incidents) {
      updateMarkers();
    }
  }, [map, incidents]);

  const initMap = () => {
    if (!window.ymaps || map || isInitializedRef.current) return;

    try {
      const newMap = new window.ymaps.Map(mapRef.current, {
        center: defaultCoords,
        zoom: 12,
        controls: ['zoomControl', 'fullscreenControl']
      });

      setMap(newMap);
      isInitializedRef.current = true;
    } catch (error) {
      console.error('Error initializing map:', error);
    }
  };

  const updateMarkers = () => {
    if (!map) return;

    try {
      // Удаляем старые маркеры
      markersRef.current.forEach(marker => {
        try {
          map.geoObjects.remove(marker);
        } catch (e) {
          console.warn('Error removing marker:', e);
        }
      });
      markersRef.current = [];

      // Проверяем, что incidents существует и это массив
      if (!incidents || !Array.isArray(incidents) || incidents.length === 0) {
        // Показываем сообщение, если нет инцидентов
        showEmptyMessage();
        return;
      }

      // Фильтруем только активные инциденты (не resolved и не rejected)
      const activeIncidents = incidents.filter(
        incident => incident.status !== 'resolved' && incident.status !== 'rejected'
      );

      if (activeIncidents.length === 0) {
        showEmptyMessage();
        return;
      }

      // Добавляем новые маркеры и собираем координаты для центрирования
      const boundsCoords = [];

      activeIncidents.forEach(incident => {
        if (incident.lat && incident.lng && 
            typeof incident.lat === 'number' && 
            typeof incident.lng === 'number') {
          
          const coords = [incident.lat, incident.lng];
          boundsCoords.push(coords);

          const marker = new window.ymaps.Placemark(
            coords,
            {
              hintContent: incident.title || 'Без названия',
              balloonContent: `
                <div class="balloon-content">
                  <h3>${escapeHtml(incident.title || 'Без названия')}</h3>
                  <p><strong>Статус:</strong> ${getStatusText(incident.status)}</p>
                  <p><strong>Описание:</strong> ${escapeHtml((incident.description || '').substring(0, 100))}${(incident.description || '').length > 100 ? '...' : ''}</p>
                  ${incident.address_text ? `<p><strong>Адрес:</strong> ${escapeHtml(incident.address_text)}</p>` : ''}
                  <button onclick="window.handleMarkerClick(${incident.id})" class="balloon-btn" style="margin-top: 8px; padding: 4px 12px; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Подробнее
                  </button>
                </div>
              `,
            },
            {
              draggable: false,
              preset: getMarkerPreset(incident.status)
            }
          );

          marker.events.add('click', () => {
            if (onMarkerClick) {
              onMarkerClick(incident);
            }
          });

          map.geoObjects.add(marker);
          markersRef.current.push(marker);
        }
      });

      // Центрируем карту на всех маркерах
      if (boundsCoords.length > 0) {
        centerMapOnMarkers(boundsCoords);
      } else {
        // Если нет валидных координат, показываем карту по умолчанию
        map.setCenter(defaultCoords, 12);
      }
    } catch (error) {
      console.error('Error updating markers:', error);
      map.setCenter(defaultCoords, 12);
    }
  };

  const showEmptyMessage = () => {
    try {
      const emptyMessage = new window.ymaps.Placemark(defaultCoords, {
        hintContent: 'Нет активных заявок',
        balloonContent: 'На данный момент нет активных заявок на карте'
      }, {
        preset: 'islands#grayStretchyIcon',
        iconColor: '#9ca3af'
      });
      map.geoObjects.add(emptyMessage);
      markersRef.current.push(emptyMessage);
      map.setCenter(defaultCoords, 12);
    } catch (error) {
      console.error('Error showing empty message:', error);
      map.setCenter(defaultCoords, 12);
    }
  };

  const centerMapOnMarkers = (boundsCoords) => {
    if (!map || boundsCoords.length === 0) return;

    try {
      // Если только одна точка, центрируем на ней с зумом 13
      if (boundsCoords.length === 1) {
        map.setCenter(boundsCoords[0], 13);
        return;
      }

      // Создаем коллекцию для расчета границ
      const geoCollection = new window.ymaps.GeoObjectCollection();
      boundsCoords.forEach(coord => {
        geoCollection.add(new window.ymaps.Placemark(coord));
      });
      
      const mapBounds = geoCollection.getBounds();
      if (mapBounds && mapBounds.length === 2) {
        map.setBounds(mapBounds, {
          checkZoomRange: true,
          zoomMargin: 50
        });
      } else {
        // Если не удалось получить границы, центрируем на первой точке
        map.setCenter(boundsCoords[0], 12);
      }
    } catch (error) {
      console.error('Error centering map:', error);
      // При ошибке центрируем на первой точке
      if (boundsCoords[0]) {
        map.setCenter(boundsCoords[0], 12);
      } else {
        map.setCenter(defaultCoords, 12);
      }
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'active': 'Активна',
      'in_progress': 'В работе',
      'resolved': 'Решена',
      'rejected': 'Отклонена'
    };
    return statusMap[status] || status;
  };

  const getMarkerPreset = (status) => {
    const presetMap = {
      'active': 'islands#redDotIcon',
      'in_progress': 'islands#orangeDotIcon',
      'resolved': 'islands#greenDotIcon',
      'rejected': 'islands#grayDotIcon'
    };
    return presetMap[status] || 'islands#redDotIcon';
  };

  // Функция для экранирования HTML
  const escapeHtml = (text) => {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // Глобальная функция для обработки клика из балуна
  useEffect(() => {
    window.handleMarkerClick = (id) => {
      const incident = incidents?.find(i => i.id === id);
      if (incident && onMarkerClick) {
        onMarkerClick(incident);
      }
    };
    return () => {
      delete window.handleMarkerClick;
    };
  }, [incidents, onMarkerClick]);

  return (
    <div className="incidents-map-view">
      <div ref={mapRef} className="map-container" style={{ width: '100%', height: '500px' }}></div>
      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-color active"></div>
          <span>Активные</span>
        </div>
        <div className="legend-item">
          <div className="legend-color progress"></div>
          <span>В работе</span>
        </div>
      </div>
    </div>
  );
};

export default IncidentsMapView;
