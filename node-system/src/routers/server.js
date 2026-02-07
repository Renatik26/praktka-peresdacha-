// В node-system/.env добавить:
PHP_API_URL=http //localhost:8000/rest-api.php

// В server.js:
const PHP_API_URL = process.env.PHP_API_URL;

app.get('/api/physical/books', async (req, res) => {
    try {
        const response = await axios.get(`${PHP_API_URL}/books`);
        res.json({
            success: true,
            source: 'PHP REST API',
            ...response.data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Ошибка подключения к PHP API'
        });
    }
});