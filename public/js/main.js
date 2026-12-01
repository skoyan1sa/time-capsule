
// ==========================================
// ТЕКУЩАЯ ДАТА
// ==========================================

const dateElement = document.getElementById('currentDate');

if (dateElement) {
    const today = new Date();

    dateElement.textContent = today.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}


// ==========================================
// ВЫБОР НАСТРОЕНИЯ
// ==========================================

const moodButtons = document.querySelectorAll('.mood-option');
const moodResult = document.getElementById('moodResult');

moodButtons.forEach(button => {

    button.addEventListener('click', () => {

        moodButtons.forEach(item => {
            item.classList.remove('selected');
        });

        button.classList.add('selected');

        const mood = button.dataset.mood;

        moodResult.textContent = `Сегодня настроение: ${mood} ♡`;

    });

});


// ==========================================
// ПОИСК
// ==========================================

const searchButton = document.getElementById('searchButton');
const searchPanel = document.getElementById('searchPanel');
const closeSearch = document.getElementById('closeSearch');

if (searchButton && searchPanel) {

    searchButton.addEventListener('click', () => {

        searchPanel.classList.toggle('visible');

        if (searchPanel.classList.contains('visible')) {
            searchPanel.querySelector('input').focus();
        }

    });

}

if (closeSearch && searchPanel) {

    closeSearch.addEventListener('click', () => {
        searchPanel.classList.remove('visible');
    });

}
