const burgerButton = document.querySelector('.header__burger-btn');
const navigation = document.getElementById('main-navigation');
const mobileViewport = window.matchMedia('(width <= 768px)');

function setMenuOpen(isOpen) {
    if (isOpen) {
        const headerBottom = navigation.parentElement.getBoundingClientRect().bottom;
        navigation.style.setProperty('--navigation-top', `${headerBottom}px`);
    }

    navigation.classList.toggle('nav--open', isOpen);
    document.body.classList.toggle('body--locked', isOpen);
    navigation.inert = mobileViewport.matches && !isOpen;
    burgerButton.setAttribute('aria-expanded', String(isOpen));
    burgerButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
}

burgerButton.addEventListener('click', () => {
    setMenuOpen(mobileViewport.matches && !navigation.classList.contains('nav--open'));
});

window.addEventListener('resize', () => {
    setMenuOpen(mobileViewport.matches && navigation.classList.contains('nav--open'));
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('nav--open')) {
        burgerButton.focus();
        setMenuOpen(false);
    }
});

setMenuOpen(false);
