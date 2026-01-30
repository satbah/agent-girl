// Type declarations for Tauri global API
declare global {
  interface Window {
    __TAURI__?: {
      window: {
        getCurrentWindow: () => {
          startDragging: () => Promise<void>;
        };
      };
    };
  }
}

// Types
type Expression = 'idle' | 'happy' | 'surprised' | 'love' | 'sleepy';

type SpeechLines = {
  readonly [K in Expression]: readonly string[];
};

// Character state management
const expressions: readonly Expression[] = ['idle', 'happy', 'surprised', 'love', 'sleepy'] as const;
let currentExpression = 0;
let speechTimeout: number | null = null;

// Speech lines for each expression
const speechLines: SpeechLines = {
  idle: ['Hi there!', 'Nice day~', '*hums*'],
  happy: ['Yay!', 'So happy!', 'Hehe~'],
  surprised: ['Oh!', 'Wow!', 'What?!'],
  love: ['<3', 'Love you!', 'Kyaa~'],
  sleepy: ['*yawn*', 'Zzz...', 'Sleepy...']
};

// DOM Elements
const character = document.getElementById('character') as HTMLElement;
const speechBubble = document.getElementById('speech-bubble') as HTMLElement;
const speechText = document.getElementById('speech-text') as HTMLElement;

// Initialize
document.addEventListener('DOMContentLoaded', (): void => {
  setExpression('idle');

  // Double-click to change expression
  character.addEventListener('dblclick', handleClick);

  // Allow dragging on character with a delay (so quick clicks still work for double-click)
  let dragTimeout: number | null = null;
  character.addEventListener('mousedown', (): void => {
    dragTimeout = window.setTimeout(async (): Promise<void> => {
      if (window.__TAURI__?.window) {
        try {
          const appWindow = window.__TAURI__.window.getCurrentWindow();
          await appWindow.startDragging();
        } catch (err) {
          console.log('Drag not available:', err);
        }
      }
    }, 150); // Start drag after 150ms hold
  });

  character.addEventListener('mouseup', (): void => {
    if (dragTimeout !== null) {
      clearTimeout(dragTimeout);
      dragTimeout = null;
    }
  });

  // Single click/drag to move window (but not on character - that's for double-click)
  document.body.addEventListener('mousedown', async (e: MouseEvent): Promise<void> => {
    const target = e.target as HTMLElement;
    // Don't start dragging if clicking on the character (allow double-click to work)
    if (character.contains(target)) {
      return;
    }
    if (window.__TAURI__?.window) {
      try {
        const appWindow = window.__TAURI__.window.getCurrentWindow();
        await appWindow.startDragging();
      } catch (err) {
        console.log('Drag not available:', err);
      }
    }
  });

  // Prevent context menu
  character.addEventListener('contextmenu', (e: Event): void => {
    e.preventDefault();
  });
});

// Handle character double-click
function handleClick(e: Event): void {
  e.preventDefault();
  e.stopPropagation();

  // Cycle to next expression
  currentExpression = (currentExpression + 1) % expressions.length;
  const newExpression = expressions[currentExpression];

  setExpression(newExpression);
  showSpeech(newExpression);

  // Add a little bounce effect
  character.style.transform = 'scale(0.95)';
  setTimeout((): void => {
    character.style.transform = '';
  }, 100);
}

// Set character expression
function setExpression(expression: Expression): void {
  expressions.forEach((exp: Expression): void => {
    character.classList.remove(exp);
  });
  character.classList.add(expression);
}

// Show speech bubble with random line
function showSpeech(expression: Expression): void {
  if (speechTimeout !== null) {
    clearTimeout(speechTimeout);
  }

  const lines = speechLines[expression];
  const line = lines[Math.floor(Math.random() * lines.length)];

  speechText.textContent = line;
  speechBubble.classList.remove('hidden');

  speechTimeout = window.setTimeout((): void => {
    speechBubble.classList.add('hidden');
  }, 2000);
}

// Auto-blink occasionally
setInterval((): void => {
  if (Math.random() > 0.7) {
    const eyes = document.querySelectorAll<HTMLElement>('.eye');
    eyes.forEach((eye: HTMLElement): void => {
      eye.style.transform = 'scaleY(0.1)';
      setTimeout((): void => {
        eye.style.transform = '';
      }, 100);
    });
  }
}, 3000);

// Random idle animations
setInterval((): void => {
  if (currentExpression === 0 && Math.random() > 0.8) {
    const randomExp = expressions[Math.floor(Math.random() * (expressions.length - 1)) + 1];
    setExpression(randomExp);
    showSpeech(randomExp);

    setTimeout((): void => {
      if (expressions[currentExpression] === 'idle') {
        setExpression('idle');
      }
    }, 3000);
  }
}, 10000);

export {};
