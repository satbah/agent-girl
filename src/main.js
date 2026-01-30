// Character state management
const expressions = ['idle', 'happy', 'surprised', 'love', 'sleepy'];
let currentExpression = 0;
let speechTimeout = null;

// Speech lines for each expression
const speechLines = {
  idle: ['Hi there!', 'Nice day~', '*hums*'],
  happy: ['Yay!', 'So happy!', 'Hehe~'],
  surprised: ['Oh!', 'Wow!', 'What?!'],
  love: ['<3', 'Love you!', 'Kyaa~'],
  sleepy: ['*yawn*', 'Zzz...', 'Sleepy...']
};

// DOM Elements
const character = document.getElementById('character');
const speechBubble = document.getElementById('speech-bubble');
const speechText = document.getElementById('speech-text');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setExpression('idle');

  // Double-click to change expression
  character.addEventListener('dblclick', handleClick);

  // Single click/drag to move window
  document.body.addEventListener('mousedown', (e) => {
    // Use Tauri's drag API
    if (window.__TAURI__ && window.__TAURI__.window) {
      window.__TAURI__.window.getCurrentWindow().startDragging();
    }
  });

  // Prevent context menu
  character.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });
});

// Handle character double-click
function handleClick(e) {
  e.preventDefault();
  e.stopPropagation();

  // Cycle to next expression
  currentExpression = (currentExpression + 1) % expressions.length;
  const newExpression = expressions[currentExpression];

  setExpression(newExpression);
  showSpeech(newExpression);

  // Add a little bounce effect
  character.style.transform = 'scale(0.95)';
  setTimeout(() => {
    character.style.transform = '';
  }, 100);
}

// Set character expression
function setExpression(expression) {
  expressions.forEach(exp => character.classList.remove(exp));
  character.classList.add(expression);
}

// Show speech bubble with random line
function showSpeech(expression) {
  if (speechTimeout) {
    clearTimeout(speechTimeout);
  }

  const lines = speechLines[expression];
  const line = lines[Math.floor(Math.random() * lines.length)];

  speechText.textContent = line;
  speechBubble.classList.remove('hidden');

  speechTimeout = setTimeout(() => {
    speechBubble.classList.add('hidden');
  }, 2000);
}

// Auto-blink occasionally
setInterval(() => {
  if (Math.random() > 0.7) {
    const eyes = document.querySelectorAll('.eye');
    eyes.forEach(eye => {
      eye.style.transform = 'scaleY(0.1)';
      setTimeout(() => {
        eye.style.transform = '';
      }, 100);
    });
  }
}, 3000);

// Random idle animations
setInterval(() => {
  if (currentExpression === 0 && Math.random() > 0.8) {
    const randomExp = expressions[Math.floor(Math.random() * (expressions.length - 1)) + 1];
    setExpression(randomExp);
    showSpeech(randomExp);

    setTimeout(() => {
      if (expressions[currentExpression] === 'idle') {
        setExpression('idle');
      }
    }, 3000);
  }
}, 10000);

// Debug: Check if Tauri API is available
console.log('Tauri available:', !!window.__TAURI__);
if (window.__TAURI__) {
  console.log('Tauri window:', !!window.__TAURI__.window);
}
