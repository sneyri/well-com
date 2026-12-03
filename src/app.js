import express from 'express';

import pagesRouter from './routes/pages.routes.js'

const app = express();

app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', './views');

app.use('/', pagesRouter);

export default app;
