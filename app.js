// DOM Elements
const screens = {
  region: document.getElementById('region-screen'),
  quiz: document.getElementById('quiz-screen'),
  result: document.getElementById('result-screen')
};

const regionsContainer = document.getElementById('regions-container');
const btnBack = document.getElementById('btn-back');

// Quiz Elements
const quizRegionName = document.getElementById('quiz-region-name');
const quizCounter = document.getElementById('quiz-counter');
const quizTotalCount = document.getElementById('quiz-total-count');
const pokemonImage = document.getElementById('pokemon-image');
const imageWrapper = document.querySelector('.pokemon-image-wrapper');
const answerInput = document.getElementById('answer-input');
const answerForm = document.getElementById('answer-form');
const btnSubmit = document.getElementById('btn-submit');
const btnSkip = document.getElementById('btn-skip');
const btnNext = document.getElementById('btn-next');
const feedbackOverlay = document.getElementById('feedback-overlay');
const feedbackText = document.getElementById('feedback-text');
const correctAnswerDisplay = document.getElementById('correct-answer-display');

// Result Elements
const finalScore = document.getElementById('final-score');
const totalScore = document.getElementById('total-score');
const resultMessage = document.getElementById('result-message');
const btnRetry = document.getElementById('btn-retry');
const btnHome = document.getElementById('btn-home');
const historySection = document.getElementById('history-section');
const historyList = document.getElementById('history-list');

// State
let currentRegion = null;
let quizList = [];
let currentIndex = 0;
let score = 0;
let isAnswered = false;
let answerHistory = [];

// --- Utility Functions ---

function toKatakana(str) {
  return str.replace(/[\u3041-\u3096]/g, function(match) {
    var chr = match.charCodeAt(0) + 0x60;
    return String.fromCharCode(chr);
  });
}

function normalizeName(str) {
  if (!str) return '';
  let normalized = str.trim();
  normalized = toKatakana(normalized);
  normalized = normalized.replace(/\s+/g, '');
  return normalized;
}

function shuffleArray(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

function showScreen(screenName) {
  Object.values(screens).forEach(screen => {
    screen.classList.remove('active');
  });
  screens[screenName].classList.add('active');
}

// --- Local Storage Ranking ---

function getScores() {
  const data = localStorage.getItem('pokemon_quiz_scores');
  return data ? JSON.parse(data) : {};
}

function saveScore(regionId, currentScore, isPerfect) {
  const scores = getScores();
  if (!scores[regionId]) {
    scores[regionId] = { highScore: 0, perfectCount: 0 };
  }
  
  if (currentScore > scores[regionId].highScore) {
    scores[regionId].highScore = currentScore;
  }
  
  if (isPerfect) {
    scores[regionId].perfectCount = (scores[regionId].perfectCount || 0) + 1;
  }
  
  localStorage.setItem('pokemon_quiz_scores', JSON.stringify(scores));
}

// --- Initialization ---

function init() {
  renderRegionCards();
  
  btnBack.addEventListener('click', () => showScreen('region'));
  btnHome.addEventListener('click', () => {
    renderRegionCards();
    showScreen('region');
  });
  btnRetry.addEventListener('click', () => startQuiz(currentRegion));
  
  answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isAnswered) {
      nextQuestion();
    } else {
      checkAnswer();
    }
  });

  btnSkip.addEventListener('click', skipQuestion);
  btnNext.addEventListener('click', nextQuestion);
}

// Render region selection cards
function renderRegionCards() {
  regionsContainer.innerHTML = '';
  const scores = getScores();
  
  POKEMON_REGIONS.forEach(region => {
    const card = document.createElement('div');
    card.className = 'region-card';
    
    // Get the dynamic image of the very first pokemon in this region
    const firstPokemon = POKEMON_DATA.find(p => p.id === region.start);
    const imageUrl = firstPokemon ? firstPokemon.image : region.image;
    
    const count = POKEMON_DATA.filter(p => p.id >= region.start && p.id <= region.end).length;
    const regionScore = scores[region.id] || { highScore: 0, perfectCount: 0 };
    
    let rankingHtml = '';
    if (regionScore.highScore > 0) {
      rankingHtml = `
        <div class="region-ranking">
          <span>最高得点: <span class="ranking-score">${regionScore.highScore}</span> / ${count}問</span>
          ${regionScore.perfectCount > 0 ? `<span class="ranking-perfect">パーフェクト達成: ${regionScore.perfectCount}回</span>` : ''}
        </div>
      `;
    }
    
    card.innerHTML = `
      <img src="${imageUrl}" alt="${region.name}地方" class="region-image">
      <h2>${region.name}地方</h2>
      <p>全${count}匹</p>
      ${rankingHtml}
    `;
    
    card.addEventListener('click', () => startQuiz(region));
    regionsContainer.appendChild(card);
  });
}

// --- Quiz Logic ---

function startQuiz(region) {
  currentRegion = region;
  
  const regionPokemon = POKEMON_DATA.filter(p => p.id >= region.start && p.id <= region.end);
  quizList = shuffleArray(regionPokemon);
  
  currentIndex = 0;
  score = 0;
  answerHistory = [];
  
  quizRegionName.textContent = region.name + '地方';
  quizTotalCount.textContent = quizList.length;
  
  showScreen('quiz');
  loadQuestion();
}

function loadQuestion() {
  isAnswered = false;
  const currentPokemon = quizList[currentIndex];
  
  quizCounter.textContent = `正解数: ${score} / ${currentIndex + 1}問目`;
  
  pokemonImage.src = currentPokemon.image;
  imageWrapper.classList.remove('silhouette'); 
  
  answerInput.value = '';
  answerInput.disabled = false;
  answerInput.focus();
  
  btnSubmit.classList.remove('hidden');
  btnSkip.classList.remove('hidden');
  btnNext.classList.add('hidden');
  
  feedbackOverlay.classList.add('hidden');
  feedbackOverlay.classList.remove('feedback-correct', 'feedback-wrong');
  correctAnswerDisplay.classList.add('hidden');
}

function checkAnswer() {
  const userInput = answerInput.value;
  if (!userInput.trim()) return; 
  
  const currentPokemon = quizList[currentIndex];
  
  const normalizedInput = normalizeName(userInput);
  const normalizedActual = normalizeName(currentPokemon.name);
  
  if (normalizedInput === normalizedActual) {
    handleCorrectAnswer(currentPokemon, userInput);
  } else {
    handleWrongAnswer(currentPokemon, userInput, false);
  }
}

function skipQuestion() {
  const currentPokemon = quizList[currentIndex];
  handleWrongAnswer(currentPokemon, "（スキップ）", true);
}

function handleCorrectAnswer(pokemon, userInput) {
  isAnswered = true;
  score++;
  
  answerHistory.push({
    pokemon: pokemon,
    userInput: userInput,
    isCorrect: true,
    isSkip: false
  });
  
  answerInput.disabled = true;
  
  showFeedback('正解！', 'feedback-correct');
  
  correctAnswerDisplay.textContent = pokemon.name;
  correctAnswerDisplay.classList.remove('hidden');
  correctAnswerDisplay.style.color = 'var(--correct-color)';
  
  btnSubmit.classList.add('hidden');
  btnSkip.classList.add('hidden');
  btnNext.classList.remove('hidden');
  btnNext.focus();
}

function handleWrongAnswer(pokemon, userInput, isSkip = false) {
  isAnswered = true;
  
  answerHistory.push({
    pokemon: pokemon,
    userInput: userInput,
    isCorrect: false,
    isSkip: isSkip
  });
  
  answerInput.disabled = true;
  
  if (isSkip) {
    showFeedback('スキップ', 'feedback-wrong');
  } else {
    showFeedback('ざんねん...', 'feedback-wrong');
  }
  
  correctAnswerDisplay.textContent = `正解は「${pokemon.name}」`;
  correctAnswerDisplay.classList.remove('hidden');
  correctAnswerDisplay.style.color = 'var(--wrong-color)';
  
  btnSubmit.classList.add('hidden');
  btnSkip.classList.add('hidden');
  btnNext.classList.remove('hidden');
  btnNext.focus();
}

function showFeedback(text, className) {
  feedbackText.textContent = text;
  feedbackOverlay.className = `feedback-overlay ${className}`;
  
  feedbackOverlay.style.animation = 'none';
  feedbackOverlay.offsetHeight; 
  feedbackOverlay.style.animation = null; 
}

function nextQuestion() {
  currentIndex++;
  
  if (currentIndex >= quizList.length) {
    showResults();
  } else {
    loadQuestion();
  }
}

// --- Result & History ---

function showResults() {
  showScreen('result');
  
  finalScore.textContent = score;
  totalScore.textContent = quizList.length;
  
  const isPerfect = score === quizList.length;
  const percentage = score / quizList.length;
  
  if (isPerfect) {
    resultMessage.textContent = 'パーフェクト！きみはポケモンマスターだ！';
    resultMessage.style.color = '#FFD700';
  } else if (percentage >= 0.9) {
    resultMessage.textContent = '合格！すばらしい知識だ！';
    resultMessage.style.color = 'var(--correct-color)';
  } else if (percentage >= 0.5) {
    resultMessage.textContent = 'よくがんばった！まだまだ知らないポケモンがいるみたいだね。';
    resultMessage.style.color = 'var(--text-main)';
  } else {
    resultMessage.textContent = 'もっとポケモンずかんをよんで勉強しよう！';
    resultMessage.style.color = 'var(--text-muted)';
  }
  
  // Save Ranking
  saveScore(currentRegion.id, score, isPerfect);
  
  // Render History
  renderHistory();
}

function renderHistory() {
  historySection.classList.remove('hidden');
  historyList.innerHTML = '';
  
  answerHistory.forEach(item => {
    const el = document.createElement('div');
    el.className = `history-item ${item.isCorrect ? 'correct' : 'wrong'}`;
    
    el.innerHTML = `
      <img src="${item.pokemon.image}" class="history-img" alt="${item.pokemon.name}">
      <div class="history-details">
        <span class="history-correct-name">${item.pokemon.name}</span>
        <span class="history-user-input">あなたの回答: ${item.userInput}</span>
      </div>
      <div class="history-status">${item.isCorrect ? '〇' : '×'}</div>
    `;
    
    historyList.appendChild(el);
  });
}

// Start app
document.addEventListener('DOMContentLoaded', init);
