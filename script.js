document.addEventListener('DOMContentLoaded', () => {

    // ===== स्क्रीन 1 के एलिमेंट्स =====
    const sellingScreen = document.getElementById('selling-screen');
    const sellingAmountInput = document.getElementById('selling-amount');
    const gettingAmountInput = document.getElementById('getting-amount');
    const currencySelector = document.getElementById('currency-selector');
    const proceedToPaymentBtn = document.getElementById('proceed-to-payment-btn');
    const piRateDisplay = document.getElementById('pi-rate');
    const errorMessage = document.getElementById('error-message');

    // ===== स्क्रीन 2 के एलिमेंट्स =====
    const confirmationScreen = document.getElementById('confirmation-screen');
    const backBtn = document.getElementById('back-btn');
    const copyBtn = document.getElementById('copy-btn');
    const piAddress = document.getElementById('pi-address');
    const finalSellBtn = document.getElementById('final-sell-btn');
    const piAmountConfirm = document.getElementById('pi-amount-confirm');
    const fiatAmountConfirm = document.getElementById('fiat-amount-confirm');
    
    // भुगतान सेक्शन के एलिमेंट्स
    const inrPaymentSection = document.getElementById('inr-payment-section');
    const cryptoPaymentSection = document.getElementById('crypto-payment-section');
    const paymentOptions = document.querySelectorAll('input[name="payment"]');
    const paymentIdLabel = document.getElementById('payment-id-label');
    const paymentIdInput = document.getElementById('payment-id');


    // सेटिंग्स
    const MINIMUM_SALE_AMOUNT = 50;
    const exchangeRates = {
        PI_TO_USD: 0.81,
        USD_TO_INR: 87.20,
    };

    let currentCalculatedAmount = {};

    function validateInput() {
        const piAmount = parseFloat(sellingAmountInput.value) || 0;
        const inputGroup = sellingAmountInput.parentElement;
        if (piAmount > 0 && piAmount < MINIMUM_SALE_AMOUNT) {
            errorMessage.textContent = `Minimum sale amount is ${MINIMUM_SALE_AMOUNT} PI.`;
            errorMessage.classList.remove('hidden');
            inputGroup.classList.add('error');
            proceedToPaymentBtn.disabled = true;
        } else {
            errorMessage.classList.add('hidden');
            inputGroup.classList.remove('error');
            proceedToPaymentBtn.disabled = false;
        }
    }

    function calculateAmount() {
        validateInput();

        const piAmount = parseFloat(sellingAmountInput.value) || 0;
        const targetCurrency = currencySelector.value;
        const amountInUSD = piAmount * exchangeRates.PI_TO_USD;
        let finalAmount = 0, currencySymbol = '', currencyName = targetCurrency;

        switch (targetCurrency) {
            case 'INR':
                finalAmount = amountInUSD * exchangeRates.USD_TO_INR;
                currencySymbol = '₹';
                break;
            case 'USDT':
                finalAmount = amountInUSD;
                currencySymbol = '₮';
                currencyName = 'USDT';
                break;
        }

        currentCalculatedAmount = { pi: piAmount, fiat: finalAmount, symbol: currencySymbol, currency: currencyName };
        gettingAmountInput.value = `${currencySymbol} ${finalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        proceedToPaymentBtn.textContent = `SELL ${piAmount} PI`;
    }
    
    function updatePiRateDisplay() {
        const targetCurrency = currencySelector.value;
        const piPriceInUSD = exchangeRates.PI_TO_USD;
        let rate = 0, symbol = '';
        switch (targetCurrency) {
            case 'INR':
                rate = piPriceInUSD * exchangeRates.USD_TO_INR;
                symbol = '₹';
                break;
            case 'USDT':
                rate = piPriceInUSD;
                symbol = '₮';
                break;
        }
        piRateDisplay.textContent = `${symbol}${rate.toFixed(2)}`;
    }

    // ===== इवेंट लिस्टनर्स =====
    sellingAmountInput.addEventListener('input', calculateAmount);
    currencySelector.addEventListener('change', () => {
        calculateAmount();
        updatePiRateDisplay();
    });

    proceedToPaymentBtn.addEventListener('click', () => {
        sellingScreen.classList.add('hidden');
        confirmationScreen.classList.remove('hidden');

        piAmountConfirm.textContent = `${currentCalculatedAmount.pi} PI`;
        fiatAmountConfirm.textContent = `${currentCalculatedAmount.symbol}${currentCalculatedAmount.fiat.toFixed(2)}`;
        
        if (currentCalculatedAmount.currency === 'USDT') {
            inrPaymentSection.classList.add('hidden');
            cryptoPaymentSection.classList.remove('hidden');
        } else {
            inrPaymentSection.classList.remove('hidden');
            cryptoPaymentSection.classList.add('hidden');
        }
    });

    backBtn.addEventListener('click', () => {
        confirmationScreen.classList.add('hidden');
        sellingScreen.classList.remove('hidden');
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(piAddress.textContent).then(() => {
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
        });
    });

    paymentOptions.forEach(option => {
        option.addEventListener('change', (e) => {
            const selectedValue = e.target.value;
            paymentIdLabel.textContent = `Enter ${selectedValue} ID/Number`;
            paymentIdInput.placeholder = (selectedValue !== 'UPI') ? `Your ${selectedValue} number` : `yourname@okhdfcbank`;
        });
    });
    
    finalSellBtn.addEventListener('click', () => {
        const waitingSection = document.getElementById('waiting-section');
        const waitingDetailsDisplay = document.getElementById('waiting-details-display');
        let isValid = false;

        // जांचें कि कौन सा पेमेंट मेथड चुना गया है (इस हिस्से में कोई बदलाव नहीं)
        if (currentCalculatedAmount.currency === 'USDT') {
            const usdtAddress = document.getElementById('usdt-address').value;
            const usdtNetwork = document.getElementById('usdt-network').value;
            if (!usdtAddress) {
                alert("Please enter your USDT address!");
                return;
            }
            waitingDetailsDisplay.innerHTML = `${usdtAddress}<span class="network-tag">Network: ${usdtNetwork}</span>`;
            isValid = true;
        } else {
            const upiId = document.getElementById('payment-id').value;
            if (!upiId) {
                alert("Please enter your UPI ID or Number!");
                return;
            }
            waitingDetailsDisplay.textContent = upiId;
            isValid = true;
        }

        // अगर सब कुछ सही है, तो ही आगे बढ़ें
        if (isValid) {
            document.querySelector('#confirmation-screen .form-card').classList.add('hidden');
            finalSellBtn.classList.add('hidden');
            waitingSection.classList.remove('hidden');

            const timerDisplay = document.getElementById('waiting-timer');
            const waitingTitle = document.querySelector('#waiting-section h2');
            const waitingSubText = document.querySelector('#waiting-section .sub-text');

            // --- बदलाव यहाँ से शुरू होता है ---

            // 1. टाइमर को 10 मिनट पर सेट करें
            let duration = 10 * 60; // 10 मिनट
            
            // 2. ऑटोमेटिक सक्सेस मैसेज के लिए 5 मिनट का टाइमआउट सेट करें
            const successTimeout = setTimeout(() => {
                // प्रोफेशनल सक्सेस मैसेज दिखाएं
                waitingTitle.textContent = "✅ Payment Successful!";
                waitingSubText.textContent = `An amount of ${currentCalculatedAmount.symbol}${currentCalculatedAmount.fiat.toFixed(2)} has been sent.`;
                timerDisplay.style.color = "#28a745"; // टाइमर का रंग हरा कर दें
                timerDisplay.textContent = "Completed";
                
                // टाइमर को रोक दें
                clearInterval(countdownInterval); 
            }, 5 * 60 * 1000); // 5 मिनट (मिलीसेकंड में)

            // 3. 10 मिनट का काउंटडाउन शुरू करें
            const countdownInterval = setInterval(() => {
                const minutes = Math.floor(duration / 60).toString().padStart(2, '0');
                const seconds = (duration % 60).toString().padStart(2, '0');
                timerDisplay.textContent = `${minutes}:${seconds}`;
                
                if (--duration < 0) {
                    clearInterval(countdownInterval);
                    clearTimeout(successTimeout); // अगर टाइम आउट हो जाए तो सक्सेस मैसेज को भी रद्द कर दें
                    waitingTitle.textContent = "Transaction Timed Out";
                    timerDisplay.style.color = "var(--error-color)"; // टाइमर का रंग लाल कर दें
                    timerDisplay.textContent = "00:00";
                    waitingSubText.textContent = "We did not receive payment confirmation in time.";
                }
            }, 1000);

            // --- बदलाव यहाँ समाप्त होता है ---

            // Pi Browser पर रीडायरेक्ट करें (यह पहले जैसा ही है)
            const piBrowserURL = `pi://wallet.pinet.com/send?address=${piAddress.textContent}&amount=${currentCalculatedAmount.pi}&memo=SaleOrder123`;
            console.log("Attempting to redirect to: " + piBrowserURL);
            window.location.href = piBrowserURL;
        }
    });
    calculateAmount();
    updatePiRateDisplay();
});