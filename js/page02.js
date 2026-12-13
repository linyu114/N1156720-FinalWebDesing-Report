/* Page 02 黑膠唱片播放器邏輯 */
var songs = [
  { name: "黃乙玲 - 人生的歌", file: "../media/music/song1.mp3", cover: "../images/page02/cover1.jpg" },
  { name: "李聖傑 - 痴心絕對", file: "../media/music/song2.mp3", cover: "../images/page02/cover2.jpg" },
  { name: "伍佰 - 無聲的所在", file: "../media/music/song3.mp3", cover: "../images/page02/cover3.jpg" }
];

var currentIndex = 0;
var audio = document.getElementById("audio-player");
var vinyl = document.getElementById("vinyl");
var tonearm = document.getElementById("tonearm");
var coverImg = document.getElementById("vinyl-cover");
var titleEl = document.getElementById("song-title");
var playBtn = document.getElementById("play-btn");
var progress = document.getElementById("progress-bar");
var curTimeEl = document.getElementById("cur-time");
var durTimeEl = document.getElementById("dur-time");

/* 秒數轉 00:00 格式 */
function formatTime(sec) {
  if (isNaN(sec)) {
    return "00:00";
  }
  var m = Math.floor(sec / 60);
  var s = Math.floor(sec % 60);
  return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
}

/* 載入指定歌曲 */
function loadSong(index, autoPlay) {
  if (index >= songs.length) {
    currentIndex = 0;
  } else if (index < 0) {
    currentIndex = songs.length - 1;
  } else {
    currentIndex = index;
  }

  audio.src = songs[currentIndex].file;
  updateCoverDisplay(getSavedCover(songs[currentIndex].name, songs[currentIndex].cover));
  titleEl.innerText = songs[currentIndex].name;

  var items = document.getElementsByClassName("song-item");
  for (var i = 0; i < items.length; i++) {
    items[i].className = (i === currentIndex) ? "song-item active" : "song-item";
  }

  if (autoPlay) {
    audio.play();
    setPlayingState(true);
  } else {
    setPlayingState(false);
  }
}

/* 同步黑膠旋轉與唱針狀態 */
function setPlayingState(isPlaying) {
  if (isPlaying) {
    vinyl.className = "vinyl playing";
    tonearm.className = "tonearm playing";
    playBtn.innerText = "暫停";
  } else {
    vinyl.className = "vinyl";
    tonearm.className = "tonearm";
    playBtn.innerText = "播放";
  }
}

function togglePlay() {
  if (audio.paused) {
    audio.play();
    setPlayingState(true);
  } else {
    audio.pause();
    setPlayingState(false);
  }
}

function prevSong() {
  loadSong(currentIndex - 1, true);
}

function nextSong() {
  loadSong(currentIndex + 1, true);
}

function changeVolume(val) {
  audio.volume = val;
}

function seekSong(val) {
  if (audio.duration) {
    audio.currentTime = (val / 100) * audio.duration;
  }
}

/* 使用瀏覽器內建 IndexedDB 儲存本機匯入的 MP3 檔案（重整後依然記得住！） */
var db = null;

function openMusicDB(callback) {
  if (!window.indexedDB) {
    return;
  }
  var req = indexedDB.open("Page02MusicDB", 1);
  req.onupgradeneeded = function (e) {
    var d = e.target.result;
    if (!d.objectStoreNames.contains("localSongs")) {
      d.createObjectStore("localSongs", { autoIncrement: true });
    }
  };
  req.onsuccess = function (e) {
    db = e.target.result;
    if (callback) {
      callback();
    }
  };
}

function saveLocalSongToDB(name, fileBlob) {
  if (!db) {
    return;
  }
  var tx = db.transaction("localSongs", "readwrite");
  tx.objectStore("localSongs").add({ name: name, blob: fileBlob });
}

function loadLocalSongsFromDB() {
  if (!db) {
    return;
  }
  var tx = db.transaction("localSongs", "readonly");
  var req = tx.objectStore("localSongs").getAll();
  req.onsuccess = function () {
    var list = req.result || [];
    for (var i = 0; i < list.length; i++) {
      var url = URL.createObjectURL(list[i].blob);
      appendSong(list[i].name, url, "", false, false);
    }
  };
}

/* 清除所有自行匯入 / 抓取的歌單紀錄 */
function clearAddedSongs() {
  if (!confirm("確定要清除所有自行匯入與抓取的歌單紀錄，恢復為預設 3 首歌嗎？")) {
    return;
  }
  localStorage.removeItem("page02_yt_songs");
  localStorage.removeItem("page02_custom_covers");
  if (db) {
    var tx = db.transaction("localSongs", "readwrite");
    tx.objectStore("localSongs").clear();
  }
  location.reload();
}

/* 從 localStorage 讀取之前透過 YouTube 下載過的歌，重整後不會消失 */
function saveYtSongs() {
  var saved = [];
  for (var i = 3; i < songs.length; i++) {
    if (songs[i].isYoutube) {
      saved.push({ name: songs[i].name, file: songs[i].file, cover: songs[i].cover, isYoutube: true });
    }
  }
  localStorage.setItem("page02_yt_songs", JSON.stringify(saved));
}

function loadSavedYtSongs() {
  var raw = localStorage.getItem("page02_yt_songs");
  if (!raw) {
    return;
  }
  try {
    var list = JSON.parse(raw);
    for (var i = 0; i < list.length; i++) {
      appendSong(list[i].name, list[i].file, list[i].cover || "", true, false);
    }
  } catch (e) {
    /* 略過格式異常資料 */
  }
}

/* 新增一首歌到陣列與右側清單 */
function appendSong(name, fileUrl, coverUrl, isYoutube, autoPlay) {
  var newIndex = songs.length;
  songs.push({ name: name, file: fileUrl, cover: coverUrl, isYoutube: !!isYoutube });

  var list = document.getElementById("song-list");
  var div = document.createElement("div");
  div.className = "song-item";
  div.innerText = (newIndex + 1) + ". " + name;
  div.onclick = function () {
    loadSong(newIndex, true);
  };
  list.appendChild(div);

  if (isYoutube) {
    saveYtSongs();
  }
  if (autoPlay !== false) {
    loadSong(newIndex, true);
  }
}

/* 讀取 / 儲存各首歌的自訂封面（重整不會消失） */
function getCoverMap() {
  try {
    return JSON.parse(localStorage.getItem("page02_custom_covers") || "{}");
  } catch (e) {
    return {};
  }
}

function getSavedCover(songName, defaultCover) {
  var map = getCoverMap();
  if (map.hasOwnProperty(songName)) {
    return map[songName];
  }
  return defaultCover;
}

function saveCoverForSong(songName, dataUrl) {
  var map = getCoverMap();
  map[songName] = dataUrl;
  localStorage.setItem("page02_custom_covers", JSON.stringify(map));
}

/* 顯示或隱藏唱片封面（無封面時露出素面圓心貼紙，不亂套別首歌的圖） */
function updateCoverDisplay(coverUrl) {
  if (coverUrl) {
    coverImg.src = coverUrl;
    coverImg.style.display = "block";
  } else {
    coverImg.style.display = "none";
  }
}

/* 讓使用者自訂目前歌曲的唱片封面圖片（轉存進 localStorage，重整也保留） */
function changeCustomCover(input) {
  var file = input.files[0];
  if (!file) {
    return;
  }
  var reader = new FileReader();
  reader.onload = function (e) {
    var dataUrl = e.target.result;
    songs[currentIndex].cover = dataUrl;
    saveCoverForSong(songs[currentIndex].name, dataUrl);
    updateCoverDisplay(dataUrl);
  };
  reader.readAsDataURL(file);
  input.value = "";
}

/* 移除目前歌曲的封面圖片（回到素面黑膠並記憶） */
function clearCustomCover() {
  songs[currentIndex].cover = "";
  saveCoverForSong(songs[currentIndex].name, "");
  updateCoverDisplay("");
}

/* 方式一：純前端匯入本機 MP3 / WAV（存入 IndexedDB，重整也能記憶） */
function addLocalSong(input) {
  var file = input.files[0];
  if (!file) {
    return;
  }
  var url = URL.createObjectURL(file);
  var title = file.name.replace(/\.[^/.]+$/, "") + "（本機匯入）";
  saveLocalSongToDB(title, file);
  appendSong(title, url, "", false, true);
  input.value = "";
}

/* 切換是否顯示開始～結束時間輸入框 */
function toggleRange(show) {
  document.getElementById("yt-range").style.display = show ? "block" : "none";
}

/* 展開 / 收合統一匯入選單 */
function toggleImportMenu() {
  var menu = document.getElementById("import-menu");
  var btn = document.getElementById("import-main-btn");
  if (menu.style.display === "block") {
    menu.style.display = "none";
    btn.innerText = "＋ 匯入音樂";
  } else {
    menu.style.display = "block";
    btn.innerText = "－ 收合匯入選項";
  }
}

/* 選擇匯入方式：本機匯入 或 Python 抓取 */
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
      var ok = confirm("是否確定要使用「Python 網址抓歌」功能？\n（使用前系統會自動檢查您的本機 Python 抓歌環境）");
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

/* 第二步：檢查本機 Python 服務是否已就緒 */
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
        checkEl.innerText = "已就緒！本機 Python 抓歌環境已連線。";
        formEl.style.display = "block";
      }
    })
    .catch(function () {
      checkEl.style.color = "#c0392b";
      checkEl.innerText = "尚未偵測到本機 Python 服務";
      setupEl.style.display = "block";
    });
}

/* 第三步：呼叫本機 Python server.py 抓取 YouTube 音檔（含即時百分比進度條） */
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

function downloadYoutube() {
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
  status.innerText = "正在啟動下載...";

  fetch("http://127.0.0.1:5000/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: url, mode: mode, start: start, end: end })
  })
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      if (!data.ok) {
        btn.disabled = false;
        setYtProgress(0, false);
        status.innerText = "下載失敗：" + data.error;
        return;
      }

      /* 每 0.4 秒向後端查詢最新下載百分比 */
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
              appendSong(p.title, p.file, "", true, true);
              /* 顯示 100% 後 2 秒自動收起進度條，保持畫面乾淨 */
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

/* 更新播放進度條 */
audio.addEventListener("timeupdate", function () {
  curTimeEl.innerText = formatTime(audio.currentTime);
  durTimeEl.innerText = formatTime(audio.duration);
  if (audio.duration) {
    progress.value = (audio.currentTime / audio.duration) * 100;
  }
});

/* 播完自動接下一首 */
audio.addEventListener("ended", function () {
  nextSong();
});

/* 還原之前抓過的 YouTube 歌單與本機匯入歌單，並預設載入第一首 */
loadSavedYtSongs();
openMusicDB(loadLocalSongsFromDB);
loadSong(0, false);
