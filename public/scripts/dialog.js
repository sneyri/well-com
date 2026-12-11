const dialog = document.querySelector('.dialog')
const title = dialog.querySelector('.dialog__title')
const closeBtn = dialog.querySelector('.dialog__close-btn')
const openBtns = document.querySelectorAll('[data-dialog-title]')

openBtns.forEach(button => {
    button.addEventListener('click', () => {
        title.textContent = button.dataset.dialogTitle
        dialog.showModal()
    })
})

closeBtn.addEventListener('click', () => dialog.close())

dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect()

    if (
        event.target === dialog &&
        (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    ) {
        dialog.close()
    }
})