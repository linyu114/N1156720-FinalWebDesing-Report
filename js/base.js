function loadHeader() {
  var box = document.getElementById("header");
  if (!box) {
    return;
  }
  var title = box.getAttribute("data-title");
  var isHome = box.getAttribute("data-home") === "true";

  if (isHome) {
    box.innerHTML =
      '<div class="header">' +
      '<img src="images/index/logo.jpg" alt="logo" />' +
      '<span>' + title + '</span>' +
      '</div>';
  } else {
    box.innerHTML =
      '<div class="header">' +
      '<a href="../index.html" class="back-btn">&lt; 回首頁</a>' +
      '<span>' + title + '</span>' +
      '</div>';
  }
}

function loadFooter() {
  var box = document.getElementById("footer");
  if (!box) {
    return;
  }
  box.innerHTML =
    '<div class="footer">' +
    '<span>N1156720 林郁軒</span>' +
    '<span id="now-time"></span>' +
    '</div>';
}

function showTime() {
  var t = document.getElementById("now-time");
  if (t) {
    t.innerText = new Date().toLocaleString("zh-TW");
  }
}

loadHeader();
loadFooter();
showTime();
setInterval(showTime, 1000);
