// src/components/incidents/StatusBadge.jsx
import React from 'react';
import './StatusBadge.css';

const statusConfig = {
  active: { text: 'Активна', className: 'badge-active' },
  in_progress: { text: 'В работе', className: 'badge-progress' },
  resolved: { text: 'Решена', className: 'badge-resolved' },
  rejected: { text: 'Отклонена', className: 'badge-rejected' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { text: status, className: '' };
  
  return (
    <span className={`badge ${config.className}`}>
      {config.text}
    </span>
  );
};

export default StatusBadge;