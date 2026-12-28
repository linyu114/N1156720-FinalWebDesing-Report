/* Page 08 外幣換匯計算邏輯（以 1 單位外幣折合台幣為基準） */
var twdRate = {
  TWD: 1,
  USD: 32.10,
  JPY: 0.206,
  EUR: 34.80,
  KRW: 0.024,
  GBP: 40.50,
  HKD: 4.12
};

function convertMoney() {
  var amount = parseFloat(document.getElementById("amount-in").value);
  var fromCur = document.getElementById("from-cur").value;
  var toCur = document.getElementById("to-cur").value;
  var outBox = document.getElementById("amount-out");
  var info = document.getElementById("rate-info");

  if (isNaN(amount)) {
    outBox.value = "";
    info.innerText = "請輸入數字金額";
    return;
  }

  /* 先換成台幣，再換成目標幣別 */
  var inTwd = amount * twdRate[fromCur];
  var result = inTwd / twdRate[toCur];
  var unitRate = twdRate[fromCur] / twdRate[toCur];

  outBox.value = result.toFixed(2);
  info.innerText = "參考匯率：1 " + fromCur + " ≈ " + unitRate.toFixed(4) + " " + toCur;
}

function swapCurrency() {
  var fromSel = document.getElementById("from-cur");
  var toSel = document.getElementById("to-cur");
  var temp = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value = temp;
  convertMoney();
}

/* 頁面載入先計算一次 */
convertMoney();
