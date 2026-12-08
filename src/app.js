import {
    notFound,
    errorHandler
} from './middlewares/errors.middleware.js';

import express from 'express';
import expressLayouts from 'express-ejs-layouts';

import pagesRouter from './routes/pages.routes.js'
import loadJson from './utils/loadJson.js';

const app = express();

app.locals.navigations = loadJson('navigation')

app.use(express.json());
app.use(express.static('public'));

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(expressLayouts);
app.set('layout', 'layout');

app.use('/', pagesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
