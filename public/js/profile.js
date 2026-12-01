document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');

    // --- БЛОК ГОСТЯ / ПОЛЬЗОВАТЕЛЯ ---
    const authBlock = document.getElementById('authStatusBlock');
    const userNameEl = document.getElementById('userName');
    const userStatusEl = document.getElementById('userStatus');
    const editButton = document.getElementById('editProfileButton');

    if (token) {
        // Если вошел в аккаунт
        if(userStatusEl) userStatusEl.textContent = "Вы в аккаунте (локальный профиль)";
        if(authBlock) authBlock.innerHTML = `
            <button class="sidebar-link sidebar-button" id="logoutBtn" style="color: #ff8b94;">
                <span>⇤</span> Выйти
            </button>
        `;
        const logoutBtn = document.getElementById('logoutBtn');
        if(logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('token');
                window.location.href = 'login.html';
            });
        }
    } else {
        // Если не вошел
        if(userStatusEl) userStatusEl.textContent = "Демо-версия (гость)";
        if(userNameEl) userNameEl.textContent = "Гость ♡";
        if(editButton) editButton.style.display = 'none'; // Скрываем кнопку редактирования
        if(authBlock) authBlock.innerHTML = `
            <a href="login.html?from=profile" class="sidebar-link"><span>⇥</span> Войти</a>
            <a href="register.html?from=profile" class="sidebar-link"><span>♡</span> Регистрация</a>
        `;
        return;
    }

    // --- АВАТАР (через localStorage) ---
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');

    if (avatarInput && avatarPreview) {
        const savedAvatar = localStorage.getItem('timeCapsuleAvatar');
        if (savedAvatar) avatarPreview.src = savedAvatar;

        avatarInput.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) return alert('Выбери файл изображения.');

            const reader = new FileReader();
            reader.onload = function (event) {
                avatarPreview.src = event.target.result;
                localStorage.setItem('timeCapsuleAvatar', event.target.result);
            };
            reader.readAsDataURL(file);
        });
    }

    // --- ИМЯ (через localStorage) ---
    const editModal = document.getElementById('editModal');
    const closeEditModal = document.getElementById('closeEditModal');
    const saveProfile = document.getElementById('saveProfile');
    const nameInput = document.getElementById('nameInput');

    const savedName = localStorage.getItem('timeCapsuleName');
    if (savedName && userNameEl && nameInput) {
        userNameEl.textContent = savedName + ' ♡';
        nameInput.value = savedName;
    } else if (userNameEl) {
        userNameEl.textContent = "Мой профиль ♡";
    }

    if (editButton && editModal) {
        editButton.addEventListener('click', () => editModal.classList.add('open'));
    }
    if (closeEditModal && editModal) {
        closeEditModal.addEventListener('click', () => editModal.classList.remove('open'));
    }
    if (saveProfile) {
        saveProfile.addEventListener('click', () => {
            const name = nameInput.value.trim();
            if (!name) return alert('Введи имя.');
            
            if(userNameEl) userNameEl.textContent = name + ' ♡';
            localStorage.setItem('timeCapsuleName', name);
            if(editModal) editModal.classList.remove('open');
        });
    }

    // --- НАСТРОЙКИ ---
    const settingsModal = document.getElementById('settingsModal');
    const settingsButton = document.getElementById('settingsButton');
    const closeSettingsModal = document.getElementById('closeSettingsModal');

    if (settingsButton && settingsModal) settingsButton.addEventListener('click', () => settingsModal.classList.add('open'));
    if (closeSettingsModal && settingsModal) closeSettingsModal.addEventListener('click', () => settingsModal.classList.remove('open'));

    const saveSettingsBtn = document.getElementById('saveSettings');
    if(saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', () => {
            alert('Настройки сохранены ♡');
            if(settingsModal) settingsModal.classList.remove('open');
        });
    }
});