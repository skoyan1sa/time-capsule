document.addEventListener('DOMContentLoaded', () => {
    // 1. Поиск
    const searchButton = document.getElementById('searchButton');
    const searchPanel = document.getElementById('searchPanel');
    const closeSearch = document.getElementById('closeSearch');
    if (searchButton && searchPanel) {
        searchButton.addEventListener('click', () => {
            searchPanel.classList.toggle('visible');
            if (searchPanel.classList.contains('visible')) searchPanel.querySelector('input').focus();
        });
    }
    if (closeSearch && searchPanel) {
        closeSearch.addEventListener('click', () => searchPanel.classList.remove('visible'));
    }

    // 2. Модалки
    const createModal = document.getElementById('createModal');
    const viewModal = document.getElementById('viewModal');
    const createButton = document.getElementById('createCapsule');
    const closeCreateModal = document.getElementById('closeCreateModal');
    const closeViewModal = document.getElementById('closeViewModal');

    function openModal(modal) { if (modal) modal.classList.add('visible'); }
    function closeModal(modal) { if (modal) modal.classList.remove('visible'); }

    if (createButton) createButton.addEventListener('click', () => openModal(createModal));
    if (closeCreateModal) closeCreateModal.addEventListener('click', () => closeModal(createModal));
    if (closeViewModal) closeViewModal.addEventListener('click', () => closeModal(viewModal));

    [createModal, viewModal].forEach(modal => {
        if (!modal) return;
        modal.addEventListener('click', event => {
            if (event.target === modal) closeModal(modal);
        });
    });

    // 3. Минимальная дата
    const capsuleDate = document.getElementById('capsuleDate');
    if (capsuleDate) {
        const today = new Date();
        const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
        capsuleDate.min = localToday;
    }

    // 4. Загрузка капсул с сервера
    const capsulesGrid = document.getElementById('capsulesGrid');

    async function loadCapsules() {
        try {
            const response = await fetch('/api/capsules');
            const capsules = await response.json();
            
            // Очищаем всё, кроме кнопки "Создать"
            const createBtn = capsulesGrid.querySelector('.create-capsule');
            capsulesGrid.innerHTML = '';
            if (createBtn) capsulesGrid.appendChild(createBtn);

            capsules.forEach(cap => {
                const card = document.createElement('article');
                card.className = 'capsule-card';
                card.innerHTML = `
                    <div class="envelope-image"><img src="/images/convert.png" alt="Конверт"></div>
                    <div class="capsule-info">
                        <h2>${cap.title}</h2>
                        <p class="capsule-status">Откроется через</p>
                        <p class="capsule-countdown">${getCountdown(cap.open_date)}</p>
                        <button class="capsule-open">Посмотреть</button>
                    </div>
                `;
                
                // Обработчик кнопки
                card.querySelector('.capsule-open').addEventListener('click', () => {
                    showCapsule(cap.title, cap.message, cap.open_date);
                });

                capsulesGrid.appendChild(card);
            });
        } catch (error) {
            console.error('Ошибка загрузки капсул:', error);
        }
    }

    // 5. Создание капсулы
    const capsuleForm = document.getElementById('capsuleForm');
    if (capsuleForm) {
        capsuleForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const title = document.getElementById('capsuleTitle').value.trim();
            const message = document.getElementById('capsuleMessage').value.trim();
            const date = capsuleDate.value;

            if (!title || !message || !date) return;

            try {
                await fetch('/api/capsules', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title, message, open_date: date })
                });
                capsuleForm.reset();
                closeModal(createModal);
                loadCapsules(); // Обновляем список
            } catch (error) {
                console.error('Ошибка создания:', error);
            }
        });
    }

    // 6. Просмотр капсулы
    const viewTitle = document.getElementById('viewTitle');
    const viewDate = document.getElementById('viewDate');
    const lockedMessage = document.getElementById('lockedMessage');
    const viewMessage = document.getElementById('viewMessage');

    function showCapsule(title, message, date) {
        const openingDate = new Date(date + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        viewTitle.textContent = title;
        viewDate.textContent = 'Дата открытия: ' + openingDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

        if (openingDate > today) {
            lockedMessage.style.display = 'block';
            viewMessage.classList.remove('visible');
            viewMessage.textContent = '';
        } else {
            lockedMessage.style.display = 'none';
            viewMessage.textContent = message;
            viewMessage.classList.add('visible');
        }
        openModal(viewModal);
    }

    // 7. Количество дней до открытия
    function getCountdown(dateString) {
        const now = new Date();
        const target = new Date(dateString + 'T00:00:00');
        const difference = target.getTime() - now.getTime();
        if (difference <= 0) return 'Уже открыто';
        const days = Math.ceil(difference / (1000 * 60 * 60 * 24));
        if (days >= 365) {
            const years = Math.floor(days / 365);
            return years + (years === 1 ? ' год' : ' года');
        }
        if (days >= 30) {
            const months = Math.floor(days / 30);
            return months + (months === 1 ? ' месяц' : ' месяца');
        }
        return days + (days === 1 ? ' день' : ' дня');
    }

    // Запуск
    loadCapsules();
});