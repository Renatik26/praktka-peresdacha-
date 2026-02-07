
const axios = require('axios');
const { parseString } = require('xml2js');

class IntegrationController {
    constructor() {
        this.phpSoapUrl = process.env.PHP_SOAP_URL || 'http://localhost/php-system/soap-server.php';
        console.log('🔧 PHP SOAP URL:', this.phpSoapUrl);
    }

    async getBooks(req, res) {
        try {
            console.log('📚 Запрос книг из PHP SOAP API');
            
            if (!this.phpSoapUrl) {
                console.log('⚠️ PHP SOAP не настроен, возвращаем тестовые данные');
                return this.getMockBooks(req, res);
            }
            
            // Создаем SOAP запрос для получения всех книг
            const soapRequest = `<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/" 
                   xmlns:ns1="urn:LibraryService">
    <SOAP-ENV:Body>
        <ns1:searchBooksByAuthor>
            <author_name></author_name>
        </ns1:searchBooksByAuthor>
    </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;
            
            console.log(`🔗 SOAP запрос к: ${this.phpSoapUrl}`);
            
            const response = await axios.post(this.phpSoapUrl, soapRequest, {
                headers: { 
                    'Content-Type': 'text/xml; charset=utf-8',
                    'SOAPAction': 'urn:LibraryService#searchBooksByAuthor'
                },
                timeout: 5000
            });
            
            console.log('✅ Получен SOAP ответ, парсим XML...');
            
            // Парсим XML ответ
            const result = await new Promise((resolve, reject) => {
                parseString(response.data, (err, result) => {
                    if (err) reject(err);
                    else resolve(result);
                });
            });
            
            // Извлекаем книги из SOAP ответа
            let books = [];
            try {
                const envelope = result['SOAP-ENV:Envelope'];
                const body = envelope['SOAP-ENV:Body'][0];
                const responseNode = body['ns1:searchBooksByAuthorResponse'][0];
                const returnXml = responseNode.return[0];
                
                // Парсим внутренний XML с книгами
                const booksResult = await new Promise((resolve, reject) => {
                    parseString(returnXml, (err, result) => {
                        if (err) reject(err);
                        else resolve(result);
                    });
                });
                
                if (booksResult.books && booksResult.books.book) {
                    books = booksResult.books.book.map(book => ({
                        inventory_number: book.inventory_number[0],
                        title: book.title[0],
                        author: book.author[0],
                        year: parseInt(book.year[0]),
                        location: book.location[0],
                        status: book.status[0]
                    }));
                }
                
            } catch (parseError) {
                console.error('❌ Ошибка парсинга SOAP ответа:', parseError.message);
                return this.getMockBooks(req, res);
            }
            
            res.json({
                success: true,
                source: 'PHP SOAP API',
                count: books.length,
                data: books
            });
            
        } catch (error) {
            console.error('❌ Ошибка при запросе к PHP SOAP:', error.message);
            this.getMockBooks(req, res);
        }
    }
    
    getMockBooks(req, res) {
        const books = [
            {
                inventory_number: "LIB-2023-001",
                title: "Мастер и Маргарита",
                author: "Михаил Булгаков",
                year: 1966,
                status: "available",
                location: "Сектор A, Полка 3"
            },
            {
                inventory_number: "LIB-2023-002",
                title: "Преступление и наказание",
                author: "Фёдор Достоевский",


year: 1866,
                status: "borrowed",
                location: "Сектор B, Полка 1"
            },
            {
                inventory_number: "LIB-2024-001",
                title: "Убийство в «Восточном экспрессе»",
                author: "Агата Кристи",
                year: 1934,
                status: "available",
                location: "Сектор В, Полка 2"
            }
        ];
        
        res.json({
            success: true,
            source: 'Тестовые данные (SOAP недоступен)',
            count: books.length,
            data: books
        });
    }
}

module.exports = new IntegrationController();