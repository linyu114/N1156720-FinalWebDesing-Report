/* Page 05 自訂影片播放器邏輯 */
var movies = [
  {
    title: "沙丘第三部",
    desc: "史詩科幻鉅作最終章預告，延續厄拉科斯星球的命運與權力交鋒。下方為自製影片控制列，支援拖拉進度、音量與全螢幕播放。",
    file: "../media/movie/movie1.mp4",
    poster: "../images/page05/movie1.jpg"
  },
  {
    title: "高寮大劫",
    desc: "驚心動魄的動作懸疑預告片段，節奏緊湊張力十足，本機離線即可順暢播放。",
    file: "../media/movie/movie2.mp4",
    poster: "../images/page05/movie2.jpg"
  },
  {
    title: "復仇者聯盟5：末日崛起",
    desc: "漫威宇宙全新篇章重磅預告，超級英雄再度集結面對前所未有的末日威脅。",
    file: "../media/movie/movie3.mp4",
    poster: "../images/page05/movie3.jpg"
  }
];

var video = document.getElementById("movie-player");
var playBtn = document.getElementById("v-play-btn");
var progress = document.getElementById("v-progress");
var timeText = document.getElementById("v-time");
var titleEl = document.getElementById("movie-title");
var descEl = document.getElementById("movie-desc");

function fmtTime(sec) {
  if (isNaN(sec)) {
    return "00:00";
  }
  var m = Math.floor(sec / 60);
  var s = Math.floor(sec % 60);
  return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
}

function selectMovie(index, autoPlay) {
  video.src = movies[index].file;
  video.poster = movies[index].poster;
  titleEl.innerText = movies[index].title;
  descEl.innerText = movies[index].desc;

  var items = document.getElementsByClassName("movie-item");
  for (var i = 0; i < items.length; i++) {
    items[i].className = (i === index) ? "movie-item active" : "movie-item";
  }

  if (autoPlay) {
    video.play();
    playBtn.innerText = "暫停";
  } else {
    playBtn.innerText = "播放";
  }
}

function toggleVideo() {
  if (video.paused) {
    video.play();
    playBtn.innerText = "暫停";
  } else {
    video.pause();
    playBtn.innerText = "播放";
  }
}

function seekVideo(val) {
  if (video.duration) {
    video.currentTime = (val / 100) * video.duration;
  }
}

function setVideoVolume(val) {
  video.volume = val;
}

function fullScreenVideo() {
  if (video.requestFullscreen) {
    video.requestFullscreen();
  }
}

video.addEventListener("timeupdate", function () {
  timeText.innerText = fmtTime(video.currentTime) + " / " + fmtTime(video.duration);
  if (video.duration) {
    progress.value = (video.currentTime / video.duration) * 100;
  }
});

video.addEventListener("ended", function () {
  playBtn.innerText = "播放";
});

/* IndexedDB 記憶本機匯入的影片（重整不消失） */
var movieDB = null;

function openMovieDB(callback) {
  if (!window.indexedDB) {
    return;
  }
  var req = indexedDB.open("Page05MovieDB", 1);
  req.onupgradeneeded = function (e) {
    var d = e.target.result;
    if (!d.objectStoreNames.contains("localMovies")) {
      d.createObjectStore("localMovies", { autoIncrement: true });
    }
  };
  req.onsuccess = function (e) {
    movieDB = e.target.result;
    if (callback) {
      callback();
    }
  };
}

function saveLocalMovieToDB(title, fileBlob) {
  if (!movieDB) {
    return;
  }
  var tx = movieDB.transaction("localMovies", "readwrite");
  tx.objectStore("localMovies").add({ title: title, blob: fileBlob });
}

function loadLocalMoviesFromDB() {
  if (!movieDB) {
    return;
  }
  var tx = movieDB.transaction("localMovies", "readonly");
  var req = tx.objectStore("localMovies").getAll();
  req.onsuccess = function () {
    var list = req.result || [];
    for (var i = 0; i < list.length; i++) {
      var url = URL.createObjectURL(list[i].blob);
      appendMovie(list[i].title, "本機匯入的影片檔案。", url, false, false);
    }
  };
}

/* localStorage 記憶 Python 下載的 YouTube 影片 */
function saveYtMovies() {
  var saved = [];
  for (var i = 3; i < movies.length; i++) {
    if (movies[i].isYoutube) {
      saved.push({ title: movies[i].title, file: movies[i].file });
    }
  }
  localStorage.setItem("page05_yt_movies", JSON.stringify(saved));
}

function loadSavedYtMovies() {
  var raw = localStorage.getItem("page05_yt_movies");
  if (!raw) {
    return;
  }
  try {
    var list = JSON.parse(raw);
    for (var i = 0; i < list.length; i++) {
      appendMovie(list[i].title, "透過本機 Python 服務抓取的 YouTube 影片。", list[i].file, true, false);
    }
  } catch (e) {
    /* 略過格式異常 */
  }
}

function appendMovie(title, desc, fileUrl, isYoutube, autoPlay) {
  var newIndex = movies.length;
  movies.push({ title: title, desc: desc, file: fileUrl, poster: "", isYoutube: !!isYoutube });

  var box = document.getElementById("movie-items");
  var div = document.createElement("div");
  div.className = "movie-item";
  div.innerHTML = '<div class="movie-thumb-blank">MP4</div><span>' + title + '</span>';
  div.onclick = function () {
    selectMovie(newIndex, true);
  };
  box.appendChild(div);

  if (isYoutube) {
    saveYtMovies();
  }
  if (autoPlay !== false) {
    selectMovie(newIndex, true);
  }
}

function clearAddedMovies() {
  if (!confirm("確定要清除所有自行匯入與抓取的片單紀錄，恢復為預設 3 部預告片嗎？")) {
    return;
  }
  localStorage.removeItem("page05_yt_movies");
  if (movieDB) {
    var tx = movieDB.transaction("localMovies", "readwrite");
    tx.objectStore("localMovies").clear();
  }
  location.reload();
}

/* 展開 / 收合統一匯入選單 */
function toggleImportMenu() {
  var menu = document.getElementById("import-menu");
  var btn = document.getElementById("import-main-btn");
  if (menu.style.display === "block") {
    menu.style.display = "none";
    btn.innerText = "＋ 匯入影片";
  } else {
    menu.style.display = "block";
    btn.innerText = "－ 收合匯入選項";
  }
}

var pythonConfirmed = false;

function chooseImport(type) {
  var localPanel = document.getElementById("local-panel");
  var ytPanel = document.getElementById("yt-panel");
  var tabLocal = document.getElementById("tab-local");
  var tabPython = document.getElementById("tab-python");

  if (type === "local") {
    tabLocal.className = "import-tab active";
    tabPython.className = "import-tab";
    localPanel.style.display = "block";
    ytPanel.style.display = "none";
  } else {
    if (!pythonConfirmed) {
      var ok = confirm("是否確定要使用「Python 網址抓片」功能？\n（使用前系統會自動檢查您的本機 Python 服務）");
      if (!ok) {
        return;
      }
      pythonConfirmed = true;
    }
    tabLocal.className = "import-tab";
    tabPython.className = "import-tab active";
    localPanel.style.display = "none";
    ytPanel.style.display = "block";
    checkPythonServer();
  }
}

function addLocalMovie(input) {
  var file = input.files[0];
  if (!file) {
    return;
  }
  var url = URL.createObjectURL(file);
  var title = file.name.replace(/\.[^/.]+$/, "") + "（本機匯入）";
  saveLocalMovieToDB(title, file);
  appendMovie(title, "本機匯入的影片檔案。", url, false, true);
  input.value = "";
}

function toggleRange(show) {
  document.getElementById("yt-range").style.display = show ? "block" : "none";
}

function checkPythonServer() {
  var checkEl = document.getElementById("yt-check");
  var setupEl = document.getElementById("yt-setup");
  var formEl = document.getElementById("yt-form");

  checkEl.style.color = "#555";
  checkEl.innerText = "正在偵測本機 Python 服務...";
  setupEl.style.display = "none";
  formEl.style.display = "none";

  fetch("http://127.0.0.1:5000/ping")
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      if (data.ok) {
        checkEl.style.color = "#1e8449";
        checkEl.innerText = "已就緒！本機 Python 抓取環境已連線。";
        formEl.style.display = "block";
      }
    })
    .catch(function () {
      checkEl.style.color = "#c0392b";
      checkEl.innerText = "尚未偵測到本機 Python 服務";
      setupEl.style.display = "block";
    });
}

var progressTimer = null;

function setYtProgress(pct, show) {
  var wrap = document.getElementById("yt-progress-wrap");
  var fill = document.getElementById("yt-progress-fill");
  var label = document.getElementById("yt-progress-pct");
  wrap.style.display = show ? "flex" : "none";
  fill.style.width = pct + "%";
  label.innerText = pct + "%";
}

function onYtUrlInput() {
  var val = document.getElementById("yt-url").value.trim();
  if (!val) {
    setYtProgress(0, false);
    document.getElementById("yt-status").innerText = "";
  }
}

function downloadYoutubeVideo() {
  var url = document.getElementById("yt-url").value.trim();
  var status = document.getElementById("yt-status");
  var btn = document.getElementById("yt-btn");

  if (!url) {
    setYtProgress(0, false);
    status.innerText = "請先貼上 YouTube 網址！";
    return;
  }

  var mode = document.querySelector('input[name="yt-mode"]:checked').value;
  var start = document.getElementById("yt-start").value.trim();
  var end = document.getElementById("yt-end").value.trim();

  btn.disabled = true;
  setYtProgress(2, true);
  status.innerText = "正在啟動影片下載...";

  fetch("http://127.0.0.1:5000/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: url, mode: mode, start: start, end: end, media_type: "video" })
  })
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      if (!data.ok) {
        btn.disabled = false;
        setYtProgress(0, false);
        status.innerText = data.error;
        return;
      }

      clearInterval(progressTimer);
      progressTimer = setInterval(function () {
        fetch("http://127.0.0.1:5000/progress")
          .then(function (r) {
            return r.json();
          })
          .then(function (p) {
            setYtProgress(p.percent, true);
            status.innerText = p.text;

            if (p.status === "done") {
              clearInterval(progressTimer);
              btn.disabled = false;
              document.getElementById("yt-url").value = "";
              appendMovie(p.title, "透過本機 Python 服務抓取的 YouTube 影片。", p.file, true, true);
              setTimeout(function () {
                if (!document.getElementById("yt-url").value.trim()) {
                  setYtProgress(0, false);
                }
              }, 2000);
            } else if (p.status === "error") {
              clearInterval(progressTimer);
              btn.disabled = false;
              status.innerText = p.error;
            }
          });
      }, 400);
    })
    .catch(function () {
      btn.disabled = false;
      setYtProgress(0, false);
      status.innerText = "連線中斷，請確認 start_media_server.bat 視窗仍保持開啟。";
    });
}

/* 還原之前抓過 / 匯入過的片單，並預設載入第一部預告片 */
loadSavedYtMovies();
openMovieDB(loadLocalMoviesFromDB);
selectMovie(0, false);
