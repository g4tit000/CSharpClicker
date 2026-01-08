document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM загружен, инициализируем соединение...');

    const connection = new signalR.HubConnectionBuilder()
        .withUrl('/clickerHub')
        .withAutomaticReconnect()
        .build();

    connection.on('ScoreUpdated', function (current, record) {
        console.log('ScoreUpdated:', current, record);
        const currentScoreElement = document.getElementById('currentScore');
        const recordScoreElement = document.getElementById('recordScore');

        if (currentScoreElement) currentScoreElement.textContent = current;
        if (recordScoreElement) recordScoreElement.textContent = record;

        updateBoostsAvailability();
    });

    connection.on('ProfitUpdated', function (profitPerClick, profitPerSecond) {
        console.log('ProfitUpdated:', profitPerClick, profitPerSecond);
        const profitPerClickElement = document.getElementById('profitPerClick');
        const profitPerSecondElement = document.getElementById('profitPerSecond');

        if (profitPerClickElement) profitPerClickElement.textContent = profitPerClick;
        if (profitPerSecondElement) profitPerSecondElement.textContent = profitPerSecond;
    });

    connection.on('BoostUpdated', function (boostId, quantity, currentPrice) {
        console.log('BoostUpdated:', boostId, quantity, currentPrice);
        const boostElement = document.querySelector(`[data-boost-id="${boostId}"]`);

        if (boostElement) {
            const priceElement = boostElement.querySelector('[data-boost-price]');
            const quantityElement = boostElement.querySelector('[data-boost-quantity]');

            if (priceElement) priceElement.textContent = currentPrice;
            if (quantityElement) quantityElement.textContent = quantity;

            updateBoostsAvailability();
        }
    });

    connection.start()
        .then(function () {
            console.log('✅ SignalR соединение установлено');

            setTimeout(() => {
                console.log('Проверка соединения... state:', connection.state);
            }, 1000);
        })
        .catch(function (err) {
            console.error('❌ Ошибка соединения SignalR:', err.toString());
            alert('Ошибка подключения к серверу. Перезагрузите страницу.');
        });

    const clickButton = document.getElementById('click-item');
    if (clickButton) {
        console.log('Найден элемент клика');
        clickButton.addEventListener('click', async function () {
            console.log('Клик по цветку');
            try {
                await connection.invoke('RegisterClicks', 1);
            } catch (error) {
                console.error('Ошибка при клике:', error);
            }
        });
    } else {
        console.error('❌ Элемент #click-item не найден!');
    }

    let boostElements = document.querySelectorAll('.boost-item');
    console.log('Найдено бустов:', boostElements.length);

    boostElements.forEach(function (boostElement) {
        const boostId = boostElement.getAttribute('data-boost-id');
        const buyButton = boostElement.querySelector('.buy-boost-button');

        if (buyButton) {
            buyButton.addEventListener('click', async function () {
                console.log('Покупка буста ID:', boostId);
                try {
                    await connection.invoke('BuyBoost', parseInt(boostId, 10));
                } catch (error) {
                    console.error('Ошибка покупки буста:', error);
                    alert('Ошибка: ' + error.message);
                }
            });
        }
    });

    function updateBoostsAvailability() {
        console.log('Обновление доступности бустов');
        const currentScoreElement = document.getElementById('currentScore');
        if (!currentScoreElement) {
            console.error('❌ Элемент currentScore не найден');
            return;
        }

        const currentScore = parseInt(currentScoreElement.textContent, 10) || 0;
        console.log('Текущий счет:', currentScore);

        boostElements.forEach(function (boostElement) {
            const priceElement = boostElement.querySelector('[data-boost-price]');
            const buyButton = boostElement.querySelector('.buy-boost-button');

            if (!priceElement || !buyButton) {
                console.warn('Не найдены элементы цены или кнопки в бусте');
                return;
            }

            const price = parseInt(priceElement.textContent, 10) || 0;

            if (currentScore < price) {
                boostElement.classList.add('disabled');
                buyButton.disabled = true;
                buyButton.textContent = 'Недостаточно ✨';
            } else {
                boostElement.classList.remove('disabled');
                buyButton.disabled = false;
                buyButton.textContent = 'Купить';
            }
        });
    }

    setTimeout(updateBoostsAvailability, 1000);

    setInterval(() => {
        if (connection.state === 'Disconnected') {
            console.warn('Соединение потеряно, переподключаемся...');
            connection.start().catch(err => console.error('Ошибка переподключения:', err));
        }
    }, 5000);
});