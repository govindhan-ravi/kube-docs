const express = require('express');
const { engine } = require('express-handlebars');

// API Endpoint - resolves via Kubernetes DNS
const ENDPOINT = 'randomreads-api';

const app = express();
app.use(express.static('public'));

// Configure Handlebars view engine
app.engine('handlebars', engine({
    helpers: {
        isCompleted: function (status) {
            if (status == "completed") {
                return true;
            } else {
                return false;
            }
        },
    },
    defaultLayout: 'main',
}));
app.set('view engine', 'handlebars');
app.set('views', './views');

// GET request - fetch from API and render page
app.get('/', async (req, res) => {
    fetch(`http://${ENDPOINT}/`)
        .then(response => response.json())
        .then(data => res.render('index', {
            title: data.title,
            author: data.author
        }));
});

// Start server on port 80
app.listen(80, () => {
    console.log('The web server has started on port 80');
});
