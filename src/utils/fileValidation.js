// src/utils/fileValidation.js
export const validateImageFile = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!file) {
    return { valid: false, error: 'Файл не выбран' };
  }

  if (!allowedTypes.includes(file.type)) {
    return { 
      valid: false, 
      error: 'Неподдерживаемый формат. Используйте JPEG, PNG, GIF или WEBP' 
    };
  }

  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `Размер файла не должен превышать ${maxSize / 1024 / 1024}MB` 
    };
  }

  return { valid: true };
};