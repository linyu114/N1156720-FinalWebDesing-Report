/* Page 09 手風琴展開 / 收合控制 */
function toggleFaq(index) {
  var items = document.getElementsByClassName("faq-item");
  var arrows = document.getElementsByClassName("faq-arrow");
  var isOpen = items[index].className.indexOf("open") !== -1;

  /* 先全部收合，再決定是否展開目前點選的題目 */
  for (var i = 0; i < items.length; i++) {
    items[i].className = "faq-item";
    arrows[i].innerText = "▼";
  }

  if (!isOpen) {
    items[index].className = "faq-item open";
    arrows[index].innerText = "▲";
  }
}
