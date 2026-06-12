// script.js — 5 suggestion boxes + instant feedback

// DOM elements
const wordDisplay = document.getElementById('wordDisplay');
const suggestionBoxes = document.getElementById('suggestionBoxes');
const keyboardDiv = document.getElementById('keyboard');
const clearBtn = document.getElementById('clearBtn');
const spaceBtn = document.getElementById('spaceBtn');
const backspaceBtn = document.getElementById('backspaceBtn');

// app state
let currentText = '';
let currentWordStart = 0;
let wordsReady = false;

// ---- helper: find current word being typed ----
function getCurrentWord() {
    let text = currentText;
    let i = text.length - 1;
    while (i >= 0 && text[i] !== ' ') {
        i--;
    }
    currentWordStart = i + 1;
    return text.slice(currentWordStart);
}

// ---- update UI with 5 suggestion boxes ----
function refreshUI() {
    // Update text display
    wordDisplay.innerText = currentText === '' ? ' ' : currentText;

    const currentWord = getCurrentWord();
    let suggestions = [];
    
    // Get suggestions instantly
    if (wordsReady && currentWord.length > 0) {
        suggestions = getTop5Suggestions(currentWord);
    }

    // Get all suggestion buttons (dynamically created)
    const suggestionBtns = document.querySelectorAll('.suggestion');
    
    // Update each button
    for (let i = 0; i < suggestionBtns.length; i++) {
        const word = suggestions[i] || '';
        if (word) {
            suggestionBtns[i].innerText = word;
            suggestionBtns[i].dataset.suggestion = word;
            suggestionBtns[i].disabled = false;
        } else {
            suggestionBtns[i].innerText = '—';
            suggestionBtns[i].dataset.suggestion = '';
            suggestionBtns[i].disabled = false;
        }
    }
}

// ---- apply suggestion to current word ----
function applySuggestion(word) {
    if (!word || word === '—') return;
    const before = currentText.slice(0, currentWordStart);
    const after = currentText.slice(currentWordStart + getCurrentWord().length);
    currentText = before + word + after;
    refreshUI();
}

// ---- add character ----
function addCharacter(char) {
    currentText += char;
    refreshUI();
}

// ---- add space ----
function addSpace() {
    if (currentText.length === 0) return;
    const lastChar = currentText[currentText.length - 1];
    if (lastChar !== ' ') {
        currentText += ' ';
    }
    refreshUI();
}

// ---- delete last character ----
function deleteLast() {
    if (currentText.length > 0) {
        currentText = currentText.slice(0, -1);
        refreshUI();
    }
}

// ---- clear everything ----
function clearAll() {
    currentText = '';
    refreshUI();
}

// ---- build keyboard UI ----
function buildKeyboard() {
    const rows = [
        ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
        ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
        ['z', 'x', 'c', 'v', 'b', 'n', 'm']
    ];
    keyboardDiv.innerHTML = '';
    for (let row of rows) {
        for (let letter of row) {
            const key = document.createElement('button');
            key.innerText = letter;
            key.classList.add('key');
            key.addEventListener('click', (e) => {
                e.preventDefault();
                addCharacter(letter);
            });
            keyboardDiv.appendChild(key);
        }
    }
}

// ---- build 5 suggestion boxes ----
function buildSuggestionBoxes() {
    suggestionBoxes.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const btn = document.createElement('button');
        btn.classList.add('suggestion');
        btn.setAttribute('data-suggestion', '');
        btn.innerText = '—';
        btn.addEventListener('click', (e) => {
            const word = btn.dataset.suggestion;
            if (word && word !== '—') {
                applySuggestion(word);
            }
        });
        suggestionBoxes.appendChild(btn);
    }
}

// ---- event listeners ----
clearBtn.addEventListener('click', () => clearAll());
spaceBtn.addEventListener('click', () => addSpace());
backspaceBtn.addEventListener('click', () => deleteLast());

// ---- physical keyboard support ----
window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key.length === 1 && /[a-zA-Z]/i.test(key)) {
        e.preventDefault();
        addCharacter(key.toLowerCase());
    } else if (key === ' ') {
        e.preventDefault();
        addSpace();
    } else if (key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    } else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
    }
});

// ---- listen for words loaded event ----
window.addEventListener('wordsLoaded', () => {
    wordsReady = true;
    console.log('🎉 5-suggestion mode active — type anything!');
    refreshUI();
});

// ---- initialization ----
function init() {
    buildSuggestionBoxes();  // Create 5 boxes first
    buildKeyboard();
    clearAll();
}

init();