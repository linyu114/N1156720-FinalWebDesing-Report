/* Page 12 GitHub 語言佔比圓餅圖動畫與互動 */

/* 專案語言佔比（依 GitHub 倉庫 Languages 實際統計） */
var langStats = [
  { name: "HTML", pct: 41.2, color: "#e34c26" },
  { name: "JavaScript", pct: 30.8, color: "#f1e05a" },
  { name: "CSS", pct: 20.1, color: "#663399" },
  { name: "Python", pct: 5.3, color: "#3572a5" },
  { name: "Batchfile", pct: 1.3, color: "#c1f12e" },
  { name: "Shell", pct: 1.3, color: "#89e051" }
];

/* 使用純 CSS conic-gradient 繪製圓餅圖（支援進場展開與滑鼠高亮） */
function drawPie(progress, activeIndex) {
  var stops = [];
  var cur = 0;

  for (var i = 0; i < langStats.length; i++) {
    var item = langStats[i];
    var next = cur + item.pct;
    var end = (next > progress) ? progress : next;
    if (end > cur) {
      var col = (activeIndex === -1 || activeIndex === i) ? item.color : (item.color + "44");
      stops.push(col + " " + cur + "% " + end + "%");
    }
    cur = next;
  }

  if (progress < 100) {
    stops.push("#eeeeee " + progress + "% 100%");
  }

  document.getElementById("pie-chart").style.background = "conic-gradient(" + stops.join(", ") + ")";
}

/* 產生右側圖例並綁定滑鼠移入高亮互動 */
function buildLegend() {
  var legendHtml = "";
  for (var i = 0; i < langStats.length; i++) {
    var item = langStats[i];
    legendHtml +=
      '<div class="legend-item" onmouseover="highlightLang(' + i + ')" onmouseleave="highlightLang(-1)">' +
      '<span class="legend-left">' +
      '<span class="legend-dot" style="background-color:' + item.color + ';"></span>' +
      item.name +
      '</span>' +
      '<span class="legend-pct">' + item.pct + '%</span>' +
      '</div>';
  }
  document.getElementById("pie-legend").innerHTML = legendHtml;
}

function highlightLang(index) {
  var pie = document.getElementById("pie-chart");
  if (index === -1) {
    pie.className = "pie-chart";
  } else {
    pie.className = "pie-chart zoom";
  }

  /* 同步高亮右側對應圖例 */
  var items = document.getElementsByClassName("legend-item");
  for (var i = 0; i < items.length; i++) {
    items[i].className = (i === index) ? "legend-item active" : "legend-item";
  }

  drawPie(100, index);
}

/* 滑鼠移到圓餅圖上時，依角度判斷所在區塊並顯示提示標籤 */
function onPieMove(event) {
  var pie = document.getElementById("pie-chart");
  var tip = document.getElementById("pie-tooltip");
  var rect = pie.getBoundingClientRect();
  var cx = rect.width / 2;
  var cy = rect.height / 2;
  var dx = event.clientX - rect.left - cx;
  var dy = event.clientY - rect.top - cy;

  if (Math.sqrt(dx * dx + dy * dy) > cx) {
    onPieLeave();
    return;
  }

  /* 計算從 12 點鐘方向順時針的角度（0~360）並轉成百分比 */
  var deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  if (deg < 0) {
    deg += 360;
  }
  var pct = (deg / 360) * 100;

  var cur = 0;
  var found = -1;
  for (var i = 0; i < langStats.length; i++) {
    cur += langStats[i].pct;
    if (pct <= cur) {
      found = i;
      break;
    }
  }

  if (found !== -1) {
    highlightLang(found);
    tip.innerText = langStats[found].name + "：" + langStats[found].pct + "%";
    tip.style.left = (event.clientX + 12) + "px";
    tip.style.top = (event.clientY - 28) + "px";
    tip.style.display = "block";
  }
}

function onPieLeave() {
  document.getElementById("pie-tooltip").style.display = "none";
  highlightLang(-1);
}

/* 載入後順時針展開圓餅圖動畫 */
function animatePie() {
  var startTime = null;
  var duration = 900;

  function step(timestamp) {
    if (!startTime) {
      startTime = timestamp;
    }
    var t = (timestamp - startTime) / duration;
    if (t > 1) {
      t = 1;
    }
    /* 由快漸慢的平順曲線 */
    var eased = 1 - Math.pow(1 - t, 3);
    drawPie(eased * 100, -1);

    if (t < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

buildLegend();
window.addEventListener("load", animatePie);
