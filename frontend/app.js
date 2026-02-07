
// Конфигурация
const API_BASE_URL = 'http://localhost:3000';
const API_ENDPOINTS = {
    getBooks: '/api/physical/books',
    borrowBook: '/api/physical/loan',
    returnBook: '/api/physical/return',
    health: '/api/health'
};
const ADMIN_PANEL_URL = 'http://localhost/php-system/admin.php';

let currentTab = 'search';
let books = [];

document.addEventListener('DOMContentLoaded', function() {
    console.log('Библиотечная система загружена');
    
    initTabs();
    initSearch();
    initOperations();
    initAdminPanel();
    checkApiStatus();
    updateTime();
    setInterval(updateTime, 1000);
    loadSampleData();
    
    // Автопоиск при загрузке
    setTimeout(() => {
        document.getElementById('search-input').value = '';
        performSearch();
    }, 1000);
});

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.dataset.tab;
            switchTab(tabId);
        });
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    currentTab = tabId;
    
    if (tabId === 'admin') {
        generateReport();
    }
}

function initSearch() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const showAllBtn = document.getElementById('show-all-btn');
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
    
    if (showAllBtn) {
        showAllBtn.addEventListener('click', () => {
            document.getElementById('search-input').value = '';
            performSearch();
        });
    }
}

async function performSearch() {
    const query = document.getElementById('search-input').value.trim();
    const resultsDiv = document.getElementById('search-results');
    const statsDiv = document.getElementById('results-stats');
    
    console.log(`🔍 Поиск: "${query}"`);
    
    resultsDiv.innerHTML = '<p class="placeholder"><i class="fas fa-spinner fa-spin"></i> Загрузка книг...</p>';
    statsDiv.innerHTML = '';
    
    try {
        // Добавляем параметр поиска если есть
        let url = ${API_BASE_URL}${API_ENDPOINTS.getBooks};
        if (query) {
            url += ?search=${encodeURIComponent(query)};
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Ошибка API: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ API ответ:', result);
        
        let books = [];
        if (result.success && result.data && Array.isArray(result.data)) {
            books = result.data;
        } else if (Array.isArray(result)) {
            books = result;
        }
        
        console.log(`📚 Получено книг: ${books.length} (источник: ${result.source || 'API'})`);
        
        if (books.length === 0) {
            resultsDiv.innerHTML = '<p class="placeholder">В базе данных нет книг</p>';
            statsDiv.innerHTML = Найдено: <strong>0</strong> из 0 книг;
            return;
        }
        
        let filteredBooks = books;
        
        if (query) {
            const queryLower = query.toLowerCase();
            filteredBooks = books.filter(book => {
                const title = (book.title || '').toLowerCase();
                const author = (book.author || '').toLowerCase();
                return title.includes(queryLower) || author.includes(queryLower);
            });
        }
        
        const onlyAvailable = document.


getElementById('filter-available').checked;
        if (onlyAvailable) {
            filteredBooks = filteredBooks.filter(book => book.status === 'available');
        }
        
        statsDiv.innerHTML = Найдено: <strong>${filteredBooks.length}</strong> из ${books.length} книг (${result.source || 'API'});
        
        if (filteredBooks.length === 0) {
            resultsDiv.innerHTML = <p class="placeholder">По запросу "${query}" книги не найдены</p>;
            return;
        }
        
        resultsDiv.innerHTML = filteredBooks.map(book => `
            <div class="book-card">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author"><i class="fas fa-user-pen"></i> ${book.author}</p>
                <p><i class="fas fa-hashtag"></i> Инв. номер: <strong>${book.inventory_number}</strong></p>
                <p><i class="fas fa-calendar"></i> Год: ${book.year}</p>
                <p><i class="fas fa-map-marker-alt"></i> Место: ${book.location}</p>
                <div class="book-status ${book.status === 'available' ? 'available' : 'borrowed'}">
                    ${book.status === 'available' ? '✅ Доступна' : '📖 Выдана'}
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        resultsDiv.innerHTML = `
            <p class="placeholder error">
                <i class="fas fa-exclamation-triangle"></i> Ошибка загрузки
                <br><small>${error.message}</small>
                <br><small>Проверьте работу Node.js сервера на порту 3000</small>
            </p>
        `;
    }
}

function initOperations() {
    document.getElementById('borrow-btn').addEventListener('click', borrowBook);
    document.getElementById('return-btn').addEventListener('click', returnBook);
}

async function borrowBook() {
    const invNumber = document.getElementById('borrow-inv').value.trim();
    const readerId = document.getElementById('reader-id').value.trim();
    const resultDiv = document.getElementById('borrow-result');
    
    console.log('🔍 Отладка borrowBook:', { invNumber, readerId });

    if (!invNumber || !readerId) {
        showResult(resultDiv, 'error', 'Заполните все поля');
        return;
    }
    
    showResult(resultDiv, 'loading', 'Выдача книги...');
    
    try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.borrowBook}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                inventory_number: invNumber, 
                reader_id: readerId 
            })
        });
        
        if (!response.ok) {
            throw new Error(`API: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showResult(resultDiv, 'success', `
                <strong>✅ Успешно!</strong><br>
                ${result.message}<br>
                ${result.loan_id ? ID займа: ${result.loan_id} : ''}
            `);
            
            document.getElementById('borrow-inv').value = '';
            document.getElementById('reader-id').value = '';