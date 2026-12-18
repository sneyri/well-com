import loadJson from '../utils/loadJson.js';

const home = loadJson('home');
const privateCards = loadJson('private-cards');
const businessCards = loadJson('business-cards');
const cardsByUrl = new Map([...privateCards, ...businessCards].map(card => [card.url, card]));
const servicePages = loadJson('service-pages');
const businessPages = loadJson('business');
const plans = loadJson('plans');
const planOptions = loadJson('plan-options');
const conditions = loadJson('plan-conditions');
const channels = loadJson('channels');
const stocks = loadJson('stocks');
const contactPage = loadJson('contact-page');
const about = loadJson('about');
const help = loadJson('help');
const terms = loadJson('terms');
const vacancy = loadJson('vacancy');
const payments = loadJson('payments');
const instructions = loadJson('payment-instructions');

function privateGroups(page) {
    return page.groups.map(group => ({
        title: group.title,
        plans: group.plans.map(id => {
            const plan = plans[id];
            const keys = page.catalog ? plan.options.concat(plan.extra || []) : plan.options;
            return { ...plan, id, options: keys.map(key => planOptions[key]) };
        })
    }));
}

function businessGroups(page) {
    if (!page.plans) {
        return [];
    }

    const tariffs = page.plans.map((plan, id) => {
        const speeds = plan.speeds.map((speed, index) => ({
            ...speed, type: 'radio', selected: index === 0
        }));

        return {
            id, name: plan.name, list: plan.list, prefix: 'за',
            price: 0, initial: speeds[0].price, facts: [],
            options: speeds.concat(page.extras)
        };
    });
    return [{ plans: tariffs }];
}

function businessPage(url) {
    const page = businessPages[url];
    if (!page.parent) {
        return page;
    }

    // Подстраницы СМР показывают соседние работы из той же вкладки.
    const parent = businessPages[page.parent];
    const tab = parent.tabs.find(tab => tab.links.some(link => link.url === url));
    return {
        ...page,
        advantages: parent.advantages,
        anchors: parent.anchors,
        cards: parent.cards,
        related: {
            title: parent.relatedTitle,
            links: tab.links.filter(link => link.url !== url)
        }
    };
}

class PagesController {
    home = (req, res) => {
        res.render('pages/index', { title: 'ВЭЛЛКОМ', privateCards, businessCards, home });
    };

    individuals = (req, res) => {
        this.renderService(res, '/private/', 'pages/private');
    };

    business = (req, res) => {
        this.renderService(res, '/dlya-businessa/', 'pages/dlya-businessa');
    };

    service = (item, section) => (req, res) => {
        const template = businessPages[item.url] ? 'pages/dlya-businessa' : 'pages/service';
        this.renderService(res, item.url, template, section);
    };

    renderService(res, url, template, parent = null) {
        const business = Boolean(businessPages[url]);
        const page = business ? businessPage(url) : servicePages[url];
        res.render(template, {
            title: page.title || page.hero.title,
            parent,
            landing: !parent,
            business,
            page: { ...page, cards: page.cards.map(key => cardsByUrl.get(key)) },
            groups: business ? businessGroups(page) : privateGroups(page),
            conditions,
            channels,
            paymentSummary: help.paymentSummary
        });
    }

    stocks = (req, res) => {
        res.render('pages/stocks', { title: 'Акции', stocks });
    };

    channels = (req, res) => {
        res.render('pages/channels', { title: 'Каналы', channels });
    };

    about = (req, res) => {
        res.render('pages/about', { title: 'О компании', page: about, home, privateCards, businessCards });
    };

    jobs = (req, res) => {
        const detail = res.locals.currentPath !== '/about/vacancy';
        const title = detail ? vacancy.title : 'Вакансии';
        res.render('pages/vacancy', { title, detail, job: vacancy });
    };

    help = (req, res) => {
        res.render('pages/help', { title: 'Помощь', page: help, paymentSummary: help.paymentSummary, services: servicePages });
    };

    payment = url => (req, res) => {
        const { title, intro, television } = payments[url];
        const paragraphs = [
            ...instructions.start,
            television ? instructions.tvAccount : instructions.account,
            ...instructions.bank,
            television ? instructions.tvDetails : instructions.details,
            ...instructions.end
        ];
        if (intro) {
            paragraphs.unshift(intro);
        }
        res.render('pages/article', { title, paragraphs, parent: { title: 'Помощь', url: '/help/' } });
    };

    terms = (req, res) => {
        res.render('pages/article', { ...terms, parent: null });
    };

    contacts = (req, res) => {
        res.render('pages/contacts', { title: 'Контакты', page: contactPage });
    };
}

export default new PagesController();
