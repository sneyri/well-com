import loadJson from '../utils/loadJson.js';

class PagesController {
    renderPage = (res, title, page) => {
        res.render(page, { title });
    };

    home = (req, res) => {
        this.renderPage(res, 'ВЭЛЛКОМ', 'pages/index');
    };

    individuals = (req, res) => {
        this.renderPage(res, 'Для частных лиц', 'pages/private');
    };

    business = (req, res) => {
        this.renderPage(res, 'Для бизнеса', 'pages/dlya-businessa');
    };

    about = (req, res) => {
        this.renderPage(res, 'Компания', 'pages/about');
    };
}

export default new PagesController();
