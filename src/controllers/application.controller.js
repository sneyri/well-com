class ApplicationController {
    application = (req, res) => {
        const { name, phone, consent } = req.body ?? {};

        const errors = [];

        if (!name || !phone || !consent) { 
            errors.push('Необходимо заполнить все поля');
        }

        const phonePattern = /^(?:\+7|8)\d{10}$/

        const normalizedPhone = typeof phone === 'string'
            ? phone.replace(/[\s()-]/g, '')
            : ''

        if (!phonePattern.test(normalizedPhone)) {
            errors.push('Укажите корректный номер телефона')
        }

        if (consent !== 'yes') {
            errors.push('Необходимо согласие на обработку персональных данных')
        }

        if (errors.length > 0) {
            return res.status(400).render('errors/application-error', { 
                title: 'Ошибка отправки заявки', 
                errors 
            })
        }

        return res.status(303).render('pages/thanks', {
            title: 'Спасибо за заявку!'
        })
    }
}

export default new ApplicationController()
