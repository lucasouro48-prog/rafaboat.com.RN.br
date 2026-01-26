// ================= CONFIG PIX =================
const PIX_KEY = "7ef8be78-ee4d-48c1-a34c-c16d5b04967c";
const PIX_RECEIVER = "RAFA BOAT";
const PIX_CITY = "NATAL";

// ================= CRC16 =================
function crc16(payload) {
  let polinomio = 0x1021;
  let resultado = 0xFFFF;

  for (let i = 0; i < payload.length; i++) {
    resultado ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      resultado = (resultado & 0x8000)
        ? (resultado << 1) ^ polinomio
        : resultado << 1;
      resultado &= 0xFFFF;
    }
  }
  return resultado.toString(16).toUpperCase().padStart(4, "0");
}

// ================= EMV PIX =================
function gerarPixCopiaECola(valor) {
  const valorFormatado = Number(valor).toFixed(2);

  const payload =
    "000201" +
    "010212" +
    "26" +
    ("0014BR.GOV.BCB.PIX" +
      "01" + PIX_KEY.length.toString().padStart(2, "0") + PIX_KEY).length
      .toString()
      .padStart(2, "0") +
    "0014BR.GOV.BCB.PIX" +
    "01" + PIX_KEY.length.toString().padStart(2, "0") + PIX_KEY +
    "52040000" +
    "5303986" +
    "54" + valorFormatado.length.toString().padStart(2, "0") + valorFormatado +
    "5802BR" +
    "59" + PIX_RECEIVER.length.toString().padStart(2, "0") + PIX_RECEIVER +
    "60" + PIX_CITY.length.toString().padStart(2, "0") + PIX_CITY +
    "62070503***" +
    "6304";

  const crc = crc16(payload);
  return payload + crc;
}

// ================= HORÁRIOS =================
function generateTimes() {
  const times = [];
  let h = 9, m = 0;
  while (h < 17) {
    times.push(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`);
    m += 20;
    if (m >= 60) { h++; m -= 60; }
    if (h === 16 && m > 20) break;
  }
  if (!times.includes("16:20")) times.push("16:20");
  return times;
}

document.addEventListener("DOMContentLoaded", () => {

  const people = document.getElementById("people");
  const payment = document.getElementById("payment");
  const totalBox = document.getElementById("total");
  const pixBox = document.getElementById("pixBox");
  const pixQr = document.getElementById("pixQr");
  const pixCopy = document.getElementById("pixCopy");
  const timeSelect = document.getElementById("time");

  generateTimes().forEach(t=>{
    const o=document.createElement("option");
    o.value=t; o.textContent=t;
    timeSelect.appendChild(o);
  });

  function calcular() {
    const pessoas = parseInt(people.value) || 0;
    const adicional = (payment.value === "credit" || payment.value === "debit") ? 5 : 0;

    const total =
      pessoas * 70 +
      pessoas * 10 +
      pessoas * adicional;

    totalBox.textContent = `R$ ${total.toFixed(2).replace(".", ",")}`;

    if (payment.value === "pix" && total > 0) {
      const copiaCola = gerarPixCopiaECola(total);
      pixQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(copiaCola)}`;
      pixCopy.value = copiaCola;
      pixBox.style.display = "block";
    } else {
      pixBox.style.display = "none";
    }
  }

  people.addEventListener("input", calcular);
  payment.addEventListener("change", calcular);
  calcular();

});

