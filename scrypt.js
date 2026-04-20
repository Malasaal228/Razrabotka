// ===== ПЕРЕМЕННЫЕ ЭЛЕМЕНТОВ DOM =====
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const contactBtn = document.getElementById('contactBtn');
const contactModal = document.getElementById('contactModal');
const modalClose = document.getElementById('modalClose');
const contactForm = document.getElementById('contactForm');
const modalContactForm = document.getElementById('modalContactForm');

// ===== ФУНКЦИЯ: ПЕРЕКЛЮЧЕНИЕ МОБИЛЬНОГО МЕНЮ =====
menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    menuToggle.classList.toggle('active');
});

// Закрытие меню при нажатии на ссылку
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.classList.remove('active');
    });
});

// Закрытие меню при клике вне меню
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        navMenu.classList.remove('active');
        menuToggle.classList.remove('active');
    }
});

// Предотвращение закрытия меню при клике на сам тогл
menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
});

// ===== ФУНКЦИЯ: МОДАЛЬНОЕ ОКНО КОНТАКТОВ =====
// Открытие модального окна
contactBtn.addEventListener('click', () => {
    contactModal.classList.add('active');
    document.body.style.overflow = 'hidden';
});

// Закрытие модального окна
modalClose.addEventListener('click', () => {
    contactModal.classList.remove('active');
    document.body.style.overflow = 'auto';
});

// Закрытие при клике на фон
contactModal.addEventListener('click', (e) => {
    if (e.target === contactModal) {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Закрытие по клавише Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal.classList.contains('active')) {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// ===== ФУНКЦИЯ: ОБРАБОТКА ОТПРАВКИ ФОРМ =====
// Обработка основной формы контактов
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(contactForm);
});

// Обработка модальной формы контактов
modalContactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleFormSubmit(modalContactForm);
    // Закрытие модального окна после отправки
    setTimeout(() => {
        contactModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }, 500);
});

// Функция обработки отправки формы
async function handleFormSubmit(form) {
    const data = {
        name: form.querySelector('input[type="text"]').value,
        email: form.querySelector('input[type="email"]').value,
        phone: form.querySelector('input[type="tel"]').value || 'Не указан',
        message: form.querySelector('textarea').value
    };

    console.log('Данные формы (отправка):', data);

    try {
        const res = await fetch('/api/send-message', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const json = await res.json().catch(() => ({}));

        if (res.ok && json.ok) {
            showSuccessMessage(form);
            form.reset();
        } else {
            console.error('Ошибка отправки заявки:', json);
            alert('Ошибка при отправке заявки. Проверьте консоль.');
        }
    } catch (err) {
        console.error('Сетевая ошибка при отправке заявки:', err);
        alert('Сетевая ошибка при отправке заявки. Сервер может быть не запущен.');
    }
}

// Функция для показания сообщения об успехе
function showSuccessMessage(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    // Изменение текста кнопки
    submitBtn.textContent = '✓ Отправлено!';
    submitBtn.style.pointerEvents = 'none';
    submitBtn.style.opacity = '0.7';

    // Восстановление исходного текста через 3 секунды
    setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.style.pointerEvents = 'auto';
        submitBtn.style.opacity = '1';
    }, 3000);

    // Логирование успешной отправки
    console.log('Сообщение успешно отправлено!');
}

// ===== ФУНКЦИЯ: ПЛАВНАЯ ПРОКРУТКА (ДОПОЛНИТЕЛЬНО) =====
// Добавление эффекта плавной прокрутки для всех якорных ссылок
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                // Закрытие мобильного меню если открыто
                if (navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
                
                // Плавный скролл с учётом высоты навигации
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ===== ФУНКЦИЯ: АНИМАЦИЯ ПРИ ПРОКРУТКЕ (INTERSECTION OBSERVER) =====
// Создание Observer для анимации элементов при появлении в viewport

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Наблюдение за элементами для анимации
document.querySelectorAll('.service-card, .portfolio-item, .timeline-content').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
});

// ===== ФУНКЦИЯ: АКТИВНАЯ НАВИГАЦИЯ ПРИ ПРОКРУТКЕ =====
// Обновление активного пункта меню при прокрутке

window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;

        if (pageYOffset >= sectionTop - 200) {
            currentSection = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === currentSection) {
            link.classList.add('active');
        }
    });
});

// ===== ФУНКЦИЯ: ОПТИМИЗАЦИЯ ДЛЯ МОБИЛЬНЫХ =====
// Обнаружение мобильного устройства
function isMobileDevice() {
    return window.innerWidth <= 768;
}

// Отключение плавной прокрутки для мобильных при необходимости производительности
if (!isMobileDevice()) {
    // Дополнительные оптимизации для десктопа
    document.documentElement.style.scrollBehavior = 'smooth';
}

// Обработка изменения размера окна
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Закрытие меню при переходе на десктоп
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        }
    }, 250);
});

// ===== ФУНКЦИЯ: РАБОТА С ОТЗЫВАМИ =====
async function loadReviews() {
    try {
        const res = await fetch('/api/reviews');
        const reviews = await res.json();
        
        const reviewsGrid = document.getElementById('reviewsGrid');
        if (!reviewsGrid) return;
        
        reviewsGrid.innerHTML = '';
        
        reviews.forEach(review => {
            const stars = '\u2605'.repeat(review.stars) + '\u2606'.repeat(5 - review.stars);
            const card = document.createElement('div');
            card.className = 'review-card';
            card.dataset.id = review.id;
            const websiteHtml = review.image && review.image.startsWith('http') ? `<a href="${review.image}" target="_blank" style="display:inline-block; margin-bottom:10px; color:#6366f1; text-decoration:none;">${review.image}</a>` : '';
            card.innerHTML = `
                ${websiteHtml}
                <div class="review-stars">${stars}</div>
                <p class="review-text">"${review.text}"</p>
                <p class="review-author">- ${review.name}</p>
                <div class="review-actions" style="display:none; margin-top:10px;">
                    <button class="btn-edit" onclick="editReview(${review.id})">Редактировать</button>
                    <button class="btn-delete" onclick="deleteReview(${review.id})">Удалить</button>
                </div>
            `;
            reviewsGrid.appendChild(card);
        });
    } catch (err) {
        console.error('Ошибка загрузки отзывов:', err);
    }
}

function openAddReviewModal() {
    document.getElementById('addReviewModal').style.display = 'flex';
    document.getElementById('addReviewName').value = '';
    document.getElementById('addReviewText').value = '';
    document.getElementById('addReviewStars').value = '5';
    document.getElementById('addReviewImage').value = '';
    setTimeout(() => updateStarButtons(5), 100);
}

function closeAddReviewModal() {
    document.getElementById('addReviewModal').style.display = 'none';
}

function updateStarButtons(star) {
    document.getElementById('addReviewStars').value = star;
    const buttons = document.querySelectorAll('.star-btn');
    buttons.forEach((btn, index) => {
        if (index < star) {
            btn.style.background = '#fbbf24';
            btn.style.color = 'white';
        } else {
            btn.style.background = '#e5e7eb';
            btn.style.color = 'black';
        }
    });
}

document.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        updateStarButtons(parseInt(btn.dataset.star));
    });
});

async function addReview() {
    const name = document.getElementById('addReviewName').value;
    const text = document.getElementById('addReviewText').value;
    const stars = parseInt(document.getElementById('addReviewStars').value) || 5;
    const website = document.getElementById('addReviewImage').value;
    
    if (!name || !text) {
        alert('Заполните все поля');
        return;
    }
    
    try {
        const res = await fetch('/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, text, stars, image: website })
        });
        
        if (res.ok) {
            closeAddReviewModal();
            document.getElementById('addReviewForm').reset();
            loadReviews();
            alert('Отзыв добавлен!');
        }
    } catch (err) {
        alert('Ошибка при добавлении отзыва: ' + err.message);
    }
}

async function deleteReview(id) {
    const password = prompt('Введите пароль админа:');
    if (!password) return;
    
    try {
        const res = await fetch('/api/reviews/' + id, {
            method: 'DELETE',
            headers: { 'x-admin-password': password }
        });
        
        if (res.ok) {
            loadReviews();
            alert('Отзыв удален!');
        } else {
            alert('Неверный пароль!');
        }
    } catch (err) {
        alert('Ошибка при удалении');
    }
}

async function editReview(id) {
    const password = prompt('Введите пароль админа:');
    if (!password) return;
    
    const reviewsGrid = document.getElementById('reviewsGrid');
    const card = reviewsGrid.querySelector('[data-id="' + id + '"]');
    const reviewText = card.querySelector('.review-text').textContent.replace(/"/g, '');
    const reviewAuthor = card.querySelector('.review-author').textContent.replace('- ', '');
    
    const newText = prompt('Новый текст отзыва:', reviewText);
    if (!newText) return;
    
    const newStars = prompt('Новая оценка (1-5):');
    
    try {
        const res = await fetch('/api/reviews/' + id, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'x-admin-password': password
            },
            body: JSON.stringify({ 
                text: newText, 
                stars: newStars ? Math.min(5, Math.max(1, parseInt(newStars))) : undefined
            })
        });
        
        if (res.ok) {
            loadReviews();
            alert('Отзыв обновлен!');
        } else {
            alert('Неверный пароль!');
        }
    } catch (err) {
        alert('Ошибка при редактировании');
    }
}

// Показать кнопки админа для владельца
function checkAdmin() {
    const password = prompt('Пароль админа (оставьте пустым для скрытия):');
    if (password === 'leadnova123') {
        document.querySelectorAll('.review-actions').forEach(el => {
            el.style.display = 'block';
        });
        document.querySelectorAll('.portfolio-actions').forEach(el => {
            el.style.display = 'block';
        });
        
        // Добавить кнопку добавления проэкта
        const portfolioSection = document.querySelector('#portfolio .container');
        if (portfolioSection && !document.getElementById('addPortfolioBtn')) {
            const btn = document.createElement('button');
            btn.id = 'addPortfolioBtn';
            btn.className = 'btn btn-primary';
            btn.textContent = 'Добавить проэкт';
            btn.style.marginTop = '20px';
            btn.onclick = addPortfolioItem;
            portfolioSection.appendChild(btn);
        }
        
        alert('Режим админа включен!');
    }
}

const addReviewBtn = document.getElementById('addReviewBtn');
if (addReviewBtn) {
    addReviewBtn.addEventListener('click', openAddReviewModal);
}

const addReviewForm = document.getElementById('addReviewForm');
if (addReviewForm) {
    addReviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addReview();
    });
}

// Загрузка отзывов при старте
loadReviews();

// ===== PORTFOLIO: ЗАГРУЗКА И АДМИН =====
async function loadPortfolio() {
    try {
        const res = await fetch('/api/portfolio');
        const items = await res.json();
        
        const grid = document.querySelector('.portfolio-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        items.forEach(item => {
            const link = document.createElement(item.link && item.link !== '#' ? 'a' : 'div');
            if (item.link && item.link !== '#') {
                link.href = item.link;
                link.className = 'portfolio-link';
            }
            
            const div = document.createElement('div');
            div.className = 'portfolio-item';
            div.dataset.id = item.id;
            div.innerHTML = `
                <div class="portfolio-image">
                    <img src="${item.image}" alt="${item.title}">
                </div>
                <div class="portfolio-info">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                </div>
                <div class="portfolio-actions" style="display:none; position:absolute; top:10px; right:10px; z-index:10;">
                    <button onclick="event.preventDefault(); editPortfolio(${item.id})" style="background:#6366f1; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-right:5px;">&#9998;</button>
                    <button onclick="event.preventDefault(); deletePortfolio(${item.id})" style="background:#ef4444; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">&#10005;</button>
                </div>
            `;
            
            if (link.tagName === 'A') {
                link.appendChild(div);
                grid.appendChild(link);
            } else {
                div.style.cursor = 'pointer';
                grid.appendChild(div);
            }
        });
    } catch (err) {
        console.error('Ошибка загрузки портфолио:', err);
    }
}

async function addPortfolioItem() {
    const password = prompt('Введите пароль админа:');
    if (!password || password !== 'leadnova123') {
        alert('Неверный пароль!');
        return;
    }
    
    const title = prompt('Название проекта:');
    if (!title) return;
    
    const description = prompt('Описание проекта:');
    if (!description) return;
    
    const image = prompt('Ссылка на изображение (оставьте пустым для загрузки):');
    const link = prompt('Ссылка на страницу проекта (например project1.html):');
    
    try {
        const res = await fetch('/api/portfolio', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'x-admin-password': password
            },
            body: JSON.stringify({ title, description, image, link })
        });
        
        if (res.ok) {
            loadPortfolio();
            alert('Проект добавлен!');
        } else {
            alert('Ошибка при добавлении');
        }
    } catch (err) {
        alert('Ошибка сети');
    }
}

async function deletePortfolio(id) {
    const password = prompt('Введите пароль админа:');
    if (!password) return;
    
    try {
        const res = await fetch('/api/portfolio/' + id, {
            method: 'DELETE',
            headers: { 'x-admin-password': password }
        });
        
        if (res.ok) {
            loadPortfolio();
            alert('Проект удален!');
        } else {
            alert('Неверный пароль!');
        }
    } catch (err) {
        alert('Ошибка при удалении');
    }
}

async function editPortfolio(id) {
    const password = prompt('Введите пароль админа:');
    if (!password) return;
    
    const grid = document.querySelector('.portfolio-grid');
    const item = grid.querySelector('[data-id="' + id + '"]');
    const title = item.querySelector('h3').textContent;
    const description = item.querySelector('p').textContent;
    
    const newTitle = prompt('Новое название:', title);
    if (!newTitle) return;
    
    const newDescription = prompt('Новое описание:', description);
    if (!newDescription) return;
    
    const newImage = prompt('Новая ссылка на изображение:');
    const newLink = prompt('Новая ссылка на проект:');
    
    try {
        const res = await fetch('/api/portfolio/' + id, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'x-admin-password': password
            },
            body: JSON.stringify({ 
                title: newTitle, 
                description: newDescription,
                image: newImage || undefined,
                link: newLink || undefined
            })
        });
        
        if (res.ok) {
            loadPortfolio();
            alert('Проект обновлен!');
        } else {
            alert('Неверный пароль!');
        }
    } catch (err) {
        alert('Ошибка при редактировании');
    }
}

// Загрузка портфолио при старте
loadPortfolio();

// ===== ADMIN PANEL =====
const ADMIN_PASSWORD = '25617189lets';

function checkAdmin() {
    const password = prompt('Пароль:');
    if (password === ADMIN_PASSWORD) {
        document.getElementById('adminPanel').style.display = 'block';
        loadAdminReviews();
        loadAdminPortfolio();
        document.body.style.overflow = 'hidden';
    } else if (password) {
        alert('Неверный пароль!');
    }
}

function closeAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function showAdminTab(tab) {
    const reviewsSection = document.getElementById('adminReviewsSection');
    const portfolioSection = document.getElementById('adminPortfolioSection');
    const tabReviews = document.getElementById('tabReviews');
    const tabPortfolio = document.getElementById('tabPortfolio');
    
    if (tab === 'reviews') {
        reviewsSection.style.display = 'block';
        portfolioSection.style.display = 'none';
        tabReviews.style.background = '#6366f1';
        tabPortfolio.style.background = '#374151';
    } else {
        reviewsSection.style.display = 'none';
        portfolioSection.style.display = 'block';
        tabReviews.style.background = '#374151';
        tabPortfolio.style.background = '#6366f1';
    }
}

async function loadAdminReviews() {
    try {
        const res = await fetch('/api/reviews');
        const items = await res.json();
        const list = document.getElementById('adminReviewsList');
        list.innerHTML = '';
        
        items.forEach(item => {
            const stars = '\u2605'.repeat(item.stars) + '\u2606'.repeat(5 - item.stars);
            const div = document.createElement('div');
            div.style.cssText = 'background:#1f2937; padding:15px; border-radius:8px; margin-bottom:15px;';
            div.innerHTML = `
                <div style="color:#fbbf24; margin-bottom:5px;">${stars}</div>
                <h4 style="color:white; margin:0 0 5px 0;">${item.name}</h4>
                <p style="color:#9ca3af; margin:0 0 15px 0;">${item.text}</p>
                <div style="display:flex; gap:10px;">
                    <button onclick="editReview(${item.id})" style="background:#6366f1; color:white; border:none; padding:8px 16px; border-radius:6px; cursor:pointer;">Редактировать</button>
                    <button onclick="deleteReview(${item.id})" style="background:#ef4444; color:white; border:none; padding:8px 16px; border-radius:6px; cursor:pointer;">Удалить</button>
                </div>
            `;
            list.appendChild(div);
        });
    } catch (err) {
        console.error(err);
    }
}

async function loadAdminPortfolio() {
    try {
        const res = await fetch('/api/portfolio');
        const items = await res.json();
        const list = document.getElementById('adminPortfolioList');
        list.innerHTML = '';
        
        items.forEach(item => {
            const div = document.createElement('div');
            div.style.cssText = 'background:#1f2937; padding:15px; border-radius:8px; margin-bottom:15px; display:flex; align-items:center; gap:15px;';
            div.innerHTML = `
                <img src="${item.image}" style="width:80px; height:60px; object-fit:cover; border-radius:4px;">
                <div style="flex:1;">
                    <h4 style="color:white; margin:0 0 5px 0;">${item.title}</h4>
                    <p style="color:#9ca3af; margin:0; font-size:14px;">${item.description.substring(0, 50)}...</p>
                </div>
                <div style="display:flex; gap:10px;">
                    <button onclick="editPortfolio(${item.id})" style="background:#6366f1; color:white; border:none; padding:8px 16px; border-radius:6px; cursor:pointer;">Редактировать</button>
                    <button onclick="deletePortfolio(${item.id})" style="background:#ef4444; color:white; border:none; padding:8px 16px; border-radius:6px; cursor:pointer;">Удалить</button>
                </div>
            `;
            list.appendChild(div);
        });
    } catch (err) {
        console.error(err);
    }
}

function showAddPortfolioModal() {
    document.getElementById('portfolioModalTitle').textContent = 'Dobavit proekt';
    document.getElementById('portfolioId').value = '';
    document.getElementById('portfolioForm').reset();
    document.getElementById('portfolioModal').style.display = 'flex';
}

function closePortfolioModal() {
    document.getElementById('portfolioModal').style.display = 'none';
}

async function editPortfolio(id) {
    try {
        const res = await fetch('/api/portfolio');
        const items = await res.json();
        const item = items.find(i => i.id === id);
        
        if (item) {
            document.getElementById('portfolioId').value = id;
            document.getElementById('portfolioTitle').value = item.title;
            document.getElementById('portfolioDescription').value = item.description;
            document.getElementById('portfolioImage').value = item.image;
            document.getElementById('portfolioLink').value = item.link || '';
            document.getElementById('portfolioModalTitle').textContent = 'Редактировать проект';
            document.getElementById('portfolioModal').style.display = 'flex';
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
}

function closeReviewModal() {
    document.getElementById('reviewModal').style.display = 'none';
}

async function editReview(id) {
    try {
        const res = await fetch('/api/reviews');
        const items = await res.json();
        const item = items.find(i => i.id === id);
        
        if (item) {
            document.getElementById('reviewId').value = id;
            document.getElementById('reviewName').value = item.name;
            document.getElementById('reviewText').value = item.text;
            document.getElementById('reviewStars').value = item.stars;
            document.getElementById('reviewModal').style.display = 'flex';
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
}

async function deleteReview(id) {
    if (!confirm('Удалить отзыв?')) return;
    
    try {
        const res = await fetch('/api/reviews/' + id, {
            method: 'DELETE',
            headers: { 'x-admin-password': ADMIN_PASSWORD }
        });
        
        if (res.ok) {
            loadAdminReviews();
            loadReviews();
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
}

async function deletePortfolio(id) {
    if (!confirm('Удалить проект?')) return;
    
    try {
        const res = await fetch('/api/portfolio/' + id, {
            method: 'DELETE',
            headers: { 'x-admin-password': ADMIN_PASSWORD }
        });
        
        if (res.ok) {
            loadAdminPortfolio();
            loadPortfolio();
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
}

// Portfolio form submit
document.getElementById('portfolioForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('portfolioId').value;
    const title = document.getElementById('portfolioTitle').value;
    const description = document.getElementById('portfolioDescription').value;
    const image = document.getElementById('portfolioImage').value || 'https://placehold.co/400x300/6366f1/white?text=Project';
    const link = document.getElementById('portfolioLink').value;
    
    const data = { title, description, image, link };
    
    try {
        let res;
        if (id) {
            res = await fetch('/api/portfolio/' + id, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-admin-password': ADMIN_PASSWORD
                },
                body: JSON.stringify(data)
            });
        } else {
            res = await fetch('/api/portfolio', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-admin-password': ADMIN_PASSWORD
                },
                body: JSON.stringify(data)
            });
        }
        
        if (res.ok) {
            closePortfolioModal();
            loadAdminPortfolio();
            loadPortfolio();
            alert(id ? 'Проект обновлен!' : 'Проект добавлен!');
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
});

// Review form submit
document.getElementById('reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('reviewId').value;
    const name = document.getElementById('reviewName').value;
    const text = document.getElementById('reviewText').value;
    const stars = parseInt(document.getElementById('reviewStars').value);
    
    try {
        const res = await fetch('/api/reviews/' + id, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'x-admin-password': ADMIN_PASSWORD
            },
            body: JSON.stringify({ name, text, stars })
        });
        
        if (res.ok) {
            closeReviewModal();
            loadAdminReviews();
            loadReviews();
            alert('Отзыв обновлен!');
        }
    } catch (err) {
        alert('Ошибка: ' + err.message);
    }
});

// ===== INITIALIZATION =====
console.log('Leadnova - Скрипты загружены успешно!');

// Скрытый вход в админ панель (Ctrl+Shift+A)
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        checkAdmin();
    }
});
