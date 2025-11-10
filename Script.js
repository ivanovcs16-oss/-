
        // База данных пользователей и отзывов (в реальном приложении это было бы на сервере)
        let users = JSON.parse(localStorage.getItem('users')) || [];
        let reviews = JSON.parse(localStorage.getItem('reviews')) || [];
        let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

        // Пример данных для демонстрации
        const sampleReviews = [
            {
                id: 1,
                siteName: "Яндекс",
                siteUrl: "https://yandex.ru",
                category: "search",
                rating: 4,
                review: "Отличный поисковик с множеством полезных функций. Особенно нравится умная лента новостей и карты.",
                tags: ["поиск", "новости", "карты"],
                date: "2023-10-15",
                authorId: 1,
                authorName: "Аноним"
            },
            {
                id: 2,
                siteName: "Wildberries",
                siteUrl: "https://wildberries.ru",
                category: "ecommerce",
                rating: 3,
                review: "Хороший выбор товаров, но доставка иногда задерживается. Цены конкурентоспособные.",
                tags: ["шопинг", "одежда", "доставка"],
                date: "2023-10-10",
                authorId: 2,
                authorName: "Аноним"
            },
            {
                id: 3,
                siteName: "Habr",
                siteUrl: "https://habr.com",
                category: "education",
                rating: 5,
                review: "Лучший ресурс для IT-специалистов. Много полезных статей и активное сообщество.",
                tags: ["IT", "программирование", "статьи"],
                date: "2023-10-05",
                authorId: 3,
                authorName: "Аноним"
            }
        ];

        // Если нет отзывов в localStorage, добавляем примеры
        if (reviews.length === 0) {
            reviews = sampleReviews;
            localStorage.setItem('reviews', JSON.stringify(reviews));
        }

        // Функция для генерации ID
        function generateId() {
            return Date.now();
        }

        // Функция для сохранения пользователей в localStorage
        function saveUsers() {
            localStorage.setItem('users', JSON.stringify(users));
        }

        // Функция для сохранения отзывов в localStorage
        function saveReviews() {
            localStorage.setItem('reviews', JSON.stringify(reviews));
        }

        // Функция для сохранения текущего пользователя
        function saveCurrentUser(user) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
        }

        // Функция для выхода пользователя
        function logout() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateUI();
        }

        // Функция для отображения отзывов
        function displayReviews(reviewsToDisplay, containerId) {
            const container = document.getElementById(containerId);
            container.innerHTML = '';

            if (reviewsToDisplay.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>Отзывы не найдены. Попробуйте изменить параметры фильтрации.</p></div>';
                return;
            }

            reviewsToDisplay.forEach(review => {
                const reviewElement = document.createElement('div');
                reviewElement.className = 'review-card';
                
                // Создаем звезды рейтинга
                let starsHtml = '';
                for (let i = 1; i <= 5; i++) {
                    starsHtml += i <= review.rating ? '★' : '☆';
                }
                
                // Создаем теги
                let tagsHtml = '';
                if (review.tags && review.tags.length > 0) {
                    tagsHtml = '<div class="review-tags">';
                    review.tags.forEach(tag => {
                        tagsHtml += `<span class="tag">${tag}</span>`;
                    });
                    tagsHtml += '</div>';
                }

                // Создаем кнопки действий для собственных отзывов
                let actionsHtml = '';
                if (currentUser && review.authorId === currentUser.id) {
                    actionsHtml = `
                        <div class="review-actions">
                            <button class="btn btn-small btn-danger" onclick="deleteReview(${review.id})">Удалить</button>
                        </div>
                    `;
                }
                
                reviewElement.innerHTML = `
                    <div class="review-header">
                        <div class="review-site">
                            <a href="${review.siteUrl}" target="_blank">${review.siteName}</a>
                        </div>
                        <div class="review-rating">
                            <span class="rating-stars">${starsHtml}</span>
                            <span>${review.rating}/5</span>
                        </div>
                    </div>
                    <div class="review-content">
                        <p>${review.review}</p>
                    </div>
                    <div class="review-footer">
                        <span>${review.authorName} • ${formatDate(review.date)}</span>
                        <span>${getCategoryName(review.category)}</span>
                    </div>
                    ${tagsHtml}
                    ${actionsHtml}
                `;
                
                container.appendChild(reviewElement);
            });
        }

        // Функция для удаления отзыва
        function deleteReview(reviewId) {
            if (confirm('Вы уверены, что хотите удалить этот отзыв?')) {
                reviews = reviews.filter(review => review.id !== reviewId);
                saveReviews();
                updateReviewsDisplay();
                updateProfileStats();
            }
        }

        // Функция для форматирования даты
        function formatDate(dateString) {
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateString).toLocaleDateString('ru-RU', options);
        }

        // Функция для получения названия категории
        function getCategoryName(category) {
            const categories = {
                'ecommerce': 'Электронная коммерция',
                'social': 'Социальные сети',
                'news': 'Новостные порталы',
                'education': 'Образовательные',
                'entertainment': 'Развлекательные',
                'search': 'Поисковые системы',
                'other': 'Другое'
            };
            
            return categories[category] || category;
        }

        // Функция для фильтрации отзывов
        function filterReviews() {
            const categoryFilter = document.getElementById('category').value;
            const ratingFilter = parseInt(document.getElementById('rating').value) || 0;
            const searchFilter = document.getElementById('search').value.toLowerCase();
            
            let filteredReviews = [...reviews];
            
            // Применяем фильтры
            if (categoryFilter) {
                filteredReviews = filteredReviews.filter(review => review.category === categoryFilter);
            }
            
            if (ratingFilter > 0) {
                filteredReviews = filteredReviews.filter(review => review.rating >= ratingFilter);
            }
            
            if (searchFilter) {
                filteredReviews = filteredReviews.filter(review => 
                    review.siteName.toLowerCase().includes(searchFilter)
                );
            }
            
            displayReviews(filteredReviews, 'reviews-container');
        }

        // Функция для отображения моих отзывов
        function displayMyReviews() {
            if (!currentUser) {
                document.getElementById('my-reviews-container').innerHTML = '<div class="empty-state"><p>Войдите, чтобы просмотреть свои отзывы.</p></div>';
                return;
            }
            
            const myReviews = reviews.filter(review => review.authorId === currentUser.id);
            displayReviews(myReviews, 'my-reviews-container');
        }

        // Функция для обновления статистики в личном кабинете
        function updateProfileStats() {
            if (!currentUser) return;
            
            const userReviews = reviews.filter(review => review.authorId === currentUser.id);
            const reviewsCount = userReviews.length;
            
            // Вычисляем средний рейтинг
            let avgRating = 0;
            if (reviewsCount > 0) {
                const totalRating = userReviews.reduce((sum, review) => sum + review.rating, 0);
                avgRating = (totalRating / reviewsCount).toFixed(1);
            }
            
            // Находим самый популярный тег
            let popularTag = '-';
            if (reviewsCount > 0) {
                const tagCounts = {};
                userReviews.forEach(review => {
                    if (review.tags) {
                        review.tags.forEach(tag => {
                            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                        });
                    }
                });
                
                const maxCount = Math.max(...Object.values(tagCounts));
                popularTag = Object.keys(tagCounts).find(tag => tagCounts[tag] === maxCount) || '-';
            }
            
            // Обновляем DOM
            document.getElementById('stat-reviews').textContent = reviewsCount;
            document.getElementById('stat-avg-rating').textContent = avgRating;
            document.getElementById('stat-popular-tag').textContent = popularTag;
            
            // Обновляем информацию о пользователе
            document.getElementById('profile-username').textContent = currentUser.username;
            document.getElementById('profile-email').textContent = currentUser.email;
            document.getElementById('profile-reg-date').textContent = formatDate(currentUser.registrationDate);
            document.getElementById('profile-avatar').textContent = currentUser.username.charAt(0).toUpperCase();
            
            // Отображаем отзывы в личном кабинете
            displayReviews(userReviews, 'profile-reviews-container');
        }

        // Функция для добавления нового отзыва
        function addReview(event) {
            event.preventDefault();
            
            if (!currentUser) {
                alert('Для добавления отзыва необходимо войти в систему.');
                return;
            }
            
            const siteName = document.getElementById('site-name').value;
            const siteUrl = document.getElementById('site-url').value;
            const category = document.getElementById('site-category').value;
            const rating = parseInt(document.getElementById('rating-value').value);
            const reviewText = document.getElementById('review-text').value;
            const tagsInput = document.getElementById('review-tags').value;
            
            // Проверяем, что все обязательные поля заполнены
            if (!siteName || !siteUrl || !category || !rating || !reviewText) {
                document.getElementById('error-alert').style.display = 'block';
                return;
            }
            
            // Обрабатываем теги
            const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()) : [];
            
            // Создаем новый отзыв
            const newReview = {
                id: generateId(),
                siteName,
                siteUrl,
                category,
                rating,
                review: reviewText,
                tags,
                date: new Date().toISOString().split('T')[0],
                authorId: currentUser.id,
                authorName: currentUser.username
            };
            
            // Добавляем отзыв в список
            reviews.unshift(newReview);
            saveReviews();
            
            // Показываем сообщение об успехе
            document.getElementById('success-alert').style.display = 'block';
            document.getElementById('error-alert').style.display = 'none';
            
            // Очищаем форму
            document.getElementById('review-form').reset();
            resetRatingStars();
            
            // Закрываем модальное окно через 2 секунды
            setTimeout(() => {
                document.getElementById('review-modal').style.display = 'none';
                document.getElementById('success-alert').style.display = 'none';
                
                // Обновляем список отзывов
                updateReviewsDisplay();
                updateProfileStats();
            }, 2000);
        }

        // Функция для регистрации пользователя
        function registerUser(event) {
            event.preventDefault();
            
            const username = document.getElementById('reg-username').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            // Проверяем, что все поля заполнены
            if (!username || !email || !password || !confirmPassword) {
                document.getElementById('register-error-alert').textContent = 'Пожалуйста, заполните все поля.';
                document.getElementById('register-error-alert').style.display = 'block';
                return;
            }
            
            // Проверяем совпадение паролей
            if (password !== confirmPassword) {
                document.getElementById('register-error-alert').textContent = 'Пароли не совпадают.';
                document.getElementById('register-error-alert').style.display = 'block';
                return;
            }
            
            // Проверяем, что пользователь с таким email не существует
            const existingUser = users.find(user => user.email === email);
            if (existingUser) {
                document.getElementById('register-error-alert').textContent = 'Пользователь с таким email уже существует.';
                document.getElementById('register-error-alert').style.display = 'block';
                return;
            }
            
            // Создаем нового пользователя
            const newUser = {
                id: generateId(),
                username,
                email,
                password, // В реальном приложении пароль должен быть хеширован
                registrationDate: new Date().toISOString().split('T')[0]
            };
            
            // Добавляем пользователя в базу
            users.push(newUser);
            saveUsers();
            
            // Показываем сообщение об успехе
            document.getElementById('register-success-alert').style.display = 'block';
            document.getElementById('register-error-alert').style.display = 'none';
            
            // Очищаем форму
            document.getElementById('register-form').reset();
            
            // Закрываем модальное окно через 2 секунды
            setTimeout(() => {
                document.getElementById('register-modal').style.display = 'none';
                document.getElementById('register-success-alert').style.display = 'none';
                
                // Показываем окно входа
                document.getElementById('login-modal').style.display = 'flex';
            }, 2000);
        }

        // Функция для входа пользователя
        function loginUser(event) {
            event.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            // Проверяем, что все поля заполнены
            if (!email || !password) {
                document.getElementById('login-error-alert').textContent = 'Пожалуйста, заполните все поля.';
                document.getElementById('login-error-alert').style.display = 'block';
                return;
            }
            
            // Ищем пользователя
            const user = users.find(u => u.email === email && u.password === password);
            
            if (!user) {
                document.getElementById('login-error-alert').textContent = 'Неверный email или пароль.';
                document.getElementById('login-error-alert').style.display = 'block';
                return;
            }
            
            // Сохраняем текущего пользователя
            saveCurrentUser(user);
            
            // Закрываем модальное окно
            document.getElementById('login-modal').style.display = 'none';
            document.getElementById('login-error-alert').style.display = 'none';
            
            // Очищаем форму
            document.getElementById('login-form').reset();
            
            // Обновляем интерфейс
            updateUI();
        }

        // Функция для работы с рейтингом
        function setupRatingStars() {
            const stars = document.querySelectorAll('.rating-star');
            const ratingValue = document.getElementById('rating-value');
            
            stars.forEach(star => {
                star.addEventListener('click', () => {
                    const value = parseInt(star.getAttribute('data-value'));
                    ratingValue.value = value;
                    
                    // Обновляем отображение звезд
                    stars.forEach(s => {
                        if (parseInt(s.getAttribute('data-value')) <= value) {
                            s.classList.add('selected');
                        } else {
                            s.classList.remove('selected');
                        }
                    });
                });
            });
        }

        // Функция для сброса звезд рейтинга
        function resetRatingStars() {
            const stars = document.querySelectorAll('.rating-star');
            const ratingValue = document.getElementById('rating-value');
            
            ratingValue.value = '';
            stars.forEach(star => {
                star.classList.remove('selected');
            });
        }

        // Функция для обновления отображения отзывов
        function updateReviewsDisplay() {
            filterReviews();
            displayMyReviews();
        }

        // Функция для обновления интерфейса в зависимости от состояния пользователя
        function updateUI() {
            const authButtons = document.getElementById('auth-buttons');
            const userInfo = document.getElementById('user-info');
            const username = document.getElementById('username');
            const userAvatar = document.getElementById('user-avatar');
            const addReviewBtn = document.getElementById('add-review-btn');
            const profileTab = document.getElementById('profile-tab');
            
            if (currentUser) {
                authButtons.style.display = 'none';
                userInfo.style.display = 'flex';
                username.textContent = currentUser.username;
                userAvatar.textContent = currentUser.username.charAt(0).toUpperCase();
                addReviewBtn.style.display = 'flex';
                profileTab.style.display = 'flex';
                
                // Обновляем статистику в личном кабинете
                updateProfileStats();
            } else {
                authButtons.style.display = 'flex';
                userInfo.style.display = 'none';
                addReviewBtn.style.display = 'none';
                profileTab.style.display = 'none';
                
                // Если открыта вкладка личного кабинета, переключаем на отзывы
                if (document.getElementById('profile-tab').classList.contains('active')) {
                    document.querySelector('.tab[data-tab="reviews"]').click();
                }
            }
            
            updateReviewsDisplay();
        }

        // Инициализация при загрузке страницы
        document.addEventListener('DOMContentLoaded', () => {
            // Обновляем интерфейс
            updateUI();
            
            // Настраиваем обработчики событий
            document.getElementById('apply-filters').addEventListener('click', filterReviews);
            document.getElementById('reset-filters').addEventListener('click', () => {
                document.getElementById('category').value = '';
                document.getElementById('rating').value = '0';
                document.getElementById('search').value = '';
                filterReviews();
            });
            
            // Модальное окно для добавления отзыва
            document.getElementById('add-review-btn').addEventListener('click', () => {
                if (!currentUser) {
                    document.getElementById('login-modal').style.display = 'flex';
                    return;
                }
                document.getElementById('review-modal').style.display = 'flex';
                resetRatingStars();
            });
            
            // Закрытие модальных окон
            document.querySelectorAll('.close-modal').forEach(button => {
                button.addEventListener('click', function() {
                    this.closest('.modal').style.display = 'none';
                    document.querySelectorAll('.alert').forEach(alert => {
                        alert.style.display = 'none';
                    });
                });
            });
            
            // Обработчик отправки формы отзыва
            document.getElementById('review-form').addEventListener('submit', addReview);
            
            // Обработчик отправки формы регистрации
            document.getElementById('register-form').addEventListener('submit', registerUser);
            
            // Обработчик отправки формы входа
            document.getElementById('login-form').addEventListener('submit', loginUser);
            
            // Переключение между регистрацией и входом
            document.getElementById('switch-to-login').addEventListener('click', () => {
                document.getElementById('register-modal').style.display = 'none';
                document.getElementById('login-modal').style.display = 'flex';
            });
            
            document.getElementById('switch-to-register').addEventListener('click', () => {
                document.getElementById('login-modal').style.display = 'none';
                document.getElementById('register-modal').style.display = 'flex';
            });
            
            // Кнопки авторизации в шапке
            document.getElementById('login-btn').addEventListener('click', () => {
                document.getElementById('login-modal').style.display = 'flex';
            });
            
            document.getElementById('register-btn').addEventListener('click', () => {
                document.getElementById('register-modal').style.display = 'flex';
            });
            
            // Кнопка личного кабинета
            document.getElementById('profile-btn').addEventListener('click', () => {
                document.querySelector('.tab[data-tab="profile"]').click();
            });
            
            // Кнопка выхода
            document.getElementById('logout-btn').addEventListener('click', logout);
            
            // Настраиваем звезды рейтинга
            setupRatingStars();
            
            // Закрытие модального окна при клике вне его
            window.addEventListener('click', (event) => {
                if (event.target.classList.contains('modal')) {
                    event.target.style.display = 'none';
                    document.querySelectorAll('.alert').forEach(alert => {
                        alert.style.display = 'none';
                    });
                }
            });
            
            // Переключение между вкладками
            document.querySelectorAll('.tab').forEach(tab => {
                tab.addEventListener('click', function() {
                    // Убираем активный класс у всех вкладок
                    document.querySelectorAll('.tab').forEach(t => {
                        t.classList.remove('active');
                    });
                    
                    // Добавляем активный класс текущей вкладке
                    this.classList.add('active');
                    
                    // Скрываем все содержимое вкладок
                    document.querySelectorAll('.tab-content').forEach(content => {
                        content.classList.remove('active');
                    });
                    
                    // Показываем содержимое текущей вкладки
                    const tabId = this.getAttribute('data-tab');
                    document.getElementById(`${tabId}-tab`).classList.add('active');
                });
            });
        });

        // Дополнительные функции для личного кабинета
function updateProfileStats() {
    if (!currentUser) return;
    
    const userReviews = reviews.filter(review => review.authorId === currentUser.id);
    const reviewsCount = userReviews.length;
    
    // Вычисляем средний рейтинг
    let avgRating = 0;
    if (reviewsCount > 0) {
        const totalRating = userReviews.reduce((sum, review) => sum + review.rating, 0);
        avgRating = (totalRating / reviewsCount).toFixed(1);
    }
    
    // Находим самую популярную категорию
    let popularCategory = '-';
    if (reviewsCount > 0) {
        const categoryCounts = {};
        userReviews.forEach(review => {
            categoryCounts[review.category] = (categoryCounts[review.category] || 0) + 1;
        });
        
        const maxCount = Math.max(...Object.values(categoryCounts));
        popularCategory = getCategoryName(Object.keys(categoryCounts).find(cat => categoryCounts[cat] === maxCount)) || '-';
    }
    
    // Вычисляем влияние (условный показатель)
    const impactScore = reviewsCount * 2 + (avgRating * 10);
    
    // Определяем уровень активности
    let activityLevel = 'Новичок';
    if (reviewsCount >= 10) activityLevel = 'Эксперт';
    else if (reviewsCount >= 5) activityLevel = 'Активный';
    else if (reviewsCount >= 2) activityLevel = 'Начинающий';
    
    // Обновляем DOM
    document.getElementById('stat-reviews').textContent = reviewsCount;
    document.getElementById('stat-avg-rating').textContent = avgRating;
    document.getElementById('stat-popular-tag').textContent = popularCategory;
    document.getElementById('stat-impact').textContent = Math.round(impactScore);
    document.getElementById('profile-activity').textContent = activityLevel;
    
    // Обновляем основную информацию о пользователе
    document.getElementById('profile-username-large').textContent = currentUser.username;
    document.getElementById('profile-email-large').textContent = currentUser.email;
    document.getElementById('profile-reg-date-large').textContent = formatDate(currentUser.registrationDate);
    document.getElementById('avatar-initials').textContent = currentUser.username.charAt(0).toUpperCase();
    document.getElementById('profile-avatar-large').textContent = currentUser.username.charAt(0).toUpperCase();
    
    // Отображаем отзывы в личном кабинете
    displayProfileReviews(userReviews);
}

function displayProfileReviews(userReviews) {
    const container = document.getElementById('profile-reviews-container');
    container.innerHTML = '';

    if (userReviews.length === 0) {
        container.innerHTML = `
            <div class="empty-state-profile">
                <div class="empty-icon">📝</div>
                <h3>У вас пока нет отзывов</h3>
                <p>Поделитесь своим мнением о посещенных сайтах</p>
                <button class="btn btn-primary" onclick="document.getElementById('review-modal').style.display='flex'">
                    Написать первый отзыв
                </button>
            </div>
        `;
        return;
    }

    userReviews.forEach(review => {
        const reviewElement = document.createElement('div');
        reviewElement.className = 'review-card-profile';
        
        // Создаем звезды рейтинга
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += i <= review.rating ? '★' : '☆';
        }
        
        // Создаем теги
        let tagsHtml = '';
        if (review.tags && review.tags.length > 0) {
            tagsHtml = '<div class="review-tags-profile">';
            review.tags.forEach(tag => {
                tagsHtml += `<span class="tag-profile">${tag}</span>`;
            });
            tagsHtml += '</div>';
        }
        
        reviewElement.innerHTML = `
            <div class="review-header-profile">
                <div class="review-site-profile">
                    <a href="${review.siteUrl}" target="_blank">${review.siteName}</a>
                    <span class="review-category">${getCategoryName(review.category)}</span>
                </div>
                <div class="review-rating-profile">
                    <span class="rating-stars-profile">${starsHtml}</span>
                    <span class="rating-value">${review.rating}/5</span>
                </div>
            </div>
            <div class="review-content-profile">
                <p>${review.review}</p>
            </div>
            ${tagsHtml}
            <div class="review-footer-profile">
                <span class="review-date">${formatDate(review.date)}</span>
                <div class="review-actions-profile">
                    <button class="btn btn-small btn-danger" onclick="deleteReview(${review.id})">
                        🗑️ Удалить
                    </button>
                </div>
            </div>
        `;
        
        container.appendChild(reviewElement);
    });
}

// Стили для отзывов в личном кабинете
const profileStyles = `
<style>
.review-card-profile {
    background: var(--card-color);
    padding: 1.5rem;
    border-radius: 12px;
    border: 1px solid var(--border-color);
    transition: all 0.3s ease;
}

.review-card-profile:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0,0,0,0.1);
}

.review-header-profile {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
}

.review-site-profile a {
    font-weight: 600;
    font-size: 1.2rem;
    color: var(--primary-color);
    text-decoration: none;
}

.review-site-profile a:hover {
    color: var(--accent-color);
}

.review-category {
    display: block;
    font-size: 0.8rem;
    color: var(--light-text);
    margin-top: 0.25rem;
}

.review-rating-profile {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
}

.rating-stars-profile {
    color: #f1c40f;
    font-size: 1.2rem;
}

.rating-value {
    font-size: 0.9rem;
    color: var(--light-text);
}

.review-content-profile {
    margin-bottom: 1rem;
    line-height: 1.6;
}

.review-tags-profile {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.tag-profile {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    padding: 0.3rem 0.8rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 500;
}

.review-footer-profile {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.9rem;
    color: var(--light-text);
}

.review-date {
    font-style: italic;
}

.review-actions-profile {
    display: flex;
    gap: 0.5rem;
}

.empty-state-profile {
    text-align: center;
    padding: 3rem 2rem;
    color: var(--light-text);
}

.empty-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
}

.empty-state-profile h3 {
    margin-bottom: 0.5rem;
    color: var(--text-color);
}

.empty-state-profile p {
    margin-bottom: 1.5rem;
}
</style>
`;

// Добавляем стили в документ
document.head.insertAdjacentHTML('beforeend', profileStyles);