const slides = document.querySelectorAll('.hero__photo');
if (slides.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let current = 0;
    setInterval(() => {
        slides[current].classList.remove('current');
        current = (current + 1) % slides.length;
        slides[current].classList.add('current');
    }, 5000);
}

for (const section of document.querySelectorAll('[data-tabs]')) {
    const tabs = section.querySelectorAll('[data-tab]');
    const panels = section.querySelectorAll('[data-panel]');
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            tabs.forEach((button, position) => {
                button.setAttribute('aria-pressed', String(position === index));
                panels[position].hidden = position !== index;
            });
        });
    });
}

for (const plan of document.querySelectorAll('.plan')) {
    plan.addEventListener('change', () => {
        let total = Number(plan.dataset.base);
        for (const option of plan.querySelectorAll('input:checked')) {
            total += Number(option.value);
        }
        plan.querySelector('output').value = total;
    });
}

for (const section of document.querySelectorAll('.cards-section--services')) {
    const track = section.querySelector('.cards');
    if (track.children.length < 2) {
        section.querySelector('.prev').hidden = true;
        section.querySelector('.next').hidden = true;
        continue;
    }

    function slide(direction) {
        const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
        const end = track.scrollWidth - track.clientWidth;
        let left = track.scrollLeft + step * direction;
        if (direction > 0 && track.scrollLeft >= end - 2) {
            left = 0;
        } else if (direction < 0 && track.scrollLeft <= 2) {
            left = end;
        }
        track.scrollTo({ left });
    }
    section.querySelector('.prev').addEventListener('click', () => slide(-1));
    section.querySelector('.next').addEventListener('click', () => slide(1));
}
