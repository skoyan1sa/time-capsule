document.addEventListener('DOMContentLoaded', () => {
    let entries = {}; 
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    let selectedDate = new Date(currentDate);
    let selectedMood = '';
    let selectedPhotos = [];

    const calendarDays = document.getElementById('calendarDays');
    const monthTitle = document.getElementById('monthTitle');
    const selectedDateTitle = document.getElementById('selectedDateTitle');
    const entryText = document.getElementById('entryText');
    const photoInput = document.getElementById('photoInput');
    const photoPreview = document.getElementById('photoPreview');
    const saveMessage = document.getElementById('saveMessage');

    // ЗАГРУЗКА ЗАПИСЕЙ С СЕРВЕРА
    async function loadEntries() {
        try {
            const response = await fetchWithAuth('/api/diary');
            const data = await response.json();
            entries = {};
            data.forEach(item => {
                entries[item.date] = {
                    text: item.text,
                    mood: item.mood,
                    photos: item.photos || []
                };
            });
            renderCalendar();
            loadEntry();
        } catch (error) {
            console.error('Ошибка загрузки:', error);
        }
    }

    function dateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function formatDate(date) {
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function renderCalendar() {
        calendarDays.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        monthTitle.textContent = currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
        
        const firstDay = new Date(year, month, 1);
        const startOffset = (firstDay.getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

        for (let i = 0; i < totalCells; i++) {
            const dayNumber = i - startOffset + 1;
            const cellDate = new Date(year, month, dayNumber);
            const key = dateKey(cellDate);
            
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'calendar-day';
            button.textContent = cellDate.getDate();

            if (cellDate.getMonth() !== month) button.classList.add('other-month');
            if (key === dateKey(new Date())) button.classList.add('today');
            if (key === dateKey(selectedDate)) button.classList.add('selected');
            
            if (entries[key]) {
                button.classList.add('has-entry');
                button.title = 'Есть запись';
            }

            button.addEventListener('click', () => {
                selectedDate = new Date(cellDate);
                currentDate = new Date(cellDate);
                renderCalendar();
                loadEntry();
            });

            calendarDays.appendChild(button);
        }
    }

    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
        renderCalendar();
    });

    const moodButtons = document.querySelectorAll('.mood-option');
    moodButtons.forEach(button => {
        button.addEventListener('click', () => {
            moodButtons.forEach(item => item.classList.remove('selected'));
            button.classList.add('selected');
            selectedMood = button.dataset.mood;
        });
    });

    function renderMood() {
        moodButtons.forEach(button => {
            button.classList.toggle('selected', button.dataset.mood === selectedMood);
        });
    }

    function renderPhotos() {
        photoPreview.innerHTML = '';
        selectedPhotos.forEach((photo, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'photo-preview-item';
            wrapper.innerHTML = `<img src="${photo}" alt="Фото"><button type="button">×</button>`;
            wrapper.querySelector('button').addEventListener('click', () => {
                selectedPhotos.splice(index, 1);
                renderPhotos();
            });
            photoPreview.appendChild(wrapper);
        });
    }

    photoInput.addEventListener('change', async () => {
        const files = Array.from(photoInput.files || []);
        for (const file of files) {
            if (!file.type.startsWith('image/')) continue;
            const data = await new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => resolve(null);
                reader.readAsDataURL(file);
            });
            if (data) selectedPhotos.push(data);
        }
        renderPhotos();
        photoInput.value = '';
    });

    function loadEntry() {
        selectedDateTitle.textContent = formatDate(selectedDate);
        const entry = entries[dateKey(selectedDate)];
        
        if (entry) {
            entryText.value = entry.text || '';
            selectedMood = entry.mood || '';
            selectedPhotos = entry.photos || [];
        } else {
            entryText.value = '';
            selectedMood = '';
            selectedPhotos = [];
        }
        renderMood();
        renderPhotos();
        saveMessage.textContent = '';
    }

    // СОХРАНЕНИЕ
    document.getElementById('saveEntry').addEventListener('click', async () => {
        const text = entryText.value.trim();
        if (!text && !selectedMood && selectedPhotos.length === 0) {
            alert('Добавь текст, настроение или фотографию.');
            return;
        }

        const key = dateKey(selectedDate);
        try {
            const response = await fetchWithAuth('/api/diary', {
                method: 'POST',
                body: JSON.stringify({
                    date: key,
                    text: text,
                    mood: selectedMood,
                    photos: selectedPhotos
                })
            });
            
            const data = await response.json();

            if(response.ok) {
                entries[key] = { text, mood: selectedMood, photos: selectedPhotos };
                renderCalendar();
                saveMessage.textContent = 'Запись сохранена ♡';
            } else {
                alert('Ошибка сервера: ' + (data.error || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Ошибка сохранения:', error);
            alert('Ошибка сети. Проверь, запущен ли сервер.');
        }
    });

    document.getElementById('clearEntry').addEventListener('click', () => {
        entryText.value = '';
        selectedMood = '';
        selectedPhotos = [];
        renderMood();
        renderPhotos();
        saveMessage.textContent = 'Поля очищены.';
    });

    loadEntries();
});