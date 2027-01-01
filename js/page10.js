/* Page 10 井字棋邏輯（含原生語音播報與簡易復古音效） */
var board = ["", "", "", "", "", "", "", "", ""];
var turn = "X";
var nextStarter = "X";
var gameOver = false;
var scoreX = 0;
var scoreO = 0;
var scoreDraw = 0;

var winLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

/* 玩家名稱（預設叉叉 / 圈圈，點擊計分板名稱即可編輯） */
var playerNames = { X: "叉叉", O: "圈圈" };

function getPlayerName(mark) {
  return playerNames[mark];
}

function startEdit(mark) {
  var key = mark.toLowerCase();
  var label = document.getElementById("label-" + key);
  var input = document.getElementById("input-" + key);
  label.style.display = "none";
  input.style.display = "inline-block";
  input.value = playerNames[mark];
  input.focus();
  input.select();
}

function finishEdit(mark) {
  var key = mark.toLowerCase();
  var label = document.getElementById("label-" + key);
  var input = document.getElementById("input-" + key);
  var val = input.value.trim();
  if (val !== "") {
    playerNames[mark] = val;
  } else {
    playerNames[mark] = (mark === "X") ? "叉叉" : "圈圈";
  }
  label.innerText = playerNames[mark] + " (" + mark + ")";
  input.style.display = "none";
  label.style.display = "inline";
  if (!gameOver) {
    document.getElementById("status-bar").innerText = "目前輪到：" + getPlayerName(turn) + " (" + turn + ")";
  }
}

function checkEditKey(event, mark) {
  if (event.key === "Enter") {
    finishEdit(mark);
  }
}

function resetNames() {
  playerNames.X = "叉叉";
  playerNames.O = "圈圈";
  document.getElementById("label-x").innerText = "叉叉 (X)";
  document.getElementById("label-o").innerText = "圈圈 (O)";
  document.getElementById("input-x").style.display = "none";
  document.getElementById("input-o").style.display = "none";
  document.getElementById("label-x").style.display = "inline";
  document.getElementById("label-o").style.display = "inline";
  if (!gameOver) {
    document.getElementById("status-bar").innerText = "目前輪到：" + getPlayerName(turn) + " (" + turn + ")";
  }
}

function getVolume() {
  return parseFloat(document.getElementById("game-volume").value);
}

function updateVolumeText() {
  var v = getVolume();
  document.getElementById("vol-text").innerText = Math.round(v * 100) + "%";
}

/* 瀏覽器原生中文語音播報 (Web Speech API) */
function speakText(text) {
  var enabled = document.getElementById("voice-toggle").checked;
  var vol = getVolume();
  if (!enabled || vol <= 0 || !window.speechSynthesis) {
    return;
  }
  window.speechSynthesis.cancel();
  var msg = new SpeechSynthesisUtterance(text);
  msg.lang = "zh-TW";
  msg.rate = 1.1;
  msg.volume = vol;
  window.speechSynthesis.speak(msg);
}

/* 簡易復古音效 (Web Audio API，免外部音效檔) */
function playBeep(freq, duration) {
  var enabled = document.getElementById("voice-toggle").checked;
  var vol = getVolume();
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!enabled || vol <= 0 || !AudioCtx) {
    return;
  }
  var ctx = new AudioCtx();
  var osc = ctx.createOscillator();
  var gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.value = vol * 0.25;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  setTimeout(function () {
    osc.stop();
    ctx.close();
  }, duration);
}

function playCell(index) {
  if (gameOver || board[index] !== "") {
    return;
  }

  board[index] = turn;
  var cells = document.getElementsByClassName("cell");
  cells[index].innerText = turn;
  cells[index].className = (turn === "X") ? "cell x-mark" : "cell o-mark";

  /* 落子音效 */
  playBeep(turn === "X" ? 520 : 390, 90);

  /* 檢查是否連線獲勝 */
  for (var i = 0; i < winLines.length; i++) {
    var a = winLines[i][0];
    var b = winLines[i][1];
    var c = winLines[i][2];
    if (board[a] !== "" && board[a] === board[b] && board[b] === board[c]) {
      gameOver = true;
      cells[a].classList.add("win");
      cells[b].classList.add("win");
      cells[c].classList.add("win");

      if (turn === "X") {
        scoreX++;
        document.getElementById("score-x").innerText = scoreX;
      } else {
        scoreO++;
        document.getElementById("score-o").innerText = scoreO;
      }

      /* 上一局輸的人下一局先攻 */
      nextStarter = (turn === "X") ? "O" : "X";
      var winName = getPlayerName(turn);
      var nextName = getPlayerName(nextStarter);
      var winMsg = "恭喜 " + winName + " (" + turn + ") 獲勝！（下局由 " + nextName + " 先攻）";
      document.getElementById("status-bar").innerText = winMsg;
      playBeep(780, 220);
      speakText("恭喜" + winName + "獲勝，下局由" + nextName + "先攻！");
      return;
    }
  }

  /* 檢查是否平手（平手則換另一方先攻） */
  if (board.indexOf("") === -1) {
    gameOver = true;
    scoreDraw++;
    nextStarter = (nextStarter === "X") ? "O" : "X";
    var drawNext = getPlayerName(nextStarter);
    document.getElementById("score-draw").innerText = scoreDraw;
    document.getElementById("status-bar").innerText = "本局平手！（下局由 " + drawNext + " 先攻）";
    playBeep(260, 200);
    speakText("本局平手，下局由" + drawNext + "先攻！");
    return;
  }

  /* 換下一位玩家 */
  turn = (turn === "X") ? "O" : "X";
  var curName = getPlayerName(turn);
  document.getElementById("status-bar").innerText = "目前輪到：" + curName + " (" + turn + ")";
  speakText("輪到" + curName);
}

function restartRound() {
  board = ["", "", "", "", "", "", "", "", ""];
  turn = nextStarter;
  gameOver = false;
  var cells = document.getElementsByClassName("cell");
  for (var i = 0; i < cells.length; i++) {
    cells[i].innerText = "";
    cells[i].className = "cell";
  }
  var startName = getPlayerName(turn);
  document.getElementById("status-bar").innerText = "目前輪到：" + startName + " (" + turn + ")";
  speakText("新的一局開始，" + startName + "先攻");
}

function resetAllScore() {
  scoreX = 0;
  scoreO = 0;
  scoreDraw = 0;
  nextStarter = "X";
  document.getElementById("score-x").innerText = 0;
  document.getElementById("score-o").innerText = 0;
  document.getElementById("score-draw").innerText = 0;
  restartRound();
}
