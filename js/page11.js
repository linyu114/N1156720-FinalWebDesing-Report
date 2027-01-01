/* Page 11 Tab 分類標籤動態過濾 */
function filterFood(category, btn) {
  /* 切換上方按鈕選中樣式 */
  var btns = document.getElementsByClassName("tab-btn");
  for (var i = 0; i < btns.length; i++) {
    btns[i].className = "tab-btn";
  }
  btn.className = "tab-btn active";

  /* 依分類顯示或隱藏餐點卡片 */
  var cards = document.getElementsByClassName("food-card");
  for (var j = 0; j < cards.length; j++) {
    var itemCat = cards[j].getAttribute("data-cat");
    if (category === "all" || itemCat === category) {
      cards[j].className = "food-card";
    } else {
      cards[j].className = "food-card hide";
    }
  }
}

/* 點擊美食卡片開啟內嵌 Google 地圖彈窗 */
function openFoodMap(name, addr, query) {
  var q = encodeURIComponent(query);
  document.getElementById("map-title").innerText = name;
  document.getElementById("map-addr").innerText = "地點：" + addr;
  document.getElementById("map-link").href = "https://www.google.com/maps/search/?api=1&query=" + q;
  document.getElementById("map-loading").style.display = "flex";
  document.getElementById("map-frame").src = "https://maps.google.com/maps?q=" + q + "&hl=zh-TW&z=17&output=embed";
  document.getElementById("map-modal").className = "map-modal open";
}

function hideMapLoading() {
  var frame = document.getElementById("map-frame");
  if (frame.getAttribute("src")) {
    document.getElementById("map-loading").style.display = "none";
  }
}

function closeFoodMap() {
  document.getElementById("map-modal").className = "map-modal";
  document.getElementById("map-frame").removeAttribute("src");
  document.getElementById("map-loading").style.display = "flex";
}
