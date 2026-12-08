import loadJson from '../utils/loadJson.js';

class PagesController {
    constructor() {
        this.services = loadJson('services');
        this.navigations = loadJson('navigation');
    }

    renderPage = (res, title, page) => {
        res.render(page, {
            title: title,
            services: this.services,
            navigations: this.navigations
        });
    }

    home = (req, res) => {
        this.renderPage(res, 'ВЭЛЛКОМ', 'pages/index');
    }

    individuals = (req, res) => {
        this.renderPage(res, 'Для частных лиц', 'pages/private');
    }

    business = (req, res) => {
        this.renderPage(res, 'Для бизнеса', 'pages/dlya-businessa');
    }
}

export default new PagesController();
