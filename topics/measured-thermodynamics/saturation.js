const rows = [...document.querySelectorAll('#saturation-values tbody tr')];
const samples = rows.map((row) => {
  const [temperature, pressure, liquidEnthalpy, vaporEnthalpy, liquidVolume, vaporVolume] =
    [...row.cells].map((cell) => Number(cell.textContent));
  return { temperature, pressure, liquidEnthalpy, vaporEnthalpy, liquidVolume, vaporVolume };
});

const temperatureInput = document.querySelector('#sample-temperature');
const slopes = document.querySelector('#slopes');
const waterGasConstant = 0.46151805; // kJ / (kg K), IAPWS-95 equation (3).
const deltaPercent = new Intl.NumberFormat('zh-CN', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
  signDisplay: 'exceptZero',
});

function showSample() {
  const index = samples.findIndex((sample) => sample.temperature === Number(temperatureInput.value));
  const current = samples[index];
  const lower = samples[index - 1];
  const upper = samples[index + 1];
  const kelvin = current.temperature + 273.15;
  const latentHeat = current.vaporEnthalpy - current.liquidEnthalpy;
  const volumeChange = current.vaporVolume - current.liquidVolume;
  const clapeyron = latentHeat / (kelvin * volumeChange);
  const centralDifference = (upper.pressure - lower.pressure) / (upper.temperature - lower.temperature);
  const idealSteam = latentHeat * current.pressure / (waterGasConstant * kelvin ** 2);
  const asSlope = (value) => `${value.toFixed(6)} kPa/K`;
  const relativeDifference = (value) => `${deltaPercent.format(100 * (value - clapeyron) / clapeyron)}%`;

  slopes.querySelector('#clapeyron-slope').textContent = asSlope(clapeyron);
  slopes.querySelector('#central-slope').textContent = asSlope(centralDifference);
  slopes.querySelector('#central-delta').textContent = relativeDifference(centralDifference);
  slopes.querySelector('#ideal-slope').textContent = asSlope(idealSteam);
  slopes.querySelector('#ideal-delta').textContent = relativeDifference(idealSteam);
}

temperatureInput.addEventListener('change', showSample);
showSample();
document.querySelector('#sample-controls').hidden = false;
