document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // ВХОД
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const messageEl = document.getElementById('authMessage');

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userName', data.user.name);
                    messageEl.textContent = 'Успешный вход! Переход...';
                    messageEl.style.color = '#a8e6cf';
                    setTimeout(() => window.location.href = 'profile.html', 1000);
                } else {
                    messageEl.textContent = data.error;
                    messageEl.style.color = '#ff8b94';
                }
            } catch (error) {
                messageEl.textContent = 'Ошибка сервера';
                messageEl.style.color = '#ff8b94';
            }
        });
    }

    // РЕГИСТРАЦИЯ
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const repeatPassword = document.getElementById('repeatPassword').value;
            const messageEl = document.getElementById('registerMessage');

            if (password !== repeatPassword) {
                messageEl.textContent = 'Пароли не совпадают!';
                messageEl.style.color = '#ff8b94';
                return;
            }

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });
                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('userName', data.user.name);
                    messageEl.textContent = 'Аккаунт создан! Переход...';
                    messageEl.style.color = '#a8e6cf';
                    setTimeout(() => window.location.href = 'profile.html', 1000);
                } else {
                    messageEl.textContent = data.error;
                    messageEl.style.color = '#ff8b94';
                }
            } catch (error) {
                messageEl.textContent = 'Ошибка сервера';
                messageEl.style.color = '#ff8b94';
            }
        });
    }
});