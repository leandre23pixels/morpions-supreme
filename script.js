const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const startGameBtn = document.getElementById("startGameBtn");
const backHomeBtn = document.getElementById("backHomeBtn");
const resetBoardBtn = document.getElementById("resetBoardBtn");
const resetScoresBtn = document.getElementById("resetScoresBtn");

const modeButtons = document.querySelectorAll("[data-mode]");
const levelButtons = document.querySelectorAll("[data-level]");
const starterButtons = document.querySelectorAll("[data-starter]");
const levelGroup = document.getElementById("levelGroup");

const cells = Array.from(document.querySelectorAll(".cell"));
const currentPlayerDisplay = document.getElementById("currentPlayer");
const roundStateDisplay = document.getElementById("roundState");
const scoreXDisplay = document.getElementById("scoreX");
const scoreODisplay = document.getElementById("scoreO");
const modeLabel = document.getElementById("modeLabel");
const levelLabel = document.getElementById("levelLabel");
const labelX = document.getElementById("labelX");
const labelO = document.getElementById("labelO");
const message = document.getElementById("message");
const aiHint = document.getElementById("aiHint");
const turnBadge = document.getElementById("turnBadge");
const resultBanner = document.getElementById("resultBanner");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");
const playAgainBtn = document.getElementById("playAgainBtn");
const changeModeBtn = document.getElementById("changeModeBtn");

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

const levelHints = {
  easy: "L'IA facile choisit souvent au hasard et rate beaucoup d'occasions.",
  medium: "L'IA moyenne bloque quelques menaces et tente des coups simples.",
  hard: "L'IA difficile cherche souvent le meilleur coup, mais reste parfois prenable.",
  impossible: "L'IA impossible joue parfaitement avec l'algorithme minimax."
};

const levelLabels = {
  easy: "Facile",
  medium: "Moyen",
  hard: "Difficile",
  impossible: "Impossible"
};

const state = {
  board: Array(9).fill(""),
  currentPlayer: "X",
  gameActive: false,
  gameMode: "ai",
  aiLevel: "easy",
  starter: "X",
  scores: {
    X: 0,
    O: 0
  }
};

function setActiveButton(buttons, value, attribute) {
  buttons.forEach((button) => {
    button.classList.toggle("active", button.dataset[attribute] === value);
  });
}

function updateMenuVisibility() {
  levelGroup.classList.toggle("hidden", state.gameMode !== "ai");
}

function updateLabels() {
  modeLabel.textContent = state.gameMode === "ai" ? "Solo contre IA" : "Duo local";
  levelLabel.textContent = state.gameMode === "ai" ? levelLabels[state.aiLevel] : "Deux joueurs";
  labelX.textContent = "Joueur X";
  labelO.textContent = state.gameMode === "ai" ? "IA" : "Joueur O";
  aiHint.textContent = state.gameMode === "ai"
    ? levelHints[state.aiLevel]
    : "Mode local: deux joueurs se passent la main sur le meme ecran.";
}

function updateScoreDisplay() {
  scoreXDisplay.textContent = state.scores.X;
  scoreODisplay.textContent = state.scores.O;
}

function updateTurnDisplay() {
  currentPlayerDisplay.textContent = state.currentPlayer;
  turnBadge.textContent = `Tour du joueur ${state.currentPlayer}`;
  turnBadge.classList.toggle("x-turn", state.currentPlayer === "X");
  turnBadge.classList.toggle("o-turn", state.currentPlayer === "O");
}

function setRoundState(text) {
  roundStateDisplay.textContent = text;
}

function clearWinHighlight() {
  cells.forEach((cell) => {
    cell.classList.remove("win");
  });
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const value = state.board[index];
    cell.textContent = value;
    cell.disabled = !state.gameActive || value !== "" || isAiTurn();
    cell.classList.remove("x", "o");

    if (value) {
      cell.classList.add(value.toLowerCase());
    }
  });
}

function isAiTurn() {
  return state.gameMode === "ai" && state.gameActive && state.currentPlayer === "O";
}

function checkWinner(board) {
  for (const combination of winningCombinations) {
    const [a, b, c] = combination;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        combination
      };
    }
  }

  if (!board.includes("")) {
    return {
      winner: "draw",
      combination: []
    };
  }

  return null;
}

function highlightWinner(combination) {
  combination.forEach((index) => {
    cells[index].classList.add("win");
  });
}

function setMessage(text) {
  message.textContent = text;
}

function showResultBanner(title, text) {
  resultTitle.textContent = title;
  resultText.textContent = text;
  resultBanner.classList.remove("hidden");
}

function hideResultBanner() {
  resultBanner.classList.add("hidden");
}

function getEmptyIndexes(board) {
  return board
    .map((value, index) => (value === "" ? index : null))
    .filter((value) => value !== null);
}

function randomChoice(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function findImmediateMove(board, player) {
  for (const combination of winningCombinations) {
    const values = combination.map((index) => board[index]);
    const playerCount = values.filter((value) => value === player).length;
    const emptyCount = values.filter((value) => value === "").length;

    if (playerCount === 2 && emptyCount === 1) {
      return combination.find((index) => board[index] === "");
    }
  }

  return null;
}

function evaluateStrategicMove(board) {
  const winMove = findImmediateMove(board, "O");
  if (winMove !== null) {
    return winMove;
  }

  const blockMove = findImmediateMove(board, "X");
  if (blockMove !== null) {
    return blockMove;
  }

  if (board[4] === "") {
    return 4;
  }

  const corners = [0, 2, 6, 8].filter((index) => board[index] === "");
  if (corners.length > 0) {
    return randomChoice(corners);
  }

  const sides = [1, 3, 5, 7].filter((index) => board[index] === "");
  if (sides.length > 0) {
    return randomChoice(sides);
  }

  return randomChoice(getEmptyIndexes(board));
}

function minimax(board, depth, isMaximizing) {
  const result = checkWinner(board);

  if (result) {
    if (result.winner === "O") {
      return 10 - depth;
    }

    if (result.winner === "X") {
      return depth - 10;
    }

    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (const index of getEmptyIndexes(board)) {
      board[index] = "O";
      const score = minimax(board, depth + 1, false);
      board[index] = "";
      bestScore = Math.max(score, bestScore);
    }

    return bestScore;
  }

  let bestScore = Infinity;

  for (const index of getEmptyIndexes(board)) {
    board[index] = "X";
    const score = minimax(board, depth + 1, true);
    board[index] = "";
    bestScore = Math.min(score, bestScore);
  }

  return bestScore;
}

function getBestMove(board) {
  let bestScore = -Infinity;
  let move = null;

  for (const index of getEmptyIndexes(board)) {
    board[index] = "O";
    const score = minimax(board, 0, false);
    board[index] = "";

    if (score > bestScore) {
      bestScore = score;
      move = index;
    }
  }

  return move;
}

function getAiMove() {
  const emptyIndexes = getEmptyIndexes(state.board);

  if (state.aiLevel === "easy") {
    const tacticalMove = Math.random() < 0.3 ? evaluateStrategicMove(state.board) : null;
    return tacticalMove !== null ? tacticalMove : randomChoice(emptyIndexes);
  }

  if (state.aiLevel === "medium") {
    if (Math.random() < 0.65) {
      return evaluateStrategicMove(state.board);
    }

    return randomChoice(emptyIndexes);
  }

  if (state.aiLevel === "hard") {
    if (Math.random() < 0.75) {
      return getBestMove([...state.board]);
    }

    return evaluateStrategicMove(state.board);
  }

  return getBestMove([...state.board]);
}

function endRound(result) {
  state.gameActive = false;
  renderBoard();

  if (result.winner === "draw") {
    setRoundState("Match nul");
    setMessage("Match nul. Relance une manche pour rejouer.");
    showResultBanner("Match nul", "Belle manche. Tu peux relancer tout de suite.");
    return;
  }

  state.scores[result.winner] += 1;
  updateScoreDisplay();
  setRoundState(`Victoire ${result.winner}`);
  highlightWinner(result.combination);

  if (state.gameMode === "ai" && result.winner === "O") {
    setMessage("L'IA gagne cette manche. Tente la revanche.");
    showResultBanner("L'IA gagne", `Niveau ${levelLabels[state.aiLevel]}. Une revanche ?`);
    return;
  }

  setMessage(`Le joueur ${result.winner} gagne la manche.`);
  showResultBanner(`Victoire ${result.winner}`, "Tu peux enchaîner sur une nouvelle manche.");
}

function afterMove() {
  const result = checkWinner(state.board);

  if (result) {
    endRound(result);
    return;
  }

  state.currentPlayer = state.currentPlayer === "X" ? "O" : "X";
  updateTurnDisplay();
  setRoundState("En cours");

  if (isAiTurn()) {
    setMessage(`Tour de l'IA ${levelLabels[state.aiLevel].toLowerCase()}...`);
    renderBoard();
    window.setTimeout(playAiTurn, 450);
    return;
  }

  setMessage(`Au tour du joueur ${state.currentPlayer}.`);
  renderBoard();
}

function placeSymbol(index) {
  if (!state.gameActive || state.board[index] !== "") {
    return;
  }

  state.board[index] = state.currentPlayer;
  clearWinHighlight();
  renderBoard();
  afterMove();
}

function playAiTurn() {
  if (!isAiTurn()) {
    return;
  }

  const move = getAiMove();

  if (move === null || move === undefined) {
    return;
  }

  placeSymbol(move);
}

function resetBoard() {
  state.board = Array(9).fill("");
  state.currentPlayer = state.starter;
  state.gameActive = true;

  hideResultBanner();
  clearWinHighlight();
  updateTurnDisplay();
  setRoundState("En cours");
  renderBoard();

  if (isAiTurn()) {
    setMessage("L'IA commence. Observe son premier coup.");
    window.setTimeout(playAiTurn, 500);
  } else {
    setMessage(`Le joueur ${state.currentPlayer} commence.`);
  }
}

function resetScores() {
  state.scores.X = 0;
  state.scores.O = 0;
  updateScoreDisplay();
  resetBoard();
}

function openGameScreen() {
  homeScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
}

function openHomeScreen() {
  gameScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.gameMode = button.dataset.mode;
    setActiveButton(modeButtons, state.gameMode, "mode");
    updateMenuVisibility();
  });
});

levelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.aiLevel = button.dataset.level;
    setActiveButton(levelButtons, state.aiLevel, "level");
  });
});

starterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.starter = button.dataset.starter;
    setActiveButton(starterButtons, state.starter, "starter");
  });
});

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    placeSymbol(Number(cell.dataset.index));
  });
});

startGameBtn.addEventListener("click", () => {
  updateLabels();
  updateScoreDisplay();
  openGameScreen();
  resetBoard();
});

backHomeBtn.addEventListener("click", openHomeScreen);
resetBoardBtn.addEventListener("click", resetBoard);
resetScoresBtn.addEventListener("click", resetScores);
playAgainBtn.addEventListener("click", resetBoard);
changeModeBtn.addEventListener("click", openHomeScreen);

setActiveButton(modeButtons, state.gameMode, "mode");
setActiveButton(levelButtons, state.aiLevel, "level");
setActiveButton(starterButtons, state.starter, "starter");
updateMenuVisibility();
updateLabels();
updateScoreDisplay();
hideResultBanner();
renderBoard();
