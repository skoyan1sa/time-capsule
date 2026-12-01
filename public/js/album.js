document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const albumId = urlParams.get('id');
    if (!albumId) { window.location.href = 'history.html'; return; }

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
        });
    });

    const TOTAL_SPREADS = 20;
    let currentSpread = 0;
    let currentAlbumData = JSON.parse(localStorage.getItem(`albumData_${albumId}`)) || {
        spreads: Array(TOTAL_SPREADS).fill(null).map(() => ({ html: '' }))
    };

    const bookSpread = document.getElementById('bookSpread');
    const pageIndicator = document.getElementById('pageIndicator');

    function stripZIndex(htmlString) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlString;
        tempDiv.querySelectorAll('.draggable-element').forEach(el => {
            el.style.zIndex = '';
        });
        return tempDiv.innerHTML;
    }

    function saveCurrentSpread() {

        const cleanHtml = stripZIndex(bookSpread.innerHTML);
        currentAlbumData.spreads[currentSpread].html = cleanHtml;
        localStorage.setItem(`albumData_${albumId}`, JSON.stringify(currentAlbumData));
    }

    function loadSpread(index) {
        bookSpread.innerHTML = currentAlbumData.spreads[index].html;
        pageIndicator.textContent = `Разворот ${index + 1}`;
        
        document.querySelectorAll('.draggable-element').forEach(el => {
            const dragHandle = el.querySelector('.drag-handle');
            const resizeHandle = el.querySelector('.resize-handle');
            
            if (dragHandle) attachDrag(el, dragHandle);
            if (resizeHandle) attachResize(el, resizeHandle);
        });
    }

    window.flipPage = (dir) => {
        if (dir === 'next' && currentSpread >= TOTAL_SPREADS - 1) return;
        if (dir === 'prev' && currentSpread <= 0) return;

        saveCurrentSpread();
        bookSpread.classList.add('flipping');
        
        setTimeout(() => {
            if (dir === 'next') currentSpread++;
            else currentSpread--;
            loadSpread(currentSpread);
            bookSpread.classList.remove('flipping');
        }, 200);
    };

    document.getElementById('albumPhotoInput').addEventListener('change', (e) => {
        Array.from(e.target.files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const wrapper = document.createElement('div');
                wrapper.className = 'draggable-element';
                wrapper.style.width = '200px';
                wrapper.style.top = '50px';
                wrapper.style.left = '50px';

                const img = document.createElement('img');
                img.src = event.target.result;
                img.style.width = '100%';
                img.style.display = 'block';
                img.style.pointerEvents = 'none';

                const dragHandle = document.createElement('div');
                dragHandle.className = 'drag-handle';
                dragHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';

                const handle = document.createElement('div');
                handle.className = 'resize-handle';

                wrapper.appendChild(dragHandle);
                wrapper.appendChild(img);
                wrapper.appendChild(handle);
                bookSpread.appendChild(wrapper);
                
                attachDrag(wrapper, dragHandle);
                attachResize(wrapper, handle);
            };
            reader.readAsDataURL(file);
        });
        e.target.value = '';
    });

    document.getElementById('addTextBtn').addEventListener('click', () => {
        const wrapper = document.createElement('div');
        wrapper.className = 'draggable-element';
        wrapper.style.top = '80px';
        wrapper.style.left = '80px';

        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle';
        dragHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';
        
        const text = document.createElement('div');
        text.className = 'editable-text';
        text.contentEditable = 'true';
        text.textContent = 'Твой текст...';
        
        wrapper.appendChild(dragHandle);
        wrapper.appendChild(text);
        bookSpread.appendChild(wrapper);
        
        attachDrag(wrapper, dragHandle);
        text.focus();
    });

    document.querySelectorAll('.sticker-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const wrapper = document.createElement('div');
            wrapper.className = 'draggable-element';
            wrapper.innerHTML = btn.innerHTML;
            wrapper.style.fontSize = '60px';
            wrapper.style.top = '100px';
            wrapper.style.left = '100px';
            
            const dragHandle = document.createElement('div');
            dragHandle.className = 'drag-handle';
            dragHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';
            wrapper.appendChild(dragHandle);
            
            const icon = wrapper.querySelector('i');
            if (icon) icon.style.pointerEvents = 'none';

            bookSpread.appendChild(wrapper);
            attachDrag(wrapper, dragHandle);
        });
    });

    window.addShape = (type) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'draggable-element';
        wrapper.style.width = '100px';
        wrapper.style.height = '100px';
        wrapper.style.backgroundColor = 'rgba(209, 122, 142, 0.4)';
        wrapper.style.border = '2px solid #d17a8e';
        wrapper.style.top = '150px';
        wrapper.style.left = '150px';
        if (type === 'circle') wrapper.style.borderRadius = '50%';
        if (type === 'line') { wrapper.style.height = '4px'; wrapper.style.backgroundColor = '#3b2a2a'; wrapper.style.border = 'none'; }
        
        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle';
        dragHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';
        wrapper.appendChild(dragHandle);
        
        bookSpread.appendChild(wrapper);
        attachDrag(wrapper, dragHandle);
    };

    function attachDrag(el, dragHandle) {
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        dragHandle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            document.querySelectorAll('.draggable-element').forEach(item => item.classList.remove('selected'));
            el.classList.add('selected');

            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = parseInt(window.getComputedStyle(el).left) || 0;
            startTop = parseInt(window.getComputedStyle(el).top) || 0;
            el.style.zIndex = 100; 
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            el.style.left = `${startLeft + (e.clientX - startX)}px`;
            el.style.top = `${startTop + (e.clientY - startY)}px`;
        });

        document.addEventListener('mouseup', () => { 
            if (isDragging) {
                isDragging = false; 
                el.style.zIndex = ''; 
            }
        });
    }

    function attachResize(wrapper, handle) {
        let isResizing = false;
        let startX, startWidth;

        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            e.preventDefault();
            isResizing = true;
            startX = e.clientX;
            startWidth = parseInt(window.getComputedStyle(wrapper).width) || 100;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            const newWidth = startWidth + (e.clientX - startX);
            if (newWidth > 40) wrapper.style.width = newWidth + 'px';
        });

        document.addEventListener('mouseup', () => { isResizing = false; });
    }

    bookSpread.addEventListener('mousedown', (e) => {
        if (e.target === bookSpread) {
            document.querySelectorAll('.draggable-element').forEach(item => item.classList.remove('selected'));
        }
    });

    window.applyStyle = (command, value = null) => {
        document.execCommand(command, false, value);
    };

    document.getElementById('saveAlbum').addEventListener('click', () => {
        saveCurrentSpread();
        const albums = JSON.parse(localStorage.getItem('timeCapsuleAlbums')) || [];
        const album = albums.find(a => a.id === albumId);
        if (album) {
            const filledSpreads = currentAlbumData.spreads.filter(s => s.html && s.html.trim() !== '').length;
            album.count = filledSpreads;
            localStorage.setItem('timeCapsuleAlbums', JSON.stringify(albums));
        }
        alert('Альбом сохранён! ♡');
        window.location.href = 'history.html';
    });

    loadSpread(0);
});