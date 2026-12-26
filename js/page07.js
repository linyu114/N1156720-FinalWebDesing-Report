/* Page 07 台灣縣市景點互動地圖：每個縣市各自推薦一個景點 */
var counties = {
  TWTPE: { name: "台北市", spot: "台北 101 ＆ 象山步道", img: "taipei", tags: ["#城市地標", "#夜景", "#捷運可達"], desc: "登上象山步道約 20 分鐘，就能把台北 101 與信義區天際線一次收進眼底，傍晚夕陽轉夜景最熱門。", x: 768, y: 298 },
  TWNWT: { name: "新北市", spot: "九份老街", img: "newtaipei", tags: ["#山城", "#紅燈籠", "#芋圓"], desc: "依山而建的懷舊山城，入夜後紅燈籠沿階梯亮起，邊吃芋圓邊俯瞰基隆山與北海岸。", x: 763, y: 343 },
  TWKEE: { name: "基隆市", spot: "基隆廟口夜市", img: "keelung", tags: ["#夜市", "#海鮮", "#港都"], desc: "以奠濟宮為中心的老牌夜市，鼎邊趖、營養三明治、泡泡冰都是必吃，吃飽再去港邊吹海風。", x: 797, y: 292 },
  TWTAO: { name: "桃園市", spot: "大溪老街", img: "taoyuan", tags: ["#巴洛克街屋", "#豆干", "#老街"], desc: "保存完整的巴洛克立面街屋，大溪豆干遠近馳名，旁邊還有大溪橋與河濱公園可以散步。", x: 704, y: 320 },
  TWHSZ: { name: "新竹市", spot: "新竹城隍廟", img: "hsinchucity", tags: ["#古蹟", "#米粉貢丸", "#小吃"], desc: "香火鼎盛的百年城隍廟，周邊廟口小吃林立，新竹米粉與貢丸湯是來訪必吃組合。", x: 652, y: 360 },
  TWHSQ: { name: "新竹縣", spot: "內灣老街", img: "hsinchu", tags: ["#客家", "#小火車", "#野薑花粽"], desc: "搭內灣線小火車就能抵達的客家山城，老戲院、吊橋與野薑花粽讓人一秒回到懷舊時光。", x: 694, y: 378 },
  TWMIA: { name: "苗栗縣", spot: "龍騰斷橋", img: "miaoli", tags: ["#鐵道遺跡", "#油桐花", "#紅磚"], desc: "日治時期的紅磚鐵道橋遺跡，四、五月油桐花盛開時，白花映著斷橋特別有詩意。", x: 641, y: 419 },
  TWILA: { name: "宜蘭縣", spot: "龜山島 ＆ 外澳海灘", img: "yilan", tags: ["#海景", "#溫泉", "#衝浪"], desc: "穿過雪山隧道就到的後花園，在外澳海灘遠眺龜山島，順遊礁溪溫泉與羅東夜市。", x: 784, y: 407 },
  TWTXG: { name: "台中市", spot: "高美濕地", img: "taichung", tags: ["#夕陽", "#風車", "#生態"], desc: "退潮時沿著木棧道走進濕地，夕陽倒映在水面與成排風車剪影，是全台最美的落日景點之一。", x: 605, y: 483 },
  TWCHA: { name: "彰化縣", spot: "鹿港老街", img: "changhua", tags: ["#一府二鹿三艋舺", "#古廟", "#蚵仔煎"], desc: "古色古香的紅磚老街與摸乳巷，搭配天后宮與龍山寺，再來一份蚵仔煎和牛舌餅。", x: 565, y: 533 },
  TWNAN: { name: "南投縣", spot: "日月潭", img: "nantou", tags: ["#湖光山色", "#環湖單車", "#纜車"], desc: "台灣最大的天然湖泊，可以環湖騎單車、搭船遊湖，或坐纜車到九族文化村俯瞰整座湖。", x: 659, y: 552 },
  TWYUN: { name: "雲林縣", spot: "北港朝天宮", img: "yunlin", tags: ["#媽祖", "#古蹟", "#麻油"], desc: "全台媽祖信仰重鎮之一，廟宇雕刻精美，周邊老街可以買北港麻油與大餅。", x: 543, y: 581 },
  TWCYI: { name: "嘉義市", spot: "檜意森活村", img: "chiayicity", tags: ["#日式宿舍", "#檜木", "#雞肉飯"], desc: "保留大片日式檜木宿舍群，散步拍照很好逛，逛完記得去吃一碗嘉義火雞肉飯。", x: 557, y: 631 },
  TWCYQ: { name: "嘉義縣", spot: "阿里山", img: "chiayi", tags: ["#日出", "#雲海", "#森林鐵路"], desc: "搭森林小火車上山，清晨到祝山觀日、看雲海，神木群步道更是高山森林的經典路線。", x: 598, y: 640 },
  TWTNN: { name: "台南市", spot: "赤崁樓 ＆ 安平古堡", img: "tainan", tags: ["#古都", "#古蹟", "#小吃天堂"], desc: "台灣最早開發的古都，一路從赤崁樓逛到安平古堡，沿途牛肉湯、蝦捲、豆花吃不完。", x: 536, y: 700 },
  TWKHH: { name: "高雄市", spot: "駁二藝術特區", img: "kaohsiung", tags: ["#文創", "#港灣", "#輕軌"], desc: "舊港口倉庫改造的藝術園區，大型裝置藝術配上港邊夕陽，搭輕軌就能順遊棧貳庫。", x: 605, y: 725 },
  TWPIF: { name: "屏東縣", spot: "墾丁國家公園", img: "pingtung", tags: ["#海灘", "#燈塔", "#大街"], desc: "台灣最南端的熱帶海灘，白天到鵝鑾鼻燈塔與船帆石，晚上逛墾丁大街。", x: 586, y: 822 },
  TWHUA: { name: "花蓮縣", spot: "太魯閣國家公園", img: "hualien", tags: ["#峽谷", "#大理石", "#步道"], desc: "立霧溪切出的大理石峽谷壯闊無比，燕子口與九曲洞步道可以近距離感受山壁的震撼。", x: 739, y: 565 },
  TWTTT: { name: "台東縣", spot: "池上伯朗大道", img: "taitung", tags: ["#稻田", "#單車", "#縱谷"], desc: "沒有電線桿的筆直道路穿過整片稻田，騎單車慢慢晃，夏天綠油油、秋天一片金黃。", x: 675, y: 732 },
  TWPEN: { name: "澎湖縣", spot: "七美雙心石滬", img: "penghu", tags: ["#離島", "#石滬", "#花火節"], desc: "先民用玄武岩堆成的雙心形石滬，退潮時最清楚，夏天還有澎湖國際海上花火節。", x: 396, y: 612 },
  TWKIN: { name: "金門縣", spot: "莒光樓", img: "kinmen", tags: ["#戰地", "#閩南建築", "#貢糖"], desc: "金門的地標建築，周邊還有翟山坑道與傳統閩南聚落，伴手禮必買貢糖與菜刀。", x: 154, y: 423 },
  TWLIE: { name: "連江縣（馬祖）", spot: "北竿芹壁聚落 ＆ 藍眼淚", img: "matsu", tags: ["#藍眼淚", "#石頭屋", "#閩東"], desc: "依山而建的閩東石頭屋聚落，四到六月夜晚海面會出現夢幻的藍眼淚。", x: 472, y: 57 }
};

var lockedCounty = "";

/* 滑鼠移過時預覽（若已點擊鎖定，就不會被滑鼠帶跑） */
function hoverCounty(id) {
  if (lockedCounty !== "") {
    return;
  }
  showCounty(id);
}

/* 點擊縣市（或上方卡片）時鎖定；再點一次同縣市則解除鎖定 */
function lockCounty(id) {
  if (lockedCounty === id) {
    lockedCounty = "";
    showCounty(id);
    return;
  }
  lockedCounty = id;
  showCounty(id);
}

function showCounty(id) {
  var c = counties[id];
  if (!c) {
    return;
  }

  /* 只亮目前的縣市 */
  var paths = document.getElementsByClassName("county");
  for (var i = 0; i < paths.length; i++) {
    if (paths[i].id === id) {
      paths[i].setAttribute("class", "county active");
    } else {
      paths[i].setAttribute("class", "county");
    }
  }

  /* 同步上方縣市小卡片的高亮狀態 */
  var chips = document.getElementsByClassName("county-chip");
  for (var k = 0; k < chips.length; k++) {
    if (chips[k].getAttribute("data-id") === id) {
      chips[k].className = "county-chip active";
    } else {
      chips[k].className = "county-chip";
    }
  }

  /* 移動定位箭頭指向該縣市 */
  document.getElementById("pin-arrow").setAttribute("transform", "translate(" + c.x + "," + c.y + ")");
  if (lockedCounty === id) {
    document.getElementById("map-county").innerText = c.name + "（已鎖定，再點一次解鎖）";
  } else {
    document.getElementById("map-county").innerText = c.name;
  }

  /* 右側卡片重新播放滑入動畫 */
  var card = document.getElementById("spot-card");
  card.classList.remove("animate");
  void card.offsetWidth;
  card.classList.add("animate");

  /* 換成該縣市的景點照片 */
  document.getElementById("spot-img").src = "../images/page07/" + c.img + ".jpg";

  document.getElementById("spot-region").innerText = c.name;
  document.getElementById("spot-name").innerText = c.spot;
  document.getElementById("spot-desc").innerText = c.desc;

  var tagHtml = "";
  for (var j = 0; j < c.tags.length; j++) {
    tagHtml += "<span>" + c.tags[j] + "</span>";
  }
  document.getElementById("spot-tags").innerHTML = tagHtml;
}

/* 放大鏡選單展開 / 收合與倍率切換 */
function toggleZoomMenu() {
  var menu = document.getElementById("zoom-menu");
  if (menu.className === "zoom-menu open") {
    menu.className = "zoom-menu";
  } else {
    menu.className = "zoom-menu open";
  }
}

function setZoom(level) {
  var svg = document.getElementById("taiwan-svg");
  var stage = document.getElementById("map-stage");
  svg.style.width = (level * 100) + "%";
  svg.style.height = (level * 420) + "px";
  document.getElementById("zoom-text").innerText = Math.round(level * 100) + "%";
  document.getElementById("zoom-menu").className = "zoom-menu";

  if (level === 1) {
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }
}

/* 自動產生上方 22 個縣市小文字卡片 */
function buildCountyChips() {
  var box = document.getElementById("county-chips");
  var html = "";
  for (var key in counties) {
    html += '<button class="county-chip" data-id="' + key + '" onclick="lockCounty(\'' + key + '\')">' + counties[key].name + '</button>';
  }
  box.innerHTML = html;
}

buildCountyChips();

/* 預設顯示台北市 */
showCounty("TWTPE");
