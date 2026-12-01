document.addEventListener('DOMContentLoaded', () => {
    let currentEntries = [];
    let currentIndex = 0;

    const slideContainer = document.getElementById('diarySlide');
    const prevBtn = document.getElementById('prevEntry');
    const nextBtn = document.getElementById('nextEntry');
    const editBtnContainer = document.getElementById('sliderActions');
    const editBtn = document.getElementById('editEntry');
    
    const modal = document.getElementById('editModal');
    const closeModalBtn = document.getElementById('closeModal');
    const editor = document.getElementById('entryEditor');

    async function loadEntries() {
        try {
            const response = await fetchWithAuth('/api/diary');
            currentEntries = await response.json();
            currentEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
            renderSlide();
        } catch (err) {
            console.error('Ошибка загрузки:', err);
        }
    }

    function renderSlide() {
        if (currentEntries.length === 0) {
            slideContainer.innerHTML = `
                <div class="empty-state" style="text-align:center; padding:50px 0;">
                    <p style="font-size:20px;">У тебя пока нет записей ♡</p>
                    <p>Перейди в <a href="calendar.html" style="color:#d69eaa;">Календарь</a>, чтобы добавить первую!</p>
                </div>
            `;
            editBtnContainer.style.display = 'none';
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
            return;
        }

        prevBtn.style.display = currentEntries.length > 1 ? 'flex' : 'none';
        nextBtn.style.display = currentEntries.length > 1 ? 'flex' : 'none';
        editBtnContainer.style.display = 'block';

        const entry = currentEntries[currentIndex];
        const dateObj = new Date(entry.date);
        const dateStr = dateObj.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

        let photosHtml = '';
        if (entry.photos && entry.photos.length > 0) {
            photosHtml = `<div class="slide-photos">` + 
                entry.photos.map(photo => `<img src="${photo}" alt="Фото">`).join('') + 
                `</div>`;
        }

        slideContainer.innerHTML = `
            <h2 class="slide-date">${dateStr}</h2>
            ${entry.mood ? `<span class="slide-mood">${entry.mood}</span>` : ''}
            <div class="slide-divider"></div>
            <div class="slide-text">${entry.text || 'Без текста...'}</div>
            ${photosHtml}
        `;
    }

    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            renderSlide();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentIndex < currentEntries.length - 1) {
            currentIndex++;
            renderSlide();
        }
    });

    editBtn.addEventListener('click', () => {
        const entry = currentEntries[currentIndex];
        if (!entry) return;

        const dateObj = new Date(entry.date);
        const dateStr = dateObj.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        
        document.getElementById('modalDate').textContent = dateStr;
        editor.value = entry.text || '';
        
        editor.dataset.date = entry.date;
        editor.dataset.mood = entry.mood || '';
        editor.dataset.photos = JSON.stringify(entry.photos || []);
        
        modal.classList.add('visible');
    });

    document.getElementById('saveEntry').addEventListener('click', async () => {
        const date = editor.dataset.date;
        const mood = editor.dataset.mood;
        const photos = JSON.parse(editor.dataset.photos || '[]');
        const text = editor.value.trim();

        try {
            await fetchWithAuth('/api/diary', {
                method: 'POST',
                body: JSON.stringify({ date, text, mood, photos })
            });
            modal.classList.remove('visible');
            loadEntries();
        } catch (err) {
            alert('Ошибка сохранения');
        }
    });

    closeModalBtn.addEventListener('click', () => modal.classList.remove('visible'));
    modal.addEventListener('click', (e) => { if(e.target === modal) modal.classList.remove('visible'); });

    loadEntries();
});