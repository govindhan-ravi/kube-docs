const express = require('express');
const { engine } = require('express-handlebars');
const bodyParser = require('body-parser');

// API Endpoint - resolves via Kubernetes DNS
const ENDPOINT = 'todo-api';

const app = express();
app.use(express.static('public'));

// Configure Handlebars
app.engine('handlebars', engine({
    helpers: {
        isCompleted: function (status) {
            return status === "completed";
        },
    },
    defaultLayout: 'main',
}));
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// GET - Fetch tasks and render page
app.get('/', async (req, res) => {
    fetch(`http://${ENDPOINT}/`)
        .then(response => response.json())
        .then(data => res.render('index', { items: data }));
});

// POST - Create new task
app.post('/', (req, res) => {
    const data = { task: `${req.body.task}` };
    fetch(`http://${ENDPOINT}/`, {
        method: 'POST',
        body: JSON.stringify(data),
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
    }).then(() => res.redirect('/'));
});

// GET - Update task status
app.get('/:status/:id', (req, res) => {
    const data = { id: `${req.params.id}`, status: `${req.params.status}` };
    fetch(`http://${ENDPOINT}/update`, {
        method: 'POST',
        body: JSON.stringify(data),
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
    }).then(() => res.redirect('/'));
});

// GET - Delete task
app.get('/:id', (req, res) => {
    const data = { id: `${req.params.id}` };
    fetch(`http://${ENDPOINT}/delete`, {
        method: 'POST',
        body: JSON.stringify(data),
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
    }).then(() => res.redirect('/'));
});

// Start server
app.listen(80, () => {
    console.log('The web server has started on port 80');
});
