// src/components/incidents/IncidentMap.jsx
import React, { useEffect, useRef, useState } from 'react';
import './IncidentMap.css';

const IncidentMap = ({ onLocationSelect, initialCoords = null }) => {
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);
  const [map, setMap] = useState(null);
  const placemarkRef = useRef(null); // Одна метка (используем ref)
  const [address, setAddress] = useState('');
  const [selectedCoords, setSelectedCoords] = useState(initialCoords);
  const isInitializedRef = useRef(false);

  // Загружаем API Яндекс.Карт
  useEffect(() => {
    if (window.ymaps) {
      initMap();
    } else {
      const script = document.createElement('script');
      script.src = `https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=${process.env.REACT_APP_YANDEX_MAPS_API_KEY || '4d6de659-595d-4dab-991f-fc3b92bc2fe4'}`;
      script.async = true;
      script.onload = () => window.ymaps.ready(initMap);
      document.body.appendChild(script);
    }

    return () => {
      if (map) {
        if (placemarkRef.current) {
          map.geoObjects.remove(placemarkRef.current);
          placemarkRef.current = null;
        }
        map.destroy();
      }
    };
  }, []);

  const initMap = () => {
    if (!window.ymaps || map || isInitializedRef.current) return;

    const defaultCoords = initialCoords 
      ? [initialCoords.lat, initialCoords.lng] 
      : [53.1959, 50.1008]; // Самара по умолчанию

    const newMap = new window.ymaps.Map(mapRef.current, {
      center: defaultCoords,
      zoom: initialCoords ? 16 : 12,
      controls: [] // Отключаем стандартные контролы
    });

    // Добавляем элементы управления
    newMap.controls.add('zoomControl', {
      float: 'none',
      position: { right: 10, top: 10 }
    });

    // Создаем метку если есть начальные координаты
    if (initialCoords) {
      const newPlacemark = createPlacemark(defaultCoords);
      newMap.geoObjects.add(newPlacemark);
      placemarkRef.current = newPlacemark;
    }

    // Обработчик клика по карте
    newMap.events.add('click', (e) => {
      const coords = e.get('coords');
      updatePlacemark(newMap, coords);
    });

    setMap(newMap);
    isInitializedRef.current = true;

    // Инициализируем поиск
    initSearch(newMap);
  };

  // Создание новой метки
  const createPlacemark = (coords) => {
    const newPlacemark = new window.ymaps.Placemark(coords, {}, {
      draggable: true,
      preset: 'islands#redDotIcon',
    });

    // Обработчик перетаскивания метки
    newPlacemark.events.add('dragend', () => {
      const newCoords = newPlacemark.geometry.getCoordinates();
      handleCoordsSelect(map, newCoords);
    });

    return newPlacemark;
  };

  // 👇 ГЛАВНОЕ ИСПРАВЛЕНИЕ: удаляем старую метку перед добавлением новой
  const updatePlacemark = (mapInstance, coords) => {
    // Удаляем старую метку если она существует
    if (placemarkRef.current) {
      mapInstance.geoObjects.remove(placemarkRef.current);
      placemarkRef.current = null;
    }
    
    // Создаем новую метку
    const newPlacemark = createPlacemark(coords);
    
    // Добавляем на карту
    mapInstance.geoObjects.add(newPlacemark);
    
    // Сохраняем ссылку на новую метку
    placemarkRef.current = newPlacemark;
    
    // Обрабатываем выбор координат
    handleCoordsSelect(mapInstance, coords);
  };

  const handleCoordsSelect = async (mapInstance, coords) => {
    setSelectedCoords({ lat: coords[0], lng: coords[1] });
    
    // Получаем адрес по координатам
    try {
      const result = await window.ymaps.geocode(coords);
      const firstGeoObject = result.geoObjects.get(0);
      if (firstGeoObject) {
        const addressText = firstGeoObject.getAddressLine();
        setAddress(addressText);
        
        // Передаем координаты и адрес в родительский компонент
        if (onLocationSelect) {
          onLocationSelect({
            lat: coords[0],
            lng: coords[1],
            address: addressText
          });
        }
      }
    } catch (error) {
      console.error('Ошибка геокодирования:', error);
    }
  };

  const initSearch = (mapInstance) => {
    if (!searchInputRef.current) return;

    // Создаем поисковую строку
    const searchControl = new window.ymaps.control.SearchControl({
      options: {
        float: 'left',
        floatIndex: 100,
        placeholder: 'Введите адрес...',
        noPlacemark: true,
        resultsPerPage: 5
      }
    });

    mapInstance.controls.add(searchControl);

    // Обработчик выбора адреса из поиска
    searchControl.events.add('resultselect', (e) => {
      const index = e.get('index');
      searchControl.getResult(index).then((res) => {
        const coords = res.geometry.getCoordinates();
        updatePlacemark(mapInstance, coords);
        mapInstance.setCenter(coords, 16);
      });
    });
  };

  // Ручной поиск по адресу
  const searchAddress = async () => {
    if (!map || !address.trim()) return;

    try {
      const result = await window.ymaps.geocode(address);
      const firstGeoObject = result.geoObjects.get(0);
      
      if (firstGeoObject) {
        const coords = firstGeoObject.geometry.getCoordinates();
        updatePlacemark(map, coords);
        map.setCenter(coords, 16);
      }
    } catch (error) {
      console.error('Ошибка поиска:', error);
    }
  };

  // Обработчик изменения адреса вручную
  const handleAddressChange = (e) => {
    setAddress(e.target.value);
  };

  // Обработчик нажатия Enter в поле поиска
  const handleAddressKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchAddress();
    }
  };

  return (
    <div className="incident-map-container">
      <div className="map-search">
        <input
          type="text"
          ref={searchInputRef}
          value={address}
          onChange={handleAddressChange}
          onKeyPress={handleAddressKeyPress}
          placeholder="Введите адрес..."
          className="map-search-input"
        />
        <button onClick={searchAddress} className="map-search-btn">
          Найти
        </button>
      </div>
      <div ref={mapRef} className="incident-map"></div>
      {selectedCoords && (
        <div className="map-coords">
          <span>📍 {address || `${selectedCoords.lat.toFixed(6)}, ${selectedCoords.lng.toFixed(6)}`}</span>
        </div>
      )}
    </div>
  );
};

export default IncidentMap;
