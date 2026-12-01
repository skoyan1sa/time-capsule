document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('albumsGrid');
    
    // Загружаем альбомы из памяти или создаем стандартные
    let albums = JSON.parse(localStorage.getItem('timeCapsuleAlbums')) || [
        { id: 'demo1', title: 'Лето 2026', cover: '/images/image%2014.png', count: 24 },
        { id: 'demo2', title: 'Мои 17 ♡', cover: '/images/image%2015.png', count: 37 },
        { id: 'demo3', title: 'Важное', cover: '/images/image%2016.png', count: 12 }
    ];

    function saveAlbums() {
        localStorage.setItem('timeCapsuleAlbums', JSON.stringify(albums));
    }

    function renderAlbums() {
        grid.innerHTML = `
            <div class="album-card create-album" onclick="window.createNewAlbum()">
                <div class="album-create-icon">+</div>
                <span>Новый альбом</span>
            </div>
        `;

        albums.forEach(album => {
            const card = document.createElement('a');
            card.href = `album.html?id=${album.id}`;
            card.className = 'album-card';
            
            card.innerHTML = `
                <div class="delete-album-btn" onclick="window.deleteAlbum(event, '${album.id}')" title="Удалить альбом">
                    <i class="fas fa-times"></i>
                </div>
                <div class="album-cover" onclick="window.changeCover(event, '${album.id}')">
                    <img src="${album.cover}" alt="Обложка">
                    <div class="cover-overlay">Сменить обложку</div>
                </div>
                <div class="album-info">
                    <h3 contenteditable="true" onblur="window.saveTitle(this, '${album.id}')" onclick="event.preventDefault()">${album.title}</h3>
                    <p>${album.count} записей</p>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    window.createNewAlbum = () => {
        const newId = Date.now().toString();
        albums.push({ id: newId, title: 'Новый альбом', cover: '/images/image%2014.png', count: 0 });
        saveAlbums();
        window.location.href = `album.html?id=${newId}`;
    };

    window.changeCover = (event, id) => {
        event.preventDefault();
        event.stopPropagation();
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const album = albums.find(a => a.id === id);
                    if (album) {
                        album.cover = ev.target.result;
                        saveAlbums();
                        renderAlbums();
                    }
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    };

    window.saveTitle = (element, id) => {
        const newTitle = element.textContent.trim();
        if (newTitle) {
            const album = albums.find(a => a.id === id);
            if (album) {
                album.title = newTitle;
                saveAlbums();
            }
        }
    };

    // НОВАЯ ФУНКЦИЯ: УДАЛЕНИЕ АЛЬБОМА
    window.deleteAlbum = (event, id) => {
        event.preventDefault(); // Чтобы не переходить по ссылке
        event.stopPropagation(); // Чтобы не срабатывал клик по карточке

        if (confirm('Ты уверена, что хочешь навсегда удалить этот альбом? ♡')) {
            // Удаляем из массива
            albums = albums.filter(album => album.id !== id);
            saveAlbums();
            
            // Удаляем содержимое альбома из памяти
            localStorage.removeItem(`albumData_${id}`);
            
            // Перерисовываем сетку
            renderAlbums();
        }
    };

    renderAlbums();
});