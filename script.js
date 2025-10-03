// Getting references to the HTML elements
const inscribeButton = document.getElementById('inscribeButton');
const messageInput = document.getElementById('messageInput');
const receiveAddressInput = document.getElementById('receiveAddress');
const resultDiv = document.getElementById('result');
const paymentAmountSpan = document.getElementById('paymentAmount');
const paymentAddressSpan = document.getElementById('paymentAddress');
const loadingDiv = document.getElementById('loading');

// Listening for a click on the "Inscribe" button
inscribeButton.addEventListener('click', async () => {
    const message = messageInput.value;
    const receiveAddress = receiveAddressInput.value;

    if (!message.trim()) {
        alert('Please enter a message to inscribe.');
        return;
    }
    
    if (!receiveAddress.trim() || !receiveAddress.startsWith('tb1p')) {
        alert('Please enter a valid TESTNET Bitcoin Taproot address, starting with "tb1p".');
        return;
    }

    loadingDiv.classList.remove('hidden');
    inscribeButton.classList.add('hidden');
    resultDiv.classList.add('hidden'); 

    try {
        const response = await createTextInscription(message, receiveAddress);
        
        console.log('Server Response:', response);

        const invoiceAddress = response.charge.address;
        const invoiceAmount = response.charge.amount / 100000000;

        paymentAmountSpan.textContent = invoiceAmount.toFixed(8); 
        paymentAddressSpan.textContent = invoiceAddress;
        
        resultDiv.classList.remove('hidden');

    } catch (error) {
        console.error('Inscription failed:', error);
        let errorMessage = 'API Request Failed. Check the console for details.';
        try {
            const errorJson = JSON.parse(error.message);
            if (errorJson.error && errorJson.error[0] && errorJson.error[0].msg) {
                errorMessage = errorJson.error[0].msg;
            }
        } catch (e) {
            
            errorMessage = error.message;
        }
        alert(`Something went wrong: ${errorMessage}`);
        inscribeButton.classList.remove('hidden');
    } finally {
        loadingDiv.classList.add('hidden');
    }
});

// The function to call the API
async function createTextInscription(text, receiveAddress) {
    const API_KEY = '5b6a05a9-7a82-48a7-95d4-4daa71257930'; 
    
    
    // We are now using the dedicated TESTNET server URL.
    const API_ENDPOINT_URL = 'https://testnet-api.ordinalsbot.com/order';

    const requestBody = {
        files: [{
            name: 'inscription.txt',
            size: new Blob([text]).size,
            data: `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
        }],
        receiveAddress: receiveAddress,
        network: "testnet",
        fee: 10,
        referral: "gemini-builder"
    };

    const response = await fetch(API_ENDPOINT_URL, {
        method: 'POST',
        headers: {
            'x-api-key': API_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
    }

    return response.json();
}


