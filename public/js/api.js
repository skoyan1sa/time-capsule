// Функция для запросов с токеном
async function fetchWithAuth(url, options = {}) {
    const token = localStorage.getItem('token');
    
    // Если токена нет — выкидываем на страницу входа
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
    };

    return fetch(url, { ...options, headers });
}