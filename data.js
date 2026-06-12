// data.js — FULL English word list + FUZZY SEARCH

class TrieNode {
    constructor() {
        this.children = new Map();
        this.isWord = false;
        this.frequency = 0;
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
        this.isReady = false;
        this.wordCount = 0;
        this.allWords = []; // Store all words for fuzzy search
    }

    insert(word, frequency = 1) {
        let node = this.root;
        for (let ch of word) {
            if (!node.children.has(ch)) {
                node.children.set(ch, new TrieNode());
            }
            node = node.children.get(ch);
        }
        if (!node.isWord) {
            node.isWord = true;
            this.wordCount++;
            this.allWords.push(word);
        }
        node.frequency = Math.max(node.frequency, frequency);
    }

    findWordsStartingWith(prefix, limit = 20) {
        if (!this.isReady || !prefix) return [];
        
        let node = this.root;
        for (let ch of prefix) {
            if (!node.children.has(ch)) return [];
            node = node.children.get(ch);
        }
        
        const results = [];
        const stack = [{ node, word: prefix }];
        
        while (stack.length > 0 && results.length < limit) {
            const { node: currentNode, word: currentWord } = stack.pop();
            
            if (currentNode.isWord) {
                results.push(currentWord);
            }
            
            for (let [ch, childNode] of currentNode.children) {
                stack.push({ node: childNode, word: currentWord + ch });
            }
        }
        
        return results;
    }

    getAllWordsStartingWith(prefix, limit = 200) {
        if (!this.isReady || !prefix || prefix.length < 2) return [];
        
        let node = this.root;
        for (let ch of prefix) {
            if (!node.children.has(ch)) return [];
            node = node.children.get(ch);
        }
        
        const results = [];
        const stack = [{ node, word: prefix }];
        
        while (stack.length > 0 && results.length < limit) {
            const { node: currentNode, word: currentWord } = stack.pop();
            
            if (currentNode.isWord) {
                results.push(currentWord);
            }
            
            for (let [ch, childNode] of currentNode.children) {
                stack.push({ node: childNode, word: currentWord + ch });
            }
        }
        
        return results;
    }
}

// ----- LEVENSHTEIN DISTANCE (fuzzy matching) -----
function levenshteinDistance(a, b) {
    const matrix = [];
    
    // If either string is empty, return length of the other
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    
    // Initialize first row and column
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }
    
    // Fill the matrix
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            const cost = a[j - 1] === b[i - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,      // deletion
                matrix[i][j - 1] + 1,      // insertion
                matrix[i - 1][j - 1] + cost // substitution
            );
        }
    }
    
    return matrix[b.length][a.length];
}

// ----- COMMON TYPO CORRECTIONS (instant lookup) -----
const commonTypos = {
    "teh": "the",
    "recieve": "receive",
    "seperate": "separate",
    "wrod": "word",
    "helo": "hello",
    "appple": "apple",
    "keybord": "keyboard",
    "sugestion": "suggestion",
    "fuction": "function",
    "exmaple": "example",
    "langauge": "language",
    "proejct": "project",
    "developement": "development",
    "beautifull": "beautiful",
    "comuter": "computer",
    "internet": "internet",
    "mornning": "morning",
    "yesturday": "yesterday",
    "tommorow": "tomorrow",
    "thier": "their",
    "definately": "definitely",
    "accomodate": "accommodate",
    "occured": "occurred",
    "untill": "until",
    "becuase": "because"
};

const trie = new Trie();

const commonWordsMap = {
    'a': 10, 'an': 10, 'and': 10, 'the': 10, 'be': 10, 'to': 10, 'of': 10,
    'in': 10, 'that': 10, 'have': 10, 'i': 10, 'it': 10, 'for': 10, 'not': 10,
    'on': 10, 'with': 10, 'he': 10, 'as': 10, 'you': 10, 'do': 10, 'at': 10,
    'this': 10, 'but': 10, 'his': 10, 'by': 10, 'from': 10, 'they': 10,
    'we': 10, 'say': 10, 'her': 10, 'she': 10, 'or': 10, 'will': 10, 'my': 10,
    'one': 10, 'all': 10, 'would': 10, 'there': 10, 'their': 10, 'what': 10,
    'so': 10, 'up': 10, 'out': 10, 'if': 10, 'about': 10, 'who': 10, 'get': 10,
    'which': 10, 'go': 10, 'me': 10, 'is': 10, 'was': 10, 'are': 10, 'were': 10,
    'been': 10, 'has': 10, 'had': 10, 'can': 10, 'could': 10, 'would': 10,
    'should': 10, 'might': 10, 'must': 10, 'keyboard': 8, 'suggestion': 8,
    'project': 8, 'word': 8, 'type': 8, 'text': 8, 'input': 8, 'button': 8,
    'click': 8, 'space': 8, 'delete': 8, 'clear': 8, 'backspace': 8
};

console.log('📚 Loading FULL English word list (370k+ words) with FUZZY SEARCH...');

const WORD_LIST_URL = 'https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json';

fetch(WORD_LIST_URL)
    .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
    })
    .then(wordDict => {
        const startTime = performance.now();
        const words = Object.keys(wordDict);
        
        for (let word of words) {
            if (word && word.length >= 1) {
                const freq = commonWordsMap[word.toLowerCase()] || 1;
                trie.insert(word.toLowerCase(), freq);
            }
        }
        
        const endTime = performance.now();
        trie.isReady = true;
        
        console.log(`✅ Loaded ${trie.wordCount.toLocaleString()} words in ${(endTime - startTime).toFixed(0)}ms`);
        console.log(`🔍 Fuzzy search enabled — typos like "helo" → "hello" will work`);
        
        window.dispatchEvent(new Event('wordsLoaded'));
    })
    .catch(error => {
        console.error('❌ Failed to load word list:', error);
        
        const fallbackWords = [
            'a', 'an', 'and', 'the', 'be', 'to', 'of', 'in', 'it', 'is', 'was', 'he', 'she',
            'they', 'we', 'you', 'are', 'were', 'been', 'has', 'had', 'can', 'could',
            'apple', 'application', 'approach', 'beautiful', 'computer', 'development',
            'example', 'function', 'keyboard', 'language', 'project', 'suggestion',
            'hello', 'world', 'word', 'type', 'text', 'space', 'delete', 'clear'
        ];
        for (let word of fallbackWords) {
            trie.insert(word, 5);
        }
        trie.isReady = true;
        window.dispatchEvent(new Event('wordsLoaded'));
    });

// ----- MAIN SUGGESTION FUNCTION WITH FUZZY SEARCH -----
function getTop5Suggestions(prefix) {
    if (!prefix || prefix.length === 0 || !trie.isReady) return [];
    
    const lowerPrefix = prefix.toLowerCase();
    
    // Check common typos first (instant)
    if (commonTypos[lowerPrefix]) {
        const corrected = commonTypos[lowerPrefix];
        return [corrected, ...trie.findWordsStartingWith(corrected.slice(0, 2), 4)];
    }
    
    // Try exact prefix match
    let exactMatches = trie.findWordsStartingWith(lowerPrefix, 5);
    if (exactMatches.length > 0) {
        return exactMatches;
    }
    
    // No exact match — fuzzy search
    console.log(`🔍 No exact match for "${prefix}" — running fuzzy search...`);
    
    // Get candidates (words starting with first 1-2 letters of the typo)
    const firstChars = lowerPrefix.slice(0, Math.min(2, lowerPrefix.length));
    let candidates = [];
    
    if (firstChars.length >= 1) {
        candidates = trie.getAllWordsStartingWith(firstChars, 150);
    }
    
    // If no candidates, try single letter
    if (candidates.length === 0 && lowerPrefix.length > 0) {
        candidates = trie.getAllWordsStartingWith(lowerPrefix[0], 150);
    }
    
    // Calculate distance for each candidate
    const scored = candidates.map(word => ({
        word: word,
        distance: levenshteinDistance(lowerPrefix, word),
        lengthDiff: Math.abs(word.length - lowerPrefix.length)
    }));
    
    // Filter out words that are too different (distance > 3)
    const filtered = scored.filter(s => s.distance <= 3);
    
    // Sort by distance, then length difference
    filtered.sort((a, b) => {
        if (a.distance !== b.distance) return a.distance - b.distance;
        return a.lengthDiff - b.lengthDiff;
    });
    
    const results = filtered.slice(0, 5).map(s => s.word);
    
    if (results.length > 0) {
        console.log(`✅ Found suggestions: ${results.join(', ')}`);
    }
    
    return results;
}