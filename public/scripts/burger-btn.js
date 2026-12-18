const burgerButton = document.querySelector('.header__burger-btn');
const navigation = document.getElementById('main-navigation');
const mobileViewport = window.matchMedia('(width <= 768px)');

function setMenuOpen(isOpen) {
    if (isOpen) {
        const headerBottom = navigation.parentElement.getBoundingClientRect().bottom;
        navigation.style.setProperty('--navigation-top', `${headerBottom}px`);
    }

    if (!isOpen) {
        expandMenu(null);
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

const toggles = navigation.querySelectorAll('.nav-toggle');

let hoverOnly = null;

function expandMenu(active) {
    hoverOnly = null;
    for (const toggle of toggles) {
        toggle.setAttribute('aria-expanded', String(toggle === active));
    }
}

for (const toggle of toggles) {
    const item = toggle.parentElement;
    item.addEventListener('pointerenter', event => {
        if (!mobileViewport.matches && event.pointerType === 'mouse') {
            expandMenu(toggle);
            hoverOnly = toggle;
        }
    });
    item.addEventListener('pointerleave', () => {
        if (!mobileViewport.matches) {
            expandMenu(null);
        }
    });
    item.addEventListener('focusout', event => {
        if (!mobileViewport.matches && !item.contains(event.relatedTarget) && toggle.matches('[aria-expanded="true"]')) {
            expandMenu(null);
        }
    });
    toggle.addEventListener('click', () => {
        // Первый клик после наведения оставляет карточку открытой.
        const alreadyOpen = toggle.getAttribute('aria-expanded') === 'true' && hoverOnly !== toggle;
        expandMenu(alreadyOpen ? null : toggle);
    });
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        const active = navigation.querySelector('.nav-toggle[aria-expanded="true"]');
        if (active?.parentElement.contains(document.activeElement)) {
            active.focus();
        }
        if (navigation.classList.contains('nav--open')) {
            burgerButton.focus();
            setMenuOpen(false);
        }
        expandMenu(null);
    }
});
document.addEventListener('click', event => {
    if (!navigation.contains(event.target)) {
        expandMenu(null);
    }
});
navigation.addEventListener('click', event => {
    if (event.target.closest('a')) {
        setMenuOpen(false);
    }
});
mobileViewport.addEventListener('change', () => expandMenu(null));

setMenuOpen(false);
