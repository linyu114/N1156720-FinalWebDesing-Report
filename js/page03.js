/* Page 03 燈箱放大預覽與動物介紹邏輯 */
var photos = [
  {
    src: "../images/page03/animal1.jpg",
    title: "台灣黑熊",
    tag: "台灣特有亞種・瀕危保育類",
    desc: "胸前有著醒目的白色 V 字型斑紋，是台灣唯一原生熊類，主要棲息於中海拔山區森林，雜食性且擅長爬樹與游泳。"
  },
  {
    src: "../images/page03/animal2.jpg",
    title: "石虎",
    tag: "台灣現存唯一原生貓科・瀕危保育類",
    desc: "額頭有兩條白色縱帶、耳後帶有白斑是辨識特徵，活動於淺山與農田交界處，以捕捉鼠類為主，是維護農田生態的重要捕食者。"
  },
  {
    src: "../images/page03/animal3.jpg",
    title: "台灣穿山甲",
    tag: "台灣特有亞種・珍貴稀有保育類",
    desc: "全身覆蓋堅硬鱗片，遇敵時會捲曲成球狀自保，主要在夜間出沒並以長舌頭捕食白蟻與螞蟻，對森林土壤健康貢獻極大。"
  },
  {
    src: "../images/page03/animal4.jpg",
    title: "台灣藍鵲",
    tag: "台灣特有種・國鳥代表之一",
    desc: "俗稱「長尾山娘」，擁有鮮紅嘴喙、寶藍羽翼與修長尾羽，常成群於低海拔山林滑翔，育雛期具有強烈護巢習性。"
  },
  {
    src: "../images/page03/animal5.jpg",
    title: "台灣獼猴",
    tag: "台灣特有種・群居靈長類",
    desc: "台灣唯一的原生非人靈長類動物，適應力極強，從低海拔海岸林到高山皆可見其蹤跡，習慣成群活動並擁有明確的社群階級。"
  },
  {
    src: "../images/page03/animal6.jpg",
    title: "台灣梅花鹿",
    tag: "台灣特有亞種・復育成功代表",
    desc: "夏季毛色呈亮棕並帶有清晰白色梅花斑點，過去曾於野外滅絕，經墾丁與綠島等地長期復育後，如今已重新回歸自然棲地。"
  }
];

var nowPhoto = 0;

function openLightbox(index) {
  nowPhoto = index;
  showLightboxPhoto();
  document.getElementById("lightbox").className = "lightbox open";
}

function closeLightbox() {
  document.getElementById("lightbox").className = "lightbox";
}

function showLightboxPhoto() {
  var item = photos[nowPhoto];
  document.getElementById("lightbox-img").src = item.src;
  document.getElementById("lightbox-text").innerText = item.title + " (" + (nowPhoto + 1) + " / " + photos.length + ")";
  document.getElementById("lightbox-tag").innerText = item.tag;
  document.getElementById("lightbox-desc").innerText = item.desc;
}

function movePhoto(step) {
  nowPhoto = nowPhoto + step;
  if (nowPhoto >= photos.length) {
    nowPhoto = 0;
  }
  if (nowPhoto < 0) {
    nowPhoto = photos.length - 1;
  }
  showLightboxPhoto();
}
