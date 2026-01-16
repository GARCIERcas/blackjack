// Состояние приложения
const state = {
    runningCount: 0,
    decks: 6,
    cards: {
        player: [],
        dealer: [],
        others: []
    },
    history: [],
    currentPlayerType: 'player'
};

// Значения карт для Hi-Lo системы
const cardValues = {
    '2': 1, '3': 1, '4': 1, '5': 1, '6': 1,
    '7': 0, '8': 0, '9': 0,
    '10': -1, 'J': -1, 'Q': -1, 'K': -1, 'A': -1
};

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    updateDisplay();
});

// Инициализация обработчиков событий
function initializeEventListeners() {
    // Кнопки выбора типа игрока в панели
    document.querySelectorAll('.player-type-btn-compact').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.player-type-btn-compact').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            state.currentPlayerType = e.target.dataset.type;
        });
    });

    // Кнопки карт в панели
    document.querySelectorAll('.card-btn-compact').forEach(btn => {
        btn.addEventListener('click', () => {
            addCard(btn.dataset.card);
        });
    });

    // Клавиатурный ввод
    document.addEventListener('keydown', handleKeyboardInput);

    // Кнопка отмены
    document.getElementById('undoBtn').addEventListener('click', undoLastCard);

    // Кнопка нового раунда
    document.getElementById('newRoundBtn').addEventListener('click', newRound);

    // Кнопка новой колоды
    document.getElementById('newDeckBtn').addEventListener('click', newDeck);

    // Изменение количества колод
    document.getElementById('decksInput').addEventListener('change', (e) => {
        state.decks = parseInt(e.target.value) || 6;
        updateDisplay();
    });

    // Плавающая кнопка ввода
    document.getElementById('floatingInputBtn').addEventListener('click', toggleInputPanel);

    // Кнопка закрытия панели
    document.getElementById('closePanelBtn').addEventListener('click', closeInputPanel);

    // Overlay для закрытия панели
    document.getElementById('panelOverlay').addEventListener('click', closeInputPanel);

    // Закрытие панели по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeInputPanel();
        }
    });

    // Кнопка переключения темы
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    // Загрузка сохраненной темы
    loadTheme();
}

// Переключение темы
function toggleTheme() {
    const body = document.body;
    const isDark = body.classList.toggle('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon(isDark);
}

// Загрузка сохраненной темы
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    if (shouldUseDark) {
        document.body.classList.add('dark-theme');
    }
    updateThemeIcon(shouldUseDark);
}

// Обновление иконки темы
function updateThemeIcon(isDark) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = isDark ? '☀️' : '🌙';
    }
}

// Открытие/закрытие панели ввода
function toggleInputPanel() {
    const panel = document.getElementById('inputPanel');
    const overlay = document.getElementById('panelOverlay');
    const floatingBtn = document.getElementById('floatingInputBtn');
    
    if (panel.classList.contains('active')) {
        closeInputPanel();
    } else {
        panel.classList.add('active');
        overlay.classList.add('active');
        floatingBtn.classList.add('hidden');
        document.body.style.overflow = 'hidden';
    }
}

// Закрытие панели ввода
function closeInputPanel() {
    const panel = document.getElementById('inputPanel');
    const overlay = document.getElementById('panelOverlay');
    const floatingBtn = document.getElementById('floatingInputBtn');
    
    panel.classList.remove('active');
    overlay.classList.remove('active');
    floatingBtn.classList.remove('hidden');
    document.body.style.overflow = '';
}

// Обработка клавиатурного ввода
function handleKeyboardInput(e) {
    const keyMap = {
        '2': '2', '3': '3', '4': '4', '5': '5', '6': '6',
        '7': '7', '8': '8', '9': '9', '0': '10',
        'j': 'J', 'q': 'Q', 'k': 'K', 'a': 'A',
        'Backspace': 'undo',
        'p': 'player', 'd': 'dealer', 'o': 'others'
    };

    const key = e.key.toLowerCase();
    const action = keyMap[key];

    if (action === 'undo') {
        undoLastCard();
    } else if (action === 'player' || action === 'dealer' || action === 'others') {
        document.querySelectorAll('.player-type-btn-compact').forEach(b => b.classList.remove('active'));
        const btn = document.querySelector(`.player-type-btn-compact[data-type="${action}"]`);
        if (btn) {
            btn.classList.add('active');
            state.currentPlayerType = action;
        }
    } else if (action && action !== 'player' && action !== 'dealer' && action !== 'others') {
        addCard(action);
    }
}

// Добавление карты
function addCard(card) {
    const playerType = state.currentPlayerType;
    state.cards[playerType].push(card);
    
    // Обновление счёта
    const countValue = cardValues[card];
    state.runningCount += countValue;
    
    // Добавление в историю
    state.history.push({
        card: card,
        playerType: playerType,
        countValue: countValue
    });
    
    updateDisplay();
}

// Отмена последней карты
function undoLastCard() {
    if (state.history.length === 0) return;
    
    const lastEntry = state.history.pop();
    const playerType = lastEntry.playerType;
    
    // Удаление карты из массива
    state.cards[playerType].pop();
    
    // Откат счёта
    state.runningCount -= lastEntry.countValue;
    
    updateDisplay();
}

// Новый раунд (очистка всех рук)
function newRound() {
    state.cards.player = [];
    state.cards.dealer = [];
    state.cards.others = [];
    updateDisplay();
}

// Новая колода (сброс всего)
function newDeck() {
    state.runningCount = 0;
    state.cards.player = [];
    state.cards.dealer = [];
    state.cards.others = [];
    state.history = [];
    updateDisplay();
}

// Вычисление True Count с учётом penetration
function calculateTrueCount() {
    const cardsUsed = state.history.length;
    const totalCards = state.decks * 52;
    const cardsRemaining = Math.max(1, totalCards - cardsUsed);
    const decksRemaining = cardsRemaining / 52;
    
    return decksRemaining > 0 ? Math.round(state.runningCount / decksRemaining) : 0;
}

// Расчёт penetration колоды (сколько карт осталось)
function getPenetration() {
    const cardsUsed = state.history.length;
    const totalCards = state.decks * 52;
    return totalCards > 0 ? (cardsUsed / totalCards) * 100 : 0;
}

// Расчёт вероятности вытянуть карту определённого значения
function getCardProbability(cardValue, trueCount) {
    // Базовые вероятности в нейтральной колоде
    const baseProbs = {
        1: 4/13,   // 2-6 (низкие)
        0: 3/13,   // 7-9 (нейтральные)
        '-1': 5/13  // 10-A (высокие)
    };
    
    // Корректировка на основе True Count
    // При положительном TC больше низких карт, меньше высоких
    const adjustment = trueCount * 0.01; // 1% на единицу TC
    
    if (cardValue === 1) {
        return Math.max(0, Math.min(1, baseProbs[1] + adjustment));
    } else if (cardValue === 0) {
        return baseProbs[0];
    } else {
        return Math.max(0, Math.min(1, baseProbs['-1'] - adjustment));
    }
}

// Расчёт математического ожидания (EV) для действия
function calculateEV(playerValue, dealerValue, action, trueCount) {
    // Упрощённый расчёт EV на основе True Count и базовых вероятностей
    // В реальности это требует сложных симуляций, но мы используем аппроксимацию
    
    let ev = 0;
    const penetration = getPenetration();
    const penetrationBonus = penetration > 50 ? 0.02 : 0; // Бонус при глубоком penetration
    
    if (action === 'STAND') {
        // EV стояния зависит от вероятности победы
        const winProb = estimateWinProbability(playerValue, dealerValue, trueCount);
        ev = (winProb * 1) - ((1 - winProb) * 1) + penetrationBonus;
    } else if (action === 'HIT') {
        // EV удара зависит от вероятности улучшения руки
        const improveProb = estimateImprovementProbability(playerValue, trueCount);
        ev = improveProb * 0.5 - (1 - improveProb) * 0.5;
    } else if (action === 'DOUBLE') {
        // EV удвоения = 2x EV удара (но только одна карта)
        const improveProb = estimateImprovementProbability(playerValue, trueCount);
        ev = (improveProb * 1) - ((1 - improveProb) * 1) + penetrationBonus;
    } else if (action === 'SPLIT') {
        // EV разделения сложнее, используем аппроксимацию
        ev = 0.1 + (trueCount * 0.02) + penetrationBonus;
    }
    
    return ev;
}

// Оценка вероятности победы
function estimateWinProbability(playerValue, dealerValue, trueCount) {
    // Базовые вероятности победы
    let baseProb = 0.5;
    
    // Корректировка на основе разницы значений
    const valueDiff = playerValue - dealerValue;
    baseProb += valueDiff * 0.05;
    
    // Корректировка на основе True Count
    baseProb += trueCount * 0.02;
    
    // Ограничение вероятности
    return Math.max(0.1, Math.min(0.9, baseProb));
}

// Оценка вероятности улучшения руки
function estimateImprovementProbability(playerValue, trueCount) {
    // Вероятность улучшения зависит от текущего значения
    let prob = 0.5;
    
    if (playerValue <= 11) {
        prob = 0.8; // Высокая вероятность улучшения
    } else if (playerValue <= 16) {
        prob = 0.4; // Средняя вероятность
    } else {
        prob = 0.1; // Низкая вероятность (риск перебора)
    }
    
    // Корректировка на True Count
    prob += trueCount * 0.01;
    
    return Math.max(0.1, Math.min(0.9, prob));
}

// Подсчёт очков руки
function calculateHandValue(cards) {
    if (cards.length === 0) return 0;
    
    let value = 0;
    let aces = 0;
    
    cards.forEach(card => {
        if (card === 'A') {
            aces++;
            value += 11;
        } else if (['J', 'Q', 'K'].includes(card)) {
            value += 10;
        } else {
            value += parseInt(card);
        }
    });
    
    // Корректировка тузов
    while (value > 21 && aces > 0) {
        value -= 10;
        aces--;
    }
    
    return value;
}

// Продвинутая стратегия с расчётом EV (Expected Value)
function getBasicStrategy(playerCards, dealerCard) {
    const playerValue = calculateHandValue(playerCards);
    const dealerValue = dealerCard ? getCardValue(dealerCard) : 0;
    const trueCount = calculateTrueCount();
    const cardCount = playerCards.length;
    const hasAce = playerCards.includes('A');
    const isPair = playerCards.length === 2 && playerCards[0] === playerCards[1];
    const aceCount = playerCards.filter(c => c === 'A').length;
    
    // Блэкджек
    if (playerValue === 21 && playerCards.length === 2 && !isPair) {
        return { action: 'BLACKJACK', emoji: '🎉', confidence: 100, ev: 1.5 };
    }
    
    // Перебор
    if (playerValue > 21) {
        return { action: 'BUST', emoji: '💥', confidence: 100, ev: -1 };
    }
    
    // Мягкая рука (туз как 11, не перебор)
    if (hasAce && playerValue <= 21) {
        const nonAceCards = playerCards.filter(c => c !== 'A');
        const nonAceValue = nonAceCards.reduce((sum, c) => {
            if (['J', 'Q', 'K'].includes(c)) return sum + 10;
            if (c === '10') return sum + 10;
            return sum + parseInt(c);
        }, 0);
        
        if (nonAceValue + 11 + (aceCount - 1) <= 21) {
            return getSoftHandStrategy(playerValue, dealerValue, trueCount, cardCount, aceCount);
        }
    }
    
    // Пара (только если ровно 2 карты и они одинаковые)
    if (isPair && cardCount === 2) {
        return getPairStrategy(playerCards[0], dealerValue, trueCount);
    }
    
    // Жёсткая рука с расчётом EV для всех возможных действий
    return getOptimalHardHandStrategy(playerValue, dealerValue, trueCount, cardCount);
}

// Оптимальная стратегия для жёсткой руки с расчётом EV
function getOptimalHardHandStrategy(playerValue, dealerValue, trueCount, cardCount) {
    // Рассчитываем EV для всех возможных действий
    const actions = [];
    
    // HIT всегда возможен
    const hitEV = calculateEV(playerValue, dealerValue, 'HIT', trueCount);
    actions.push({ action: 'HIT', ev: hitEV, emoji: '✅' });
    
    // STAND возможен если значение >= 12
    if (playerValue >= 12) {
        const standEV = calculateEV(playerValue, dealerValue, 'STAND', trueCount);
        actions.push({ action: 'STAND', ev: standEV, emoji: '🛑' });
    }
    
    // DOUBLE возможен только при 2 картах
    if (cardCount === 2 && playerValue >= 9 && playerValue <= 11) {
        const doubleEV = calculateEV(playerValue, dealerValue, 'DOUBLE', trueCount);
        actions.push({ action: 'DOUBLE', ev: doubleEV, emoji: '🔁' });
    }
    
    // Находим действие с максимальным EV
    const bestAction = actions.reduce((best, current) => 
        current.ev > best.ev ? current : best
    );
    
    // Используем базовую стратегию как основу, но корректируем на основе EV
    const baseStrategy = getHardHandStrategy(playerValue, dealerValue, trueCount, cardCount);
    
    // Если EV показывает другое оптимальное действие, используем его
    // Но только если разница в EV значительна (>0.05)
    if (Math.abs(bestAction.ev - calculateEV(playerValue, dealerValue, baseStrategy.action, trueCount)) > 0.05) {
        const confidence = Math.min(100, Math.max(60, 70 + Math.abs(bestAction.ev) * 20));
        return { 
            action: bestAction.action, 
            emoji: bestAction.emoji, 
            confidence: confidence,
            ev: bestAction.ev 
        };
    }
    
    // Иначе используем базовую стратегию
    baseStrategy.ev = calculateEV(playerValue, dealerValue, baseStrategy.action, trueCount);
    return baseStrategy;
}

// Значение карты для дилера
function getCardValue(card) {
    if (card === 'A') return 11;
    if (['J', 'Q', 'K'].includes(card)) return 10;
    return parseInt(card);
}

// Продвинутая стратегия для мягкой руки с расчётом EV
function getSoftHandStrategy(playerValue, dealerValue, trueCount, cardCount, aceCount) {
    // A,9 (20) - всегда стоять
    if (playerValue >= 20) {
        const ev = calculateEV(playerValue, dealerValue, 'STAND', trueCount);
        return { action: 'STAND', emoji: '🛑', confidence: 100, ev: ev };
    }
    
    // A,8 (19) - всегда стоять
    if (playerValue === 19) {
        const ev = calculateEV(playerValue, dealerValue, 'STAND', trueCount);
        return { action: 'STAND', emoji: '🛑', confidence: 100, ev: ev };
    }
    
    // A,7 (18) - Perfect Basic Strategy
    if (playerValue === 18) {
        // Против 9 - отклонение: стоять при TC >= 1
        if (dealerValue === 9) {
            if (trueCount >= 1) {
                return { action: 'STAND', emoji: '🛑', confidence: 75 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 85 };
        }
        // Против 10 - отклонение: стоять при TC >= 4
        if (dealerValue === 10) {
            if (trueCount >= 4) {
                return { action: 'STAND', emoji: '🛑', confidence: 70 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против A - всегда брать
        if (dealerValue === 11) {
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против 2-8 - стоять
        if (dealerValue >= 2 && dealerValue <= 8) {
            // Против 3-6 можно удвоить (только 2 карты)
            if (dealerValue >= 3 && dealerValue <= 6 && cardCount === 2) {
                return { action: 'DOUBLE', emoji: '🔁', confidence: 95 };
            }
            return { action: 'STAND', emoji: '🛑', confidence: 98 };
        }
    }
    
    // A,6 (17) - Perfect Basic Strategy
    if (playerValue === 17) {
        // Против 2 - отклонение: удвоить при TC >= 1 (только 2 карты)
        if (dealerValue === 2 && cardCount === 2) {
            if (trueCount >= 1) {
                return { action: 'DOUBLE', emoji: '🔁', confidence: 70 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 85 };
        }
        // Против 3-6 - удвоить (только 2 карты)
        if (dealerValue >= 3 && dealerValue <= 6 && cardCount === 2) {
            return { action: 'DOUBLE', emoji: '🔁', confidence: 95 };
        }
        // Против 7, 8 - брать
        if (dealerValue === 7 || dealerValue === 8) {
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против 9, 10, A - брать
        if (dealerValue >= 9) {
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
    }
    
    // A,5 (16) - Perfect Basic Strategy
    if (playerValue === 16) {
        // Против 4-6 - удвоить (только 2 карты)
        if (dealerValue >= 4 && dealerValue <= 6 && cardCount === 2) {
            return { action: 'DOUBLE', emoji: '🔁', confidence: 90 };
        }
        // Против остальных - брать
        return { action: 'HIT', emoji: '✅', confidence: 95 };
    }
    
    // A,4 (15) - Perfect Basic Strategy
    if (playerValue === 15) {
        // Против 4-6 - удвоить (только 2 карты)
        if (dealerValue >= 4 && dealerValue <= 6 && cardCount === 2) {
            return { action: 'DOUBLE', emoji: '🔁', confidence: 88 };
        }
        // Против остальных - брать
        return { action: 'HIT', emoji: '✅', confidence: 95 };
    }
    
    // A,3 (14) - Perfect Basic Strategy
    if (playerValue === 14) {
        // Против 5-6 - удвоить (только 2 карты)
        if (dealerValue >= 5 && dealerValue <= 6 && cardCount === 2) {
            return { action: 'DOUBLE', emoji: '🔁', confidence: 85 };
        }
        // Против остальных - брать
        return { action: 'HIT', emoji: '✅', confidence: 95 };
    }
    
    // A,2 (13) - Perfect Basic Strategy
    if (playerValue === 13) {
        // Против 5-6 - удвоить (только 2 карты)
        if (dealerValue >= 5 && dealerValue <= 6 && cardCount === 2) {
            return { action: 'DOUBLE', emoji: '🔁', confidence: 82 };
        }
        // Против остальных - брать
        return { action: 'HIT', emoji: '✅', confidence: 95 };
    }
    
    // A,A (12) и ниже - всегда брать
    return { action: 'HIT', emoji: '✅', confidence: 98 };
}

// Продвинутая стратегия для пары с расчётом EV
function getPairStrategy(card, dealerValue, trueCount) {
    // Пара тузов - всегда разделять
    if (card === 'A') {
        return { action: 'SPLIT', emoji: '♠️', confidence: 100 };
    }
    
    // Пара восьмёрок - всегда разделять
    if (card === '8') {
        return { action: 'SPLIT', emoji: '♠️', confidence: 100 };
    }
    
    // Пара десяток (10, J, Q, K) - никогда не разделять
    if (['10', 'J', 'Q', 'K'].includes(card)) {
        return { action: 'STAND', emoji: '🛑', confidence: 100 };
    }
    
    // Пара девяток - Perfect Basic Strategy
    if (card === '9') {
        // Против 7 - отклонение: разделять при TC >= 3
        if (dealerValue === 7) {
            if (trueCount >= 3) {
                return { action: 'SPLIT', emoji: '♠️', confidence: 65 };
            }
            return { action: 'STAND', emoji: '🛑', confidence: 95 };
        }
        // Против 10 - отклонение: разделять при TC >= 4
        if (dealerValue === 10) {
            if (trueCount >= 4) {
                return { action: 'SPLIT', emoji: '♠️', confidence: 60 };
            }
            return { action: 'STAND', emoji: '🛑', confidence: 98 };
        }
        // Против A - стоять
        if (dealerValue === 11) {
            return { action: 'STAND', emoji: '🛑', confidence: 95 };
        }
        // Против 2-6, 8, 9 - разделять
        return { action: 'SPLIT', emoji: '♠️', confidence: 95 };
    }
    
    // Пара семёрок - Perfect Basic Strategy
    if (card === '7') {
        // Против 8 - отклонение: разделять при TC >= 6
        if (dealerValue === 8) {
            if (trueCount >= 6) {
                return { action: 'SPLIT', emoji: '♠️', confidence: 55 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против 9, 10, A - брать
        if (dealerValue >= 9) {
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против 2-7 - разделять
        return { action: 'SPLIT', emoji: '♠️', confidence: 90 };
    }
    
    // Пара шестёрок - Perfect Basic Strategy
    if (card === '6') {
        // Против 7 - отклонение: разделять при TC >= 2
        if (dealerValue === 7) {
            if (trueCount >= 2) {
                return { action: 'SPLIT', emoji: '♠️', confidence: 70 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 92 };
        }
        // Против 8, 9, 10, A - брать
        if (dealerValue >= 8) {
            return { action: 'HIT', emoji: '✅', confidence: 95 };
        }
        // Против 2-6 - разделять
        return { action: 'SPLIT', emoji: '♠️', confidence: 88 };
    }
    
    // Пара пятёрок - никогда не разделять, использовать как 10
    if (card === '5') {
        // Против 10 - отклонение: удвоить при TC >= 5
        if (dealerValue === 10) {
            if (trueCount >= 5) {
                return { action: 'DOUBLE', emoji: '🔁', confidence: 60 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против A - брать
        if (dealerValue === 11) {
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        // Против 2-9 - удвоить
        return { action: 'DOUBLE', emoji: '🔁', confidence: 95 };
    }
    
    // Пара четвёрок - Perfect Basic Strategy
    if (card === '4') {
        // Против 5, 6 - разделять
        if (dealerValue === 5 || dealerValue === 6) {
            return { action: 'SPLIT', emoji: '♠️', confidence: 75 };
        }
        // Против остальных - брать
        return { action: 'HIT', emoji: '✅', confidence: 90 };
    }
    
    // Пара троек - Perfect Basic Strategy
    if (card === '3') {
        // Против 2-7 - разделять
        if (dealerValue >= 2 && dealerValue <= 7) {
            return { action: 'SPLIT', emoji: '♠️', confidence: 85 };
        }
        // Против 8, 9, 10, A - брать
        return { action: 'HIT', emoji: '✅', confidence: 90 };
    }
    
    // Пара двоек - Perfect Basic Strategy
    if (card === '2') {
        // Против 2-7 - разделять
        if (dealerValue >= 2 && dealerValue <= 7) {
            return { action: 'SPLIT', emoji: '♠️', confidence: 82 };
        }
        // Против 8, 9, 10, A - брать
        return { action: 'HIT', emoji: '✅', confidence: 92 };
    }
    
    return { action: 'HIT', emoji: '✅', confidence: 85 };
}

// Профессиональная стратегия для жёсткой руки (Perfect Basic Strategy + все отклонения)
function getHardHandStrategy(playerValue, dealerValue, trueCount, cardCount) {
    // 17 и выше - всегда стоять
    if (playerValue >= 17) {
        return { action: 'STAND', emoji: '🛑', confidence: 100 };
    }
    
    // 11 и меньше - Perfect Basic Strategy
    if (playerValue <= 11) {
        // 11 - удвоить против 2-10 (не против A)
        if (playerValue === 11) {
            if (dealerValue !== 11 && cardCount === 2) {
                // Отклонение: удвоить против A при TC >= 1
                if (dealerValue === 11 && trueCount >= 1) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 72 };
                }
                return { action: 'DOUBLE', emoji: '🔁', confidence: 98 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 95 };
        }
        
        // 10 - Perfect Basic Strategy
        if (playerValue === 10) {
            if (cardCount === 2) {
                // Против 10 - отклонение: удвоить при TC >= 4
                if (dealerValue === 10 && trueCount >= 4) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 68 };
                }
                // Против A - отклонение: удвоить при TC >= 3
                if (dealerValue === 11 && trueCount >= 3) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 65 };
                }
                // Против 2-9 - удвоить
                if (dealerValue >= 2 && dealerValue <= 9) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 95 };
                }
            }
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        
        // 9 - Perfect Basic Strategy
        if (playerValue === 9) {
            if (cardCount === 2) {
                // Против 2 - отклонение: удвоить при TC >= 1
                if (dealerValue === 2 && trueCount >= 1) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 70 };
                }
                // Против 3-6 - удвоить
                if (dealerValue >= 3 && dealerValue <= 6) {
                    return { action: 'DOUBLE', emoji: '🔁', confidence: 92 };
                }
            }
            return { action: 'HIT', emoji: '✅', confidence: 95 };
        }
        
        // 8 и меньше - всегда брать
        return { action: 'HIT', emoji: '✅', confidence: 98 };
    }
    
    // 12-16 - Perfect Basic Strategy + все отклонения
    if (playerValue >= 12 && playerValue <= 16) {
        // 16 против 9, 10, A - отклонения
        if (playerValue === 16) {
            // Против 9 - отклонение: стоять при TC >= 4
            if (dealerValue === 9) {
                if (trueCount >= 4) {
                    return { action: 'STAND', emoji: '🛑', confidence: 68 };
                }
                return { action: 'HIT', emoji: '✅', confidence: 90 };
            }
            // Против 10 - отклонение: стоять при TC >= 0
            if (dealerValue === 10) {
                if (trueCount >= 0) {
                    return { action: 'STAND', emoji: '🛑', confidence: 88 };
                }
                return { action: 'HIT', emoji: '✅', confidence: 85 };
            }
            // Против A - отклонение: стоять при TC >= 3
            if (dealerValue === 11) {
                if (trueCount >= 3) {
                    return { action: 'STAND', emoji: '🛑', confidence: 72 };
                }
                return { action: 'HIT', emoji: '✅', confidence: 92 };
            }
            // Против 2-8 - стоять
            if (dealerValue >= 2 && dealerValue <= 8) {
                return { action: 'STAND', emoji: '🛑', confidence: 98 };
            }
        }
        
        // 15 против 10 - отклонение: стоять при TC >= 4
        if (playerValue === 15 && dealerValue === 10) {
            if (trueCount >= 4) {
                return { action: 'STAND', emoji: '🛑', confidence: 70 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 88 };
        }
        
        // 15 против A - отклонение: стоять при TC >= 5
        if (playerValue === 15 && dealerValue === 11) {
            if (trueCount >= 5) {
                return { action: 'STAND', emoji: '🛑', confidence: 65 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 92 };
        }
        
        // 14 против 10 - отклонение: стоять при TC >= 3
        if (playerValue === 14 && dealerValue === 10) {
            if (trueCount >= 3) {
                return { action: 'STAND', emoji: '🛑', confidence: 68 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 90 };
        }
        
        // 13 против 2 - отклонение: стоять при TC >= -1
        if (playerValue === 13 && dealerValue === 2) {
            if (trueCount >= -1) {
                return { action: 'STAND', emoji: '🛑', confidence: 75 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 85 };
        }
        
        // 12 против 2 - отклонение: стоять при TC >= 3
        if (playerValue === 12 && dealerValue === 2) {
            if (trueCount >= 3) {
                return { action: 'STAND', emoji: '🛑', confidence: 72 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 88 };
        }
        
        // 12 против 3 - отклонение: стоять при TC >= 2
        if (playerValue === 12 && dealerValue === 3) {
            if (trueCount >= 2) {
                return { action: 'STAND', emoji: '🛑', confidence: 75 };
            }
            return { action: 'HIT', emoji: '✅', confidence: 88 };
        }
        
        // Общее правило: стоять против 2-6, брать против 7-11
        if (dealerValue >= 2 && dealerValue <= 6) {
            return { action: 'STAND', emoji: '🛑', confidence: 95 };
        }
        
        return { action: 'HIT', emoji: '✅', confidence: 92 };
    }
    
    return { action: 'HIT', emoji: '✅', confidence: 85 };
}

// Рекомендация по ставке
function getBetRecommendation(trueCount) {
    if (trueCount <= 0) {
        return { text: 'Минимальная ставка', multiplier: '1x' };
    } else if (trueCount === 1) {
        return { text: 'Удвоить ставку', multiplier: '2x' };
    } else if (trueCount === 2) {
        return { text: 'Утроить ставку', multiplier: '3x' };
    } else if (trueCount === 3) {
        return { text: 'Учетверить ставку', multiplier: '4x' };
    } else {
        return { text: 'Максимальная ставка', multiplier: '5x+' };
    }
}

// Обновление отображения
function updateDisplay() {
    const trueCount = calculateTrueCount();
    
    // Обновление счёта в меню с визуализацией
    updateStatDisplay('runningCount', state.runningCount, -20, 20);
    updateStatDisplay('trueCount', trueCount, -5, 5);
    
    // Обновление карт игрока
    updateCardsDisplay('player', state.cards.player);
    const playerValue = calculateHandValue(state.cards.player);
    document.getElementById('playerValue').textContent = `Очки: ${playerValue}`;
    
    // Обновление карт дилера
    updateCardsDisplay('dealer', state.cards.dealer);
    const dealerValue = calculateHandValue(state.cards.dealer);
    document.getElementById('dealerValue').textContent = `Очки: ${dealerValue}`;
    
    // Обновление карт других игроков
    updateCardsDisplay('others', state.cards.others);
    
    // Обновление рекомендаций
    updateRecommendations();
}

// Обновление визуализации статистики
function updateStatDisplay(statName, value, min, max) {
    const valueEl = document.getElementById(`${statName}Menu`);
    const indicatorEl = document.getElementById(`${statName}Indicator`);
    const barEl = document.getElementById(`${statName}Bar`);
    
    valueEl.textContent = value;
    
    // Индикатор цвета
    if (value > 0) {
        indicatorEl.className = 'stat-indicator positive';
    } else if (value < 0) {
        indicatorEl.className = 'stat-indicator negative';
    } else {
        indicatorEl.className = 'stat-indicator neutral';
    }
    
    // Прогресс-бар
    const range = max - min;
    const normalizedValue = Math.max(0, Math.min(100, ((value - min) / range) * 100));
    barEl.style.width = `${normalizedValue}%`;
    
    // Цвет прогресс-бара
    if (value > 0) {
        barEl.style.background = `linear-gradient(90deg, var(--accent-orange), var(--accent-green))`;
    } else if (value < 0) {
        barEl.style.background = `linear-gradient(90deg, var(--accent-red), var(--accent-orange))`;
    } else {
        barEl.style.background = `var(--text-secondary)`;
    }
}

// Обновление отображения карт
function updateCardsDisplay(type, cards) {
    const container = document.getElementById(`${type}Cards`);
    container.innerHTML = '';
    
    if (cards.length === 0) {
        container.innerHTML = '<div class="empty-state">Нет карт</div>';
        return;
    }
    
    cards.forEach(card => {
        const chip = document.createElement('div');
        chip.className = 'card-chip';
        chip.textContent = card;
        container.appendChild(chip);
    });
}

// Обновление рекомендаций
function updateRecommendations() {
    const playerCards = state.cards.player;
    const dealerCard = state.cards.dealer.length > 0 ? state.cards.dealer[0] : null;
    
    if (playerCards.length === 0) {
        const recommendationMenuEl = document.getElementById('recommendationMenu');
        recommendationMenuEl.textContent = '—';
        recommendationMenuEl.className = 'recommendation-badge';
        document.getElementById('recommendationConfidence').textContent = '';
        
        const betMenuEl = document.getElementById('betRecommendationMenu');
        betMenuEl.textContent = '—';
        betMenuEl.className = 'bet-badge';
        document.getElementById('betIndicator').style.setProperty('--bet-width', '0%');
        return;
    }
    
    const strategy = getBasicStrategy(playerCards, dealerCard);
    const recommendationMenuEl = document.getElementById('recommendationMenu');
    recommendationMenuEl.textContent = `${strategy.emoji} ${strategy.action}`;
    recommendationMenuEl.className = `recommendation-badge ${strategy.action.toLowerCase()}`;
    
    // Уверенность в рекомендации
    const confidenceEl = document.getElementById('recommendationConfidence');
    if (strategy.confidence) {
        confidenceEl.textContent = `Уверенность: ${strategy.confidence}%`;
    } else {
        confidenceEl.textContent = '';
    }
    
    // Обновление рекомендации по ставке в меню
    const trueCount = calculateTrueCount();
    const betRec = getBetRecommendation(trueCount);
    const betMenuEl = document.getElementById('betRecommendationMenu');
    betMenuEl.textContent = `${betRec.multiplier}`;
    betMenuEl.className = `bet-badge ${trueCount > 0 ? 'active' : ''}`;
    betMenuEl.title = betRec.text;
    
    // Индикатор ставки
    const betIndicator = document.getElementById('betIndicator');
    const betWidth = Math.min(100, Math.max(0, (trueCount + 5) * 10));
    betIndicator.style.setProperty('--bet-width', `${betWidth}%`);
}


