// ==========================
// GAME STATE
// ==========================
let gameseq = [];
let userseq = [];
let btns = ["yellow", "red", "purple", "green"]; // fixed: green not blue
let started = false;
let level = 0;
let playerName = "Anonymous"; // default

let h2 = document.querySelector("#status-text");
let body = document.querySelector("body");

// ==========================
// PLAYER NAME HANDLING
// ==========================
const nameInput = document.querySelector("#playerName");
const saveNameBtn = document.querySelector("#saveNameBtn");

saveNameBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (name.length > 0) {
    playerName = name;
    alert(`✅ Player name set to "${playerName}"`);
  } else {
    alert("⚠️ Please enter a valid name!");
  }
});

// ==========================
// GAME START
// ==========================
document.addEventListener("keypress", function () {
  if (!started) {
    console.log("Action Begins!");
    started = true;
    levelup();
  }
});

// ==========================
// FLASH EFFECTS
// ==========================
function gameflash(btn) {
  btn.classList.add("flash");
  setTimeout(() => btn.classList.remove("flash"), 500);
}

function userflash(btn) {
  btn.classList.add("userflash");
  setTimeout(() => btn.classList.remove("userflash"), 250);
}

// ==========================
// LEVEL UP
// ==========================
function levelup() {
  userseq = [];
  level++;
  h2.innerText = `🔥 LEVEL ${level}`;

  // Random button
  let randidx = Math.floor(Math.random() * 4);
  let randcolor = btns[randidx];
  let randbtn = document.querySelector(`.${randcolor}`);

  gameseq.push(randcolor);
  console.log("New Sequence:", gameseq);

  setTimeout(() => gameflash(randbtn), 500);
}

// ==========================
// CHECK USER ANSWER
// ==========================
function checkans(idx) {
  if (userseq[idx] === gameseq[idx]) {
    if (userseq.length === gameseq.length) {
      setTimeout(levelup, 1000);
    }
  } else {
    gameover();
  }
}

// ==========================
// PLAYER CLICKS
// ==========================
function btnpress() {
  let btn = this;
  userflash(btn);

  let usercolor = btn.getAttribute("id");
  userseq.push(usercolor);

  checkans(userseq.length - 1);
}

let allbtns = document.querySelectorAll(".btn");
for (let btn of allbtns) {
  btn.addEventListener("click", btnpress);
}

// ==========================
// GAME OVER
// ==========================
function gameover() {
  h2.innerHTML = `💀 YOU FAILED! <br> Score: <b>${level}</b> <br> 🔄 Press any key to restart!`;

  body.classList.add("shake");
  setTimeout(() => body.classList.remove("shake"), 600);

  // Flicker effect
  let flicker = setInterval(() => {
    body.style.backgroundColor = `rgb(${Math.random() * 255},0,0)`;
  }, 100);

  setTimeout(() => {
    clearInterval(flicker);
    body.style.backgroundColor = "black";
  }, 2000);

  // Save score to backend (MongoDB)
  saveScore(level);

  reset();
}

// ==========================
// RESET
// ==========================
function reset() {
  started = false;
  gameseq = [];
  userseq = [];
  level = 0;
  body.style.backgroundColor = "black";
}

// ==========================
// BACKEND INTEGRATION
// ==========================
function saveScore(score) {
  fetch("/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ player: playerName, score })
  })
    .then(res => res.json())
    .then(data => {
      console.log("Score saved:", data);
      loadLeaderboard();
    })
    .catch(err => console.error("Error saving score:", err));
}

function loadLeaderboard() {
  fetch("/highscores")
    .then(res => res.json())
    .then(data => {
      console.log("Leaderboard:", data.topScores);
      renderLeaderboard(data.topScores);
    })
    .catch(err => console.error("Error loading leaderboard:", err));
}

function renderLeaderboard(scores) {
  const list = document.querySelector("#leaderList");
  list.innerHTML = "";

  if (scores.length === 0) {
    list.innerHTML = "<li>No scores yet!</li>";
    return;
  }

  scores.forEach(entry => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="name">${entry.player}</span><span class="score">${entry.score}</span>`;
    list.appendChild(li);
  });
}

// ==========================
// INITIAL LOAD
// ==========================
document.querySelector("#refreshBoard").addEventListener("click", loadLeaderboard);
document.addEventListener("DOMContentLoaded", loadLeaderboard);
