export function notFound(req, res) {
    res.status(404).render('errors/404', {
        title: 'Страница не найдена'
    });
}

export function errorHandler(err, req, res, next) {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render('errors/500', {
        title: 'Внутренняя ошибка сервера'
    });
}
