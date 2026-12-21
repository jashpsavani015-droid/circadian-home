import { calculateLighting, simulateDay } from 'circadian-home-core';

const lamp = calculateLighting({ time: '12:00', daylightLux: 125 });
console.log('At noon', lamp.brightness + '% brightness,', lamp.powerWatts + ' W');

for (const [scenario, occupied] of [
  ['Home all day', true],
  ['Away 09:00–17:00', minute => minute < 540 || minute >= 1020]
]) {
  const day = simulateDay({ occupied, peakLux: 375, ratePerKWh: 8 });
  console.log(scenario, day.energyWh + ' Wh/day, ₹' + day.cost30Days.toFixed(2) + ' per 30 days');
}
