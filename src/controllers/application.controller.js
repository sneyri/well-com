import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

function isSingleLine(value, limit) {
    return typeof value === 'string' && value.length <= limit &&
        value.trim().length > 0 && !/[\x00-\x1f\x7f<>]/.test(value);
}

class ApplicationController {
    thanks = (req, res) => {
        res.render('pages/thanks', { title: 'Спасибо за заявку!' });
    };

    application = async (req, res) => {
        if (req.get('Sec-Fetch-Site') === 'cross-site') {
            return res.status(403).render('errors/application-error', {
                title: 'Ошибка отправки заявки',
                errors: ['Отправьте заявку с формы на сайте']
            });
        }

        const { name, phone, consent, source = '/', subject = 'Заказать звонок', email = '', message = '' } = req.body ?? {};
        const errors = [];
        const normalizedPhone = typeof phone === 'string' ? phone.replace(/[ ()-]/g, '') : '';

        if (!isSingleLine(name, 100)) {
            errors.push('Укажите имя');
        }

        if (!/^(?:\+7|8)\d{10}$/.test(normalizedPhone) || phone.length > 25) {
            errors.push('Укажите корректный номер телефона');
        }

        if (consent !== 'yes') {
            errors.push('Необходимо согласие на обработку персональных данных');
        }

        if (email !== '' && (!isSingleLine(email, 200) || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email))) {
            errors.push('Проверьте электронную почту');
        }

        if (typeof message !== 'string' || message.length > 2000 || message.includes('\0') ||
            !isSingleLine(subject, 500) || typeof source !== 'string' ||
            source.length > 500 || !/^\/(?:[\w-]+(?:\/[\w-]+)*\/?)?$/.test(source)) {
            errors.push('Проверьте данные заявки');
        }

        if (errors.length) {
            return res.status(400).render('errors/application-error', { title: 'Ошибка отправки заявки', errors });
        }

        const record = { createdAt: new Date(), name: name.trim(), phone: normalizedPhone, email, message, consent, subject, source };
        const directory = req.app.get('applicationsDirectory');
        await mkdir(directory, { recursive: true, mode: 0o700 });
        const file = join(directory, randomUUID() + '.json');
        await writeFile(file, JSON.stringify(record, null, 4), { flag: 'wx', mode: 0o600 });
        res.redirect(303, '/applications/thanks/');
    };
}

export default new ApplicationController();
