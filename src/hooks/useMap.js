// src/hooks/useMap.js
import { useState, useRef, useEffect } from 'react';

// Этот хук будет работать и в React, и в React Native с разными реализациями
export const useMap = (initialCenter = [53.1959, 50.1008], initialZoom = 12) => {
  const [map, setMap] = useState(null);
  const [placemark, setPlacemark] = useState(null);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [address, setAddress] = useState('');
  const mapRef = useRef(null);

  // Инициализация карты (для веб-версии с Яндекс.Картами)
  const initMap = () => {
    if (!window.ymaps || map) return;

    window.ymaps.ready(() => {
      const newMap = new window.ymaps.Map(mapRef.current, {
        center: initialCenter,
        zoom: initialZoom,
      });

      newMap.events.add('click', (e) => {
        const coords = e.get('coords');
        setPlacemarkAt(coords);
        reverseGeocode(coords);
      });

      setMap(newMap);
    });
  };

  const setPlacemarkAt = (coords) => {
    if (!map) return;

    if (placemark) {
      map.geoObjects.remove(placemark);
    }

    const newPlacemark = new window.ymaps.Placemark(coords, {}, {
      draggable: true,
      preset: 'islands#redDotIcon',
    });

    newPlacemark.events.add('dragend', () => {
      const newCoords = newPlacemark.geometry.getCoordinates();
      setSelectedCoords({ lat: newCoords[0], lng: newCoords[1] });
      reverseGeocode(newCoords);
    });

    map.geoObjects.add(newPlacemark);
    setPlacemark(newPlacemark);
    setSelectedCoords({ lat: coords[0], lng: coords[1] });
  };

  const searchAddress = async (query) => {
    if (!map || query.length < 5) return;

    try {
      const result = await window.ymaps.geocode(query);
      const firstGeoObject = result.geoObjects.get(0);
      
      if (firstGeoObject) {
        const coords = firstGeoObject.geometry.getCoordinates();
        setPlacemarkAt(coords);
        map.setCenter(coords, 16);
        setAddress(firstGeoObject.getAddressLine());
      }
    } catch (error) {
      console.error('Geocoding error:', error);
    }
  };

  const reverseGeocode = async (coords) => {
    try {
      const result = await window.ymaps.geocode(coords);
      const firstGeoObject = result.geoObjects.get(0);
      
      if (firstGeoObject) {
        setAddress(firstGeoObject.getAddressLine());
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  };

  useEffect(() => {
    if (mapRef.current && window.ymaps) {
      initMap();
    }
  }, [mapRef.current]);

  return {
    mapRef,
    map,
    placemark,
    selectedCoords,
    address,
    setAddress,
    setPlacemarkAt,
    searchAddress,
  };
};