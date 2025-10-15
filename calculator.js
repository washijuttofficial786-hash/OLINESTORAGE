// Calculator UI and Operations
let currentInput = '0';
let previousInput = '';
let operation = null;
let shouldResetDisplay = false;

/**
 * calculatorUI() - Displays the calculator interface
 */
function calculatorUI() {
    const calcUI = document.getElementById('calculator-ui');
    const vaultUI = document.getElementById('vault-ui');
    
    calcUI.classList.add('active');
    vaultUI.classList.remove('active');
    
    clearDisplay();
}

/**
 * Append number to display
 */
function appendNumber(num) {
    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }
    
    if (currentInput === '0' && num !== '.') {
        currentInput = num;
    } else if (num === '.' && currentInput.includes('.')) {
        return;
    } else {
        currentInput += num;
    }
    
    updateDisplay();
}

/**
 * Append operator
 */
function appendOperator(op) {
    if (operation !== null && !shouldResetDisplay) {
        calculate();
    }
    
    operation = op;
    previousInput = currentInput;
    shouldResetDisplay = true;
}

/**
 * Clear display
 */
function clearDisplay() {
    currentInput = '0';
    previousInput = '';
    operation = null;
    shouldResetDisplay = false;
    updateDisplay();
}

/**
 * Delete last character
 */
function deleteChar() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

/**
 * Update display
 */
function updateDisplay() {
    const display = document.getElementById('display');
    display.textContent = currentInput;
}

/**
 * Calculate result and check for authentication
 */
function calculate() {
    if (operation === null || shouldResetDisplay) {
        // Check if current input is the secret passcode
        authenticateUser(currentInput);
        return;
    }
    
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    let result;
    
    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                alert('Cannot divide by zero');
                clearDisplay();
                return;
            }
            result = prev / current;
            break;
        default:
            // Check authentication when pressing = with just a number
            authenticateUser(currentInput);
            return;
    }
    
    currentInput = result.toString();
    operation = null;
    previousInput = '';
    shouldResetDisplay = true;
    updateDisplay();
    
    // Also check if result is the passcode
    authenticateUser(currentInput);
}

// Initialize calculator UI on load
document.addEventListener('DOMContentLoaded', () => {
    calculatorUI();
});
