//app.js
document.addEventListener('DOMContentLoaded', () => {
    let currencies = [];

    //Carrusel
    $('.owl-carousel').owlCarousel({
        loop: true,
        margin: 0,
        nav: false,
        dots: false,
        autoplay: true,
        autoplayTimeout: 5000,
        items: 1,
        animateOut: 'fadeOut',
        animateIn: 'fadeIn'
    });

    // Se cargar datos con fetch
    fetch('data/monedas.json')
        .then(response => response.json())
        .then(data => {
            currencies = data.currencies;
            populateSelects();
        })
        .catch(error => {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: `No se pudieron cargar las monedas. Detalle: ${error.message}`,
                background: '#2A1F5D',
                color: '#F8E7FC',
                confirmButtonColor: '#FFC107'
            });
        });

    // Rellenar selects
    function populateSelects() {
        const fromSelect = document.getElementById('fromCurrency');
        const toSelect = document.getElementById('toCurrency');

        currencies.forEach(currency => {
            const optionFrom = document.createElement('option');
            optionFrom.value = currency.code;
            optionFrom.textContent = `${currency.name} (${currency.code})`;
            optionFrom.dataset.icon = currency.icon;
            fromSelect.appendChild(optionFrom);

            const optionTo = optionFrom.cloneNode(true);
            toSelect.appendChild(optionTo);
        });

        // Valores por defecto
        fromSelect.value = 'BTC';
        toSelect.value = 'USD';
    }

    // Manejar el envío del formulario
    const form = document.getElementById('converterForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        convertCurrency();
    });

    //  Función de conversión
    function convertCurrency() {
        const base = document.getElementById('baseCurrency').value;
        const fromCode = document.getElementById('fromCurrency').value;
        const toCode = document.getElementById('toCurrency').value;
        const amount = parseFloat(document.getElementById('amount').value);

        if (isNaN(amount) || amount <= 0) {
            Toastify({
                text: "Ingresa una cantidad válida mayor a 0.",
                duration: 3000,
                gravity: "top",
                position: "right",
                backgroundColor: "#1E3A8A",
                textColor: "#F8E7FC",
                close: true,
                stopOnFocus: true
            }).showToast();
            return;
        }

        const fromCurrency = currencies.find(c => c.code === fromCode);
        const toCurrency = currencies.find(c => c.code === toCode);

        let usdToBase = 1;
        if (base === 'ARS') {
            const ars = currencies.find(c => c.code === 'ARS');
            usdToBase = ars.rateToUSD;
        }

        const fromRate = fromCurrency.rateToUSD / usdToBase;
        const toRate = toCurrency.rateToUSD / usdToBase;
        const result = (amount * fromRate) / toRate;

        const resultDiv = document.getElementById('result');
        resultDiv.innerHTML = `
            <img src="${fromCurrency.icon}" alt="${fromCode}"> 
            ${amount.toFixed(8)} ${fromCode} = 
            <img src="${toCurrency.icon}" alt="${toCode}"> 
            ${result.toFixed(3)} ${toCode}
        `;
        resultDiv.style.display = 'block';

        Toastify({
            text: "Conversión realizada exitosamente!",
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#6B46C1",
            textColor: "#FFC107",
            close: false,
            stopOnFocus: true,
            className: "success-toast"
        }).showToast();

        // Estilo para el ícono de aprobado (✔)
        const style = document.createElement('style');
        style.textContent = `
            .success-toast::before {
                content: '✔';
                margin-right: 10px;
                color: #FFC107;
            }
        `;
        document.head.appendChild(style);
    }

    //Swap monedas
    function swapCurrencies() {
        const from = document.getElementById('fromCurrency');
        const to = document.getElementById('toCurrency');
        const temp = from.value;
        from.value = to.value;
        to.value = temp;
    }

    //Botón de swap
    const swapButton = document.createElement('button');
    swapButton.type = 'button';
    swapButton.innerHTML = '<i class="fas fa-exchange-alt"></i> Intercambiar';
    swapButton.classList.add('swap-btn');
    swapButton.addEventListener('click', swapCurrencies);
    form.insertBefore(swapButton, form.querySelector('button[type="submit"]'));

    //Estilo
    const style = document.createElement('style');
    style.textContent = `
        .swap-btn {
            width: 100%;
            padding: 10px;
            background: #6B46C1;
            color: #FFC107;
            border: 1px solid #FFC107;
            border-radius: 5px;
            margin-bottom: 10px;
            cursor: pointer;
        }
        .swap-btn:hover {
            background: #F8E7FC;
            color: #1E3A8A;
        }
    `;
    document.head.appendChild(style);
});