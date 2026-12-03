import loadJson from '../utils/loadJson.js';

class PagesController {
    constructor() {
        this.services = loadJson('services');
        this.navigations = loadJson('navigation');
    }

    renderPage = (res, title) => {
        res.render('index', {
            title: title,
            services: this.services,
            navigations: this.navigations
        });
    }

    home = (req, res) => {
        this.renderPage(res, 'ВЭЛЛКОМ');
    }

    individuals = (req, res) => {
        this.renderPage(res, 'Для частных лиц');
    }

    business = (req, res) => {
        this.renderPage(res, 'Для бизнеса');
    }
}

export default new PagesController();
