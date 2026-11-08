/* 共用頁首：首頁顯示 Logo，子頁面顯示回首頁按鈕（改這裡全部 12 頁同步更新） */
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

/* 共用頁腳：改這裡全部 12 頁同步更新 */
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

/* 共用：每秒更新頁腳時間 */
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
