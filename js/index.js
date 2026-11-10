/* 首頁原生圖片輪播 */
var now = 0;

function show(n) {
  var slides = document.getElementsByClassName("slide");
  var dots = document.getElementsByClassName("dot");

  if (n >= slides.length) {
    now = 0;
  } else if (n < 0) {
    now = slides.length - 1;
  } else {
    now = n;
  }

  for (var i = 0; i < slides.length; i++) {
    slides[i].className = "slide";
    dots[i].className = "dot";
  }

  slides[now].className = "slide active";
  dots[now].className = "dot active";
}

function change(step) {
  show(now + step);
}

/* 每 4 秒自動換下一張 */
setInterval(function () {
  change(1);
}, 4000);
