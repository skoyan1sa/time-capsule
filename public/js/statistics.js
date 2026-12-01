
const STORAGE_KEY = 'timeCapsuleDiaryEntries';

let entries = {};

try {
    entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch {
    entries = {};
}

// Настроения и их значения на графике
const moodScores = {
    'Счастливое': 4,
    'Спокойное': 3,
    'Грустное': 2,
    'Злое': 1,
    'Тревожное': 1,
    'Уставшее': 2
};

// Получаем записи за последние 7 дней
function getLastSevenDays() {
    const result = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');

        result.push({
            date,
            key,
            entry: entries[key] || null
        });
    }

    return result;
}

// Строим график
function renderChart() {
    const days = getLastSevenDays();

    const line = document.getElementById('moodLine');
    const pointsGroup = document.getElementById('chartPoints');
    const datesContainer = document.getElementById('chartDates');
    const emptyMessage = document.getElementById('chartEmpty');

    const chartWidth = 660;
    const chartLeft = 20;
    const chartTop = 30;
    const chartBottom = 210;

    const points = [];

    days.forEach((day, index) => {
        const score = day.entry?.mood
            ? moodScores[day.entry.mood]
            : null;

        const x = chartLeft + (chartWidth / 6) * index;

        if (score) {
            const y = chartBottom - ((score - 1) / 3) * (chartBottom - chartTop);

            points.push({ x, y });
        } else {
            points.push(null);
        }
    });

    // Соединяем только соседние дни, для которых есть настроение
    let segments = [];
    let currentSegment = [];

    points.forEach(point => {
        if (point) {
            currentSegment.push(point);
        } else {
            if (currentSegment.length) {
                segments.push(currentSegment);
                currentSegment = [];
            }
        }
    });

    if (currentSegment.length) {
        segments.push(currentSegment);
    }

    line.setAttribute(
        'points',
        segments.map(segment =>
            segment.map(point => `${point.x},${point.y}`).join(' ')
        ).filter(Boolean).join(' ')
    );

    // Если между точками есть пропуски, рисуем отдельные линии
    pointsGroup.innerHTML = '';

    segments.forEach(segment => {
        if (segment.length > 1) {
            const polyline = document.createElementNS(
                'http://www.w3.org/2000/svg',
                'polyline'
            );

            polyline.setAttribute(
                'points',
                segment.map(point => `${point.x},${point.y}`).join(' ')
            );

            polyline.setAttribute('class', 'chart-line');
            pointsGroup.appendChild(polyline);
        }
    });

    points.forEach(point => {
        if (!point) return;

        const circle = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'circle'
        );

        circle.setAttribute('cx', point.x);
        circle.setAttribute('cy', point.y);
        circle.setAttribute('r', 6);
        circle.setAttribute('class', 'chart-point');

        pointsGroup.appendChild(circle);
    });

    datesContainer.innerHTML = '';

    days.forEach(day => {
        const label = document.createElement('span');

        label.textContent = day.date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit'
        });

        datesContainer.appendChild(label);
    });

    const hasMoodEntries = days.some(day => day.entry?.mood);

    emptyMessage.style.display = hasMoodEntries ? 'none' : 'block';
}

// Считаем процент каждого настроения
function renderMoodStatistics() {
    const allEntries = Object.values(entries).filter(
        entry => entry && entry.mood
    );

    const total = allEntries.length;

    const counts = {
        happy: 0,
        calm: 0,
        sad: 0,
        other: 0
    };

    allEntries.forEach(entry => {
        switch (entry.mood) {
            case 'Счастливое':
                counts.happy++;
                break;

            case 'Спокойное':
                counts.calm++;
                break;

            case 'Грустное':
                counts.sad++;
                break;

            default:
                counts.other++;
        }
    });

    function percent(count) {
        return total ? Math.round((count / total) * 100) : 0;
    }

    document.getElementById('happyPercent').textContent =
        percent(counts.happy) + '%';

    document.getElementById('calmPercent').textContent =
        percent(counts.calm) + '%';

    document.getElementById('sadPercent').textContent =
        percent(counts.sad) + '%';

    document.getElementById('otherPercent').textContent =
        percent(counts.other) + '%';
}

// Поиск в шапке
const searchButton = document.getElementById('searchButton');
const searchPanel = document.getElementById('searchPanel');
const closeSearch = document.getElementById('closeSearch');

searchButton.addEventListener('click', () => {
    searchPanel.classList.toggle('visible');

    if (searchPanel.classList.contains('visible')) {
        searchPanel.querySelector('input').focus();
    }
});

closeSearch.addEventListener('click', () => {
    searchPanel.classList.remove('visible');
});

// Запуск
renderChart();
renderMoodStatistics();
