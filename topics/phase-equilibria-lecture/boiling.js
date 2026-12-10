"use strict";

const tripleTemperature = 273.16;
const criticalTemperature = 647.096;
const criticalPressure = 22064;
const gasConstant = 8.314462618;

// IAPWS SR1-86(1992), Eq. (1). Pressure is in kPa and temperature in kelvins.
function saturationPressure(temperature) {
  const tau = 1 - temperature / criticalTemperature;
  const exponent = -7.85951783 * tau + 1.84408259 * tau ** 1.5
    - 11.7866497 * tau ** 3 + 22.6807411 * tau ** 3.5
    - 15.9618719 * tau ** 4 + 1.80122502 * tau ** 7.5;
  return criticalPressure * Math.exp(criticalTemperature / temperature * exponent);
}

function saturationTemperature(pressure) {
  let lower = tripleTemperature;
  let upper = criticalTemperature;
  while (upper - lower > 1e-8) {
    const middle = (lower + upper) / 2;
    if (saturationPressure(middle) < pressure) {
      lower = middle;
    } else {
      upper = middle;
    }
  }
  return (lower + upper) / 2;
}

const form = document.querySelector("#boiling-form");
const pressureInput = document.querySelector("#boiling-pressure");
const result = document.querySelector("#boiling-result");

function calculateBoilingPoint() {
  const pressure = pressureInput.valueAsNumber;
  const reference = saturationTemperature(pressure);
  const quantity = pressure === criticalPressure ? "临界温度" : "饱和温度";
  const referenceText = `${pressure} kPa · IAPWS ${quantity} ${(reference - 273.15).toFixed(2)} °C`;
  if (pressure >= 20 && pressure <= 200) {
    const estimate = 1 / (1 / 373.15 - (gasConstant / 40700) * Math.log(pressure / 101.325));
    const difference = estimate - reference;
    const signedDifference = `${difference >= 0 ? "+" : "−"}${Math.abs(difference).toFixed(2)}`;
    result.value = `${referenceText} · 克劳修斯–克拉佩龙 ${(estimate - 273.15).toFixed(2)} °C · 近似值减参考值 ${signedDifference} K`;
  } else {
    result.value = `${referenceText} · 近似对算区间为 20–200 kPa`;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateBoilingPoint();
});

for (const preset of form.querySelectorAll("[data-pressure]")) {
  preset.addEventListener("click", () => {
    pressureInput.value = preset.dataset.pressure;
    calculateBoilingPoint();
  });
}

calculateBoilingPoint();
form.hidden = false;
