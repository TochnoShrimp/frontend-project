// src/utils/formatters.js
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusText = (status) => {
  const statuses = {
    active: 'Активна',
    in_progress: 'В работе',
    resolved: 'Решена',
    rejected: 'Отклонена',
  };
  return statuses[status] || status;
};

export const getStatusClass = (status) => {
  const classes = {
    active: 'badge-active',
    in_progress: 'badge-progress',
    resolved: 'badge-resolved',
    rejected: 'badge-rejected',
  };
  return classes[status] || '';
};

export const formatPhone = (phone) => {
  if (!phone) return '';
  
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `+7 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9, 11)}`;
  }
  return phone;
};