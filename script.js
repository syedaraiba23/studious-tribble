            // DOM Elements
        const display = document.getElementById('display');
        const currentOperandElement = document.getElementById('currentOperand');
        const previousOperandElement = document.getElementById('previousOperand');
        const themeToggle = document.getElementById('themeToggle');

        // Calculator state
        let currentOperand = '0';
        let previousOperand = '';
        let operation = null;
        let resetScreen = false;
        let expression = '';

        // Initialize calculator
        function initCalculator() {
            // Load theme preference
            const savedTheme = localStorage.getItem('crimsonCalcTheme') || 'dark';
            document.documentElement.setAttribute('data-theme', savedTheme);
            updateThemeToggle(savedTheme);

            // Add event listeners to buttons
            document.querySelectorAll('.button').forEach(button => {
                button.addEventListener('click', () => {
                    const action = button.dataset.action;
                    const number = button.dataset.number;

                    if (number !== undefined) {
                        inputNumber(number);
                    } else if (action) {
                        handleAction(action);
                    }

                    updateDisplay();
                });
            });

            // Add keyboard support
            document.addEventListener('keydown', handleKeyboardInput);

            // Add display activation on focus
            display.addEventListener('mousedown', () => {
                display.classList.add('active');
                setTimeout(() => display.classList.remove('active'), 500);
            });

            // Initial display update
            updateDisplay();
        }

        // Theme functionality
        function toggleTheme() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('crimsonCalcTheme', newTheme);
            updateThemeToggle(newTheme);
        }

        function updateThemeToggle(theme) {
            themeToggle.textContent = theme === 'dark' ? '🌙' : '🩸';
        }

        // Calculator logic
        function inputNumber(number) {
            if (currentOperand === '0' || resetScreen || currentOperand === 'Error') {
                currentOperand = number;
                resetScreen = false;
            } else {
                currentOperand += number;
            }
        }

        function inputDecimal() {
            if (resetScreen || currentOperand === 'Error') {
                currentOperand = '0.';
                resetScreen = false;
                return;
            }

            if (!currentOperand.includes('.')) {
                currentOperand += '.';
            }
        }

        function handleAction(action) {
            switch (action) {
                case 'clear':
                    clearCalculator();
                    break;
                case 'backspace':
                    backspace();
                    break;
                case 'percentage':
                    calculatePercentage();
                    break;
                case 'signToggle':
                    toggleSign();
                    break;
                case 'decimal':
                    inputDecimal();
                    break;
                case 'add':
                case 'subtract':
                case 'multiply':
                case 'divide':
                    setOperation(action);
                    break;
                case 'calculate':
                    calculate();
                    break;
            }
        }

        function clearCalculator() {
            currentOperand = '0';
            previousOperand = '';
            operation = null;
            expression = '';
        }

        function backspace() {
            if (currentOperand.length === 1 || currentOperand === 'Error') {
                currentOperand = '0';
            } else {
                currentOperand = currentOperand.slice(0, -1);
            }
        }

        function calculatePercentage() {
            if (currentOperand === 'Error') return;
            currentOperand = String(parseFloat(currentOperand) / 100);
        }

        function toggleSign() {
            if (currentOperand === 'Error') return;

            if (currentOperand.startsWith('-')) {
                currentOperand = currentOperand.slice(1);
            } else {
                currentOperand = '-' + currentOperand;
            }
        }

        function setOperation(newOperation) {
            if (currentOperand === 'Error') return;

            if (operation !== null && !resetScreen) {
                calculate();
            }

            operation = newOperation;
            previousOperand = currentOperand;
            resetScreen = true;
        }

        function calculate() {
            if (currentOperand === 'Error' || operation === null) return;

            let computation;
            const prev = parseFloat(previousOperand);
            const current = parseFloat(currentOperand);

            if (isNaN(prev) || isNaN(current)) return;

            switch (operation) {
                case 'add':
                    computation = prev + current;
                    break;
                case 'subtract':
                    computation = prev - current;
                    break;
                case 'multiply':
                    computation = prev * current;
                    break;
                case 'divide':
                    if (current === 0) {
                        computation = 'Error';
                    } else {
                        computation = prev / current;
                    }
                    break;
                default:
                    return;
            }

            // Handle division by zero
            if (computation === 'Error') {
                currentOperand = 'Error';
                previousOperand = '';
                operation = null;
                resetScreen = true;
                return;
            }

            // Format number to avoid long decimals
            if (Number.isInteger(computation)) {
                currentOperand = String(computation);
            } else {
                currentOperand = String(parseFloat(computation.toFixed(10)));
            }

            operation = null;
            previousOperand = '';
            resetScreen = true;
        }

        function updateDisplay() {
            currentOperandElement.textContent = currentOperand;

            if (operation) {
                const operatorSymbols = {
                    'add': '+',
                    'subtract': '−',
                    'multiply': '×',
                    'divide': '÷'
                };

                previousOperandElement.textContent = `${previousOperand} ${operatorSymbols[operation]}`;
            } else {
                previousOperandElement.textContent = previousOperand;
            }
        }

        // Keyboard support
        function handleKeyboardInput(e) {
            if (e.key >= '0' && e.key <= '9') {
                inputNumber(e.key);
            } else if (e.key === '.') {
                inputDecimal();
            } else if (e.key === '+' || e.key === '-') {
                setOperation(e.key === '+' ? 'add' : 'subtract');
            } else if (e.key === '*' || e.key === 'x') {
                setOperation('multiply');
            } else if (e.key === '/') {
                setOperation('divide');
            } else if (e.key === 'Enter' || e.key === '=') {
                e.preventDefault();
                calculate();
            } else if (e.key === 'Escape' || e.key === 'Delete') {
                clearCalculator();
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                backspace();
            } else if (e.key === '%') {
                calculatePercentage();
            } else if (e.key === '_' || e.key === 's') {
                toggleSign();
            }

            updateDisplay();

            // Visual feedback for key press
            display.classList.add('active');
            setTimeout(() => display.classList.remove('active'), 200);
        }

        // Event listeners
        themeToggle.addEventListener('click', toggleTheme);

        // Initialize calculator when DOM is loaded
        document.addEventListener('DOMContentLoaded', initCalculator);

        /*
        Test Cases:
        
        7 + 3 = 10
        15 - 8 = 7
        6 × 4 = 24
        20 ÷ 5 = 4
        10 ÷ 0 = Error
        50% = 0.5
        -5 + 3 = -2
        */