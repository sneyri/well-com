const dialog = document.getElementById('application-dialog');
const title = dialog.querySelector('.dialog__title');
const summary = dialog.querySelector('.dialog__selection');
const subject = dialog.querySelector('[name=subject]');

for (const button of document.querySelectorAll('[data-dialog-title]')) {
    button.addEventListener('click', () => {
        const card = button.closest('.plan');
        title.textContent = button.dataset.dialogTitle;
        summary.hidden = !card;
        summary.textContent = '';

        if (card) {
            const selection = [...card.querySelectorAll('input:checked')].map(input => input.dataset.name);
            selection.push(button.textContent.trim());
            summary.textContent = selection.join(' · ');
        }

        subject.value = [title.textContent, summary.textContent].filter(Boolean).join(' — ');
        dialog.showModal();
    });
}

for (const button of document.querySelectorAll('[data-open]')) {
    button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
}
for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
}

for (const modal of document.querySelectorAll('.dialog')) {
    modal.addEventListener('click', event => {
        const rect = modal.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom;

        if (event.target === modal && outside) {
            modal.close();
        }
    });
}

const cookie = document.querySelector('.cookie');
const hasConsent = document.cookie.split('; ').includes('cookiesConsent=Y');
// С условиями можно ознакомиться до принятия cookie.
if (location.pathname.replace(/\/+$/, '') !== '/confidentiality' && !hasConsent) {
    cookie.showModal();
}
cookie.querySelector('button').addEventListener('click', () => {
    document.cookie = 'cookiesConsent=Y; Path=/; Max-Age=31536000; SameSite=Lax';
    cookie.close();
});

const scrollUp = document.querySelector('.scroll-up');

function updateScrollButton() {
    scrollUp.hidden = window.scrollY < 300;
}

window.addEventListener('scroll', updateScrollButton, { passive: true });
scrollUp.addEventListener('click', () => window.scrollTo({ top: 0 }));
updateScrollButton();
