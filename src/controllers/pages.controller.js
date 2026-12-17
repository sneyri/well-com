import loadJson from '../utils/loadJson.js';

const privateCards = loadJson('private-cards');
const servicePages = loadJson('service-pages');
const helpTopics = loadJson('help');
const contactPage = loadJson('contact-page');

class PagesController {
    renderPage = (res, title, page) => {
        res.render(page, { title });
    };

    home = (req, res) => {
        res.render('pages/index', { title: 'ВЭЛЛКОМ', privateCards });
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

    service = (item, section) => (req, res) => {
        res.render('pages/service', {
            title: item.title,
            page: servicePages[item.url],
            parent: section
        });
    };

    help = (req, res) => {
        res.render('pages/help', { title: 'Помощь', topics: helpTopics });
    };

    contacts = (req, res) => {
        res.render('pages/contacts', { title: 'Контакты', page: contactPage });
    };
}

export default new PagesController();
