import express from 'express';
import expressLayouts from 'express-ejs-layouts';
import { fileURLToPath } from 'node:url';

import { errorHandler, notFound } from './middlewares/errors.middleware.js';
import pagesRouter from './routes/pages.routes.js';
import applicationRouter from './routes/application.routes.js';
import loadJson from './utils/loadJson.js';

const app = express();

app.locals.navigations = loadJson('navigation');
app.locals.contacts = loadJson('contacts');
app.locals.socialLinks = loadJson('social-links');

app.use(express.static(fileURLToPath(new URL('../public', import.meta.url))));

app.set('view engine', 'ejs');
app.set('applicationsDirectory', fileURLToPath(new URL('../storage/applications/', import.meta.url)));
app.set('views', fileURLToPath(new URL('../views', import.meta.url)));

app.use(expressLayouts);
app.set('layout', 'layout');

app.use((req, res, next) => {
    res.locals.currentPath = req.path.replace(/\/+$/, '') || '/';
    next();
});

app.use('/', pagesRouter);
app.use('/applications', express.urlencoded({ extended: false, limit: '32kb', parameterLimit: 20 }), applicationRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
