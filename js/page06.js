/* Page 06 北商重量訓練室預約登記確認 */
function submitBooking(event) {
  event.preventDefault();

  var name = document.getElementById("f-name").value;
  var sid = document.getElementById("f-id").value;
  var phone = document.getElementById("f-phone").value;
  var date = document.getElementById("f-date").value;
  var slot = document.getElementById("f-slot").value;
  var msg = document.getElementById("result-msg");

  msg.innerHTML =
    "<b>登記成功！請於入場時出示本校有效證件。</b><br />" +
    "姓名：" + name + "（" + sid + "）｜手機：" + phone + "<br />" +
    "登記日期：" + date + "｜預約時段：" + slot;
  msg.style.display = "block";
}

function clearBooking() {
  document.getElementById("result-msg").style.display = "none";
}
