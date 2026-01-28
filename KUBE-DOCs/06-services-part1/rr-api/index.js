const express = require('express');
const app = express();

app.use(express.static('public'));

// Book recommendations array
const bookstore = [
    { title: 'My Brilliant Friend', author: 'Elena Ferrante' },
    { title: 'Piranesi', author: 'Susanna Clarke' },
    { title: 'The Summer Book', author: 'Tove Jansson' },
    { title: 'Middlemarch', author: 'George Eliot' },
    { title: 'Song of Solomon', author: 'Toni Morrison' },
    { title: 'The Tale of Genji', author: 'Lady Murasaki' }
];

// Generate random integer
function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}

// Get random book
function randomizeBook() {
    let range = bookstore.length;
    let rng = getRandomInt(range);
    return bookstore[rng];
}

// API endpoint - returns random book as JSON
app.get('/', (req, res) => {
    res.json(randomizeBook());
});

// Start server on port 80
app.listen(80, () => {
    console.log('The API server has started on port 80');
});
