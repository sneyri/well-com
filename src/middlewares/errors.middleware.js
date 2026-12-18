export function notFound(req, res) {
    res.status(404).render('errors/404', {
        title: 'Страница не найдена'
    });
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (req.method === 'POST' && [400, 413, 415].includes(err.status)) {
        const message = err.status === 413 ? 'Слишком большой объём данных в форме' : 'Неверный формат данных формы';
        return res.status(err.status).render('errors/application-error', {
            title: 'Ошибка отправки заявки',
            errors: [message]
        });
    }

    console.error(err.message);
    res.status(500).render('errors/500', {
        title: 'Внутренняя ошибка сервера'
    });
}
