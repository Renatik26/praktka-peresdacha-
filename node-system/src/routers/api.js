const express = require('express');
const router = express.Router();
const integrationController = require('../controllers/integration');
const digitalController = require('../controllers/digital');

router.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        service: 'Library REST API Gateway v1.0',
        integration: {
            php_soap: process.env.PHP_SOAP_URL ? 'configured' : 'not configured',
            php_rest: process.env.PHP_API_URL ? 'configured' : 'not configured'
        }
    });
});

// Физические книги через PHP SOAP
router.get('/physical/books', integrationController.getBooks);

// Заглушки для остальных эндпоинтов (нужно реализовать)
router.get('/physical/books/:inventory', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Эндпоинт в разработке. Используйте SOAP напрямую.'
    });
});

router.get('/physical/books/author/:author', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Эндпоинт в разработке. Используйте SOAP напрямую.'
    });
});

router.post('/physical/loan', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Эндпоинт в разработке. Используйте SOAP напрямую.'
    });
});

router.post('/physical/return', (req, res) => {
    res.status(501).json({
        success: false,
        message: 'Эндпоинт в разработке. Используйте SOAP напрямую.'
    });
});

// Цифровые ресурсы
router.get('/digital', digitalController.getAll);
router.get('/digital/:id', digitalController.getById);
router.post('/digital', digitalController.create);
router.put('/digital/:id', digitalController.update);
router.delete('/digital/:id', digitalController.delete);

module.exports = router;