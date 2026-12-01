document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('from') !== 'profile') {
        return;
    }

    // Не создаём повторную стрелочку
    if (document.querySelector('.back-to-profile')) {
        return;
    }

    const backButton = document.createElement('a');

    backButton.href = 'profile.html';
    backButton.className = 'back-to-profile';
    backButton.textContent = '← Назад к профилю';

    Object.assign(backButton.style, {
        position: 'fixed',
        top: '85px',
        left: '230px',
        zIndex: '9999',
        display: 'inline-block',
        padding: '11px 18px',
        color: '#e5c5d0',
        background: '#291923',
        border: '1px solid #704352',
        borderRadius: '25px',
        fontFamily: 'Montserrat, sans-serif',
        fontSize: '13px',
        textDecoration: 'none'
    });

    document.body.appendChild(backButton);
});