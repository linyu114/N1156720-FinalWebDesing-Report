/* Page 04 點擊手機圖片放大預覽 */
function zoomPhone(imgEl) {
  document.getElementById("zoom-img").src = imgEl.src;
  document.getElementById("zoom-title").innerText = imgEl.alt;
  document.getElementById("phone-modal").className = "phone-modal open";
}

function closePhoneZoom() {
  document.getElementById("phone-modal").className = "phone-modal";
}
