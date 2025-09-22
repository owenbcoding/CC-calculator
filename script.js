/* Calculator logic with keyboard support and subtle key glow feedback */
(function() {
  const displayEl = document.getElementById('display');
  const historyEl = document.getElementById('history');
  const keysEl = document.querySelector('.keys');

  /** Calculator state */
  let currentInput = '0';
  let previousValue = null;
  let activeOperator = null; // '+', '-', '*', '/'
  let justEvaluated = false;

  function updateDisplay() {
    displayEl.textContent = formatNumber(currentInput);
    historyEl.textContent = buildHistoryText();
  }

  function buildHistoryText() {
    if (previousValue !== null && activeOperator) {
      return `${formatNumber(String(previousValue))} ${symbolForOperator(activeOperator)}`;
    }
    return '';
  }

  function symbolForOperator(op) {
    switch (op) {
      case '/': return '÷';
      case '*': return '×';
      case '-': return '−';
      case '+': return '+';
      default: return op || '';
    }
  }

  function inputDigit(d) {
    if (justEvaluated) {
      currentInput = '0';
      justEvaluated = false;
    }
    if (currentInput === '0') {
      currentInput = d;
    } else {
      currentInput += d;
    }
  }

  function inputDecimal() {
    if (justEvaluated) {
      currentInput = '0';
      justEvaluated = false;
    }
    if (!currentInput.includes('.')) {
      currentInput += '.';
    }
  }

  function clearAll() {
    currentInput = '0';
    previousValue = null;
    activeOperator = null;
    justEvaluated = false;
  }

  function deleteOne() {
    if (justEvaluated) {
      // After equals, DEL behaves like AC of current input
      currentInput = '0';
      justEvaluated = false;
      return;
    }
    if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
  }

  function toggleSign() {
    if (currentInput === '0') return;
    if (currentInput.startsWith('-')) {
      currentInput = currentInput.slice(1);
    } else {
      currentInput = '-' + currentInput;
    }
  }

  function percent() {
    const value = parseFloat(currentInput);
    if (!isFinite(value)) return;
    // If there is an active operator and previous value, percent acts relative
    if (previousValue !== null && activeOperator && (activeOperator === '+' || activeOperator === '-')) {
      currentInput = String((previousValue * value) / 100);
    } else {
      currentInput = String(value / 100);
    }
  }

  function setOperator(op) {
    const inputValue = parseFloat(currentInput);
    if (previousValue === null) {
      previousValue = inputValue;
    } else if (!justEvaluated && activeOperator) {
      previousValue = evaluate(previousValue, inputValue, activeOperator);
    }
    activeOperator = op;
    currentInput = '0';
    justEvaluated = false;
  }

  function equals() {
    if (activeOperator === null || previousValue === null) return;
    const inputValue = parseFloat(currentInput);
    const result = evaluate(previousValue, inputValue, activeOperator);
    currentInput = String(result);
    previousValue = null;
    activeOperator = null;
    justEvaluated = true;
  }

  function evaluate(a, b, op) {
    let result;
    switch (op) {
      case '+': result = a + b; break;
      case '-': result = a - b; break;
      case '*': result = a * b; break;
      case '/': result = b === 0 ? NaN : a / b; break;
      default: result = b; break;
    }
    // Avoid floating point noise
    return Number.isFinite(result) ? Number(parseFloat(result.toFixed(12))) : result;
  }

  function formatNumber(str) {
    if (str === 'NaN' || str === 'Infinity' || str === '-Infinity') return str;
    const num = Number(str);
    if (!Number.isFinite(num)) return str;
    const [intPart, decPart = ''] = String(str).split('.');
    const sign = intPart.startsWith('-') ? '-' : '';
    const digits = sign ? intPart.slice(1) : intPart;
    const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart ? `${sign}${withCommas}.${decPart}` : `${sign}${withCommas}`;
  }

  function handleButtonClick(target) {
    const value = target.getAttribute('data-value');
    const action = target.getAttribute('data-action');
    if (value !== null) {
      if (value === '.') inputDecimal(); else inputDigit(value);
      flashKey(target);
      updateDisplay();
      return;
    }
    if (!action) return;
    switch (action) {
      case 'clear':
        clearAll();
        break;
      case 'delete':
        deleteOne();
        break;
      case 'percent':
        percent();
        break;
      case 'sign':
        toggleSign();
        break;
      case 'operator':
        setOperator(target.getAttribute('data-operator'));
        break;
      case 'equals':
        equals();
        break;
    }
    flashKey(target);
    updateDisplay();
  }

  function flashKey(btn) {
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 90);
  }

  // Mouse / touch
  keysEl.addEventListener('click', (e) => {
    const target = e.target.closest('button.key');
    if (!target) return;
    handleButtonClick(target);
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const { key } = e;
    const isNumber = /[0-9]/.test(key);
    if (isNumber) {
      inputDigit(key);
      highlightKey(`[data-value="${key}"]`);
      updateDisplay();
      return;
    }
    switch (key) {
      case '.':
        inputDecimal();
        highlightKey('[data-value="."]');
        updateDisplay();
        break;
      case '+': case '-': case '*': case '/':
        setOperator(key);
        highlightKey(`.key-op[data-operator="${key}"]`);
        updateDisplay();
        break;
      case 'Enter': case '=':
        equals();
        highlightKey('[data-action="equals"]');
        updateDisplay();
        break;
      case 'Escape':
        clearAll();
        highlightKey('[data-action="clear"]');
        updateDisplay();
        break;
      case 'Backspace':
        deleteOne();
        highlightKey('[data-action="delete"]');
        updateDisplay();
        break;
      case '%':
        percent();
        highlightKey('[data-action="percent"]');
        updateDisplay();
        break;
      case '_': case '~': // unlikely, but ignore
        break;
    }
  });

  function highlightKey(selector) {
    const btn = document.querySelector(selector);
    if (btn) flashKey(btn);
  }

  updateDisplay();
})();


