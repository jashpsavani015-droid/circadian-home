# Circadian Home R4

[![npm package](https://img.shields.io/npm/v/circadian-home-core)](https://www.npmjs.com/package/circadian-home-core)
[![Monthly npm downloads](https://img.shields.io/npm/dm/circadian-home-core)](https://www.npmjs.com/package/circadian-home-core)
[![Controller checks](https://github.com/jashpsavani015-droid/circadian-home/actions/workflows/checks.yml/badge.svg)](https://github.com/jashpsavani015-droid/circadian-home/actions/workflows/checks.yml)

Explore a day in three simulated rooms. Move the clock, change the sky, adjust a sleep schedule and see how each choice changes the lamp, curtains and estimated electricity cost. The simulator includes a local copy of the lighting library and works offline.

**[Open the browser simulator](https://jashpsavani015-droid.github.io/circadian-home/)** · [Download the project](https://github.com/jashpsavani015-droid/circadian-home/archive/refs/heads/main.zip)

For offline use, extract the ZIP and open [index.html](index.html) in your browser. No installation, ESP32 or network connection is required. Room settings and the electricity rate are stored locally when browser storage is available. R4 keeps valid settings and restores defaults for damaged fields. Wake and sleep times reset together if the schedule is invalid. Reloading clears the temporary night light and recalculates the thermostat state.

[Contribute](CONTRIBUTING.md) · [Report a problem](https://github.com/jashpsavani015-droid/circadian-home/issues/new/choose) · [Releases](https://github.com/jashpsavani015-droid/circadian-home/releases)

## Node-RED lighting planner

Try the R4 model in a flow without an ESP32, cloud account or API key. Requires Node-RED 4+ and Node.js 18+ with a compatible Node-RED runtime. The node simulates a single 12 W lamp and never commands a device.

1. Download the [Node-RED package](https://github.com/jashpsavani015-droid/circadian-home/releases/download/node-red-v0.1.0/jashpsavani015-droid-node-red-circadian-home-0.1.0.tgz). To build from the repository, run `npm ci` then `npm run pack:node-red`.
2. From your Node-RED user directory (usually `~/.node-red`), run `npm install /path/to/jashpsavani015-droid-node-red-circadian-home-0.1.0.tgz` using the downloaded file’s absolute path. Restart Node-RED.
3. Choose **Import → Examples → @jashpsavani015-droid/node-red-circadian-home → lighting-example** or import [the example JSON](https://github.com/jashpsavani015-droid/circadian-home/blob/main/lighting-example.json). Deploy, click the Inject button and open Debug.

The Delhi example compares nine schedules and moves 09:00–01:00 to 08:00–00:00. At ₹8/kWh it estimates ₹1.34 less over 30 days. Change the tariff, city and maximum shift in the editor or override them in the message. Send a JSON object in `msg.payload` like this one.

```json
{"city":"Delhi","date":"2026-06-21","wake":"09:00","sleep":"01:00","rate":8,"flex":60}
```

Times use IST. Set flex to 30, 60 or 120 minutes. Optional fields include peakLux (0–1000), occupied (boolean) and mode (auto, open or closed). The result replaces msg.payload and preserves the topic. Compare current.dailyWh, best.dailyWh, fixedDailyWh and shiftSavings30DaysINR. Invalid inputs go to a Catch node. All cost estimates exclude taxes, fixed charges and other appliances.

[Report a reproducible issue](https://github.com/jashpsavani015-droid/circadian-home/issues/new/choose) with Node-RED and Node.js versions, a sample message and expected output. Remove credentials and personal information first.

## Plan lighting with local daylight

Choose one of 12 Indian cities and a date. R4 estimates local sunrise and sunset in IST using [NOAA’s fractional-year equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) and approximate city coordinates. The clock defaults to 16:00. **Now** selects the current IST date and time. The simulated sky follows a half-sine curve between sunrise and sunset. Weather, terrain and building shadows are not measured. **R3 reference** restores the original 06:00–18:00 window.

Enter your own flat energy rate in ₹/kWh. The simulator remembers separate values by city on this device. The starting ₹8 is illustrative. The projection excludes fixed charges, taxes and tiered billing. Reloading selects today's date and preserves room settings. The CSV includes the selected location, date, rate, solar times and both cost series.

Choose a maximum shift of 30, 60 or 120 minutes in the room schedule panel. R4 compares both earlier and later schedules at 15-minute intervals with unchanged waking duration. Ties favour the smallest shift. **Apply** changes only the selected simulated room. **Undo** restores its previous times until a reload, reset or manual edit.

**Try an overnight schedule.** Select Delhi, 21 June 2026, clear sky and automatic curtains. With the living room occupied, set 09:00–01:00 at ₹8/kWh. A one-hour search compares nine schedules. Moving to 08:00–00:00 reduces estimated daily lamp use from 37.32 to 31.73 Wh. This model compares energy only and makes no health recommendations.

## Run the agent skill

[Download the skill ZIP](https://github.com/jashpsavani015-droid/circadian-home/releases/download/v4.0.0/circadian-home-skill.zip) or use [SKILL.md](SKILL.md), [planner.cjs](planner.cjs) and [LICENSE](LICENSE) together. The calculator requires Node.js 18+ with no package install, API keys or network connection. Run this from the repository root in a POSIX shell.

```sh
echo '{"city":"Delhi","date":"2026-06-21","wake":"09:00","sleep":"01:00","rate":8,"flex":60}' | node planner.cjs
```

The CLI reads one JSON object on standard input. It compares one room with a fixed baseline and reports shift savings separately. The browser and CLI share the same model. Edit the model in index.html or the CLI adapter in skill-entry.txt, then run `npm run sync` and `npm test`. The published npm package retains the original reference sky. R4 supplies city-specific readings to that controller.

## Try these experiments

1. **Compare curtain strategies.** Select R3 reference under City. In the living room, choose Clear sky. At noon, automatic curtains open to 83%. The lamp supplies the small shortfall. Choose Always open to reproduce the R2 daylight study. For the default 07:00–23:00 schedule, daily lamp use changes from 37.1 Wh to 36.9 Wh.
2. **Explore a sleep schedule.** Select Bedroom and open Schedule. Set a bedtime, move the clock past it and activate Night light. It runs at 2% for 30 real seconds. The thermostat uses a half-degree start band and stops at the setpoint.
3. **Estimate a bill.** Set the flat rate in ₹/kWh. Switch from Selected room to All rooms, toggle occupancy and export the 96 quarter-hour samples. At ₹8/kWh, a 12 W lamp at full output for 16 hours each day costs ₹46.08 across 30 days.

The graph recalculates a representative day from current settings. Occupancy stays constant for the forecast. Daily energy equals the sum of quarter-hour power samples multiplied by 0.25 h. Costs include the simulated lamps only. The 30-second light is excluded from the forecast. The default ₹8 rate is editable and illustrative.

## Use the lighting model in your project

Install [circadian-home-core](https://www.npmjs.com/package/circadian-home-core) in a Node.js project. Version 0.1.0 includes TypeScript declarations and has no runtime dependencies.

```sh
npm install circadian-home-core@0.1.0
```

Save this as room.mjs and run `node room.mjs`.

```js
import { calculateLighting, simulateDay } from 'circadian-home-core';

const now = calculateLighting({ time: '12:00', daylightLux: 125 });
console.log(now.brightness, now.powerWatts); // 37.5%, 4.5 W

const day = simulateDay({
  peakLux: 375,
  occupied: minute => minute < 540 || minute >= 1020,
  ratePerKWh: 8
});
console.log(day.energyWh, day.cost30Days); // 30.51 Wh per day, ₹7.32 over 30 days
```

Use `daylightLux` for a single window reading. Use `peakLux` for the maximum of a simulated day. The callback models a room left vacant from 09:00 to 17:00. The browser forecast uses constant occupancy. [Compare the scenarios](example.mjs) with `npm run example` after installing project dependencies.

## Development

R4 runs the npm lighting model offline. It sends no MQTT commands. The R2 Node-RED and Wokwi setup remains available below.

Run the full suite with Node.js 22 from the repository root.

```sh
npm ci --ignore-scripts
npm test
npm run example
```

The lockfile pins the registry release. After updating the package, run `npm run sync` to refresh the embedded module in index.html. Commit the updated lockfile and page together. The sync check fails if they drift. [Adapter tests](test-core.mjs) compare the browser and npm interfaces across 69,120 minute samples and 48 daily profiles.

[The cross-version test](test-parity.js) compares phase, curtain position, lamp brightness and power every minute across a standard and an overnight schedule, each with occupied and vacant rooms. The 5,760 comparisons check model consistency. They do not validate sensor accuracy or physical energy savings.

[The R3 checks](test-r3.js) exercise the model embedded in index.html, including midnight schedules, temperature hysteresis, vacancy, the original four study cases and combined room totals. When reporting a discrepancy, include your browser, room, time, curtain mode and steps to reproduce it. For changes to the lighting rules, add a regression case and document any difference from R2.

---

## Circadian Home R2

A simulated smart room that adjusts its lamps and curtains to daylight, switches heating and cooling indicators with hysteresis, and lights a bedside path for 30 seconds after movement.

**Project team** · Jehan Varachhawala, Arya Ghosalkar and Jash Savani  
**Supervisor** · Dr. Dattatray Sawant · Smart System Communications · Mechatronics Engineering

## Try a daylight experiment

At noon with the window sensor enabled, raise the simulated window reading from 1 to 125 lx. The controller drops the day lamp from **62.3% to 37.5%**. At 500 lx it also moves the curtain to 62% open. All three cases yield the same estimated 250 lx melanopic equivalent daylight illuminance (mEDI).

| Window reading | Curtain open | Day lamp | Modelled daylight mEDI |
| ---: | ---: | ---: | ---: |
| 1 lx | 100% | 62.3% | 0.8 lx |
| 125 lx | 100% | 37.5% | 100 lx |
| 500 lx | 62% | 0.5% | 248 lx |

The model multiplies sensed lux by 0.8, caps the result at 1,000 and scales it by curtain opening. The lamp supplies the remaining target, up to 400 lx mEDI at full daytime output. These assumed conversions illustrate control logic. They do not establish physiological effects or measured exposure.

## Run locally

Use Node.js 22 or another compatible modern Node.js release. From the extracted repository root, run the checks first. They require no npm packages.

```sh
node test.js
node setup.js
```

Install Node-RED with `npm install -g node-red` if needed. On Windows open **demo/Start_Room.cmd**. On macOS or Linux run the following from the project root.

```sh
cd demo
node-red --settings "$PWD/settings.js" --userDir "$PWD/.runtime-R2" --port 1890 "$PWD/flows.json"
```

Open [the room](http://127.0.0.1:1890/circadian) and try the clock at 07:00, 12:00, 20:00 and 23:00. Select Good night and activate navigation to see the dim warm lamp. See [the demo guide](DEMO.txt) for more scenarios. Stop the server with Ctrl+C. The default setup disables MQTT input and output.

## Connect the Wokwi ESP32

1. From the repository root run `node setup.js --mqtt` **instead of** the local setup. If switching modes, stop Node-RED and move the existing demo folder aside first. Each new demo uses a different topic prefix.
2. Start Node-RED as above. Create an ESP32 Arduino project in Wokwi and copy **demo/Wokwi** files into it. The generated Copy_Files.html helper contains the sketch and circuit. Use libraries.txt for ArduinoJson, PubSubClient and LiquidCrystal I2C.
3. Start simulation. When the LCD says “Waiting for room”, enable **Simulated ESP32** in the dashboard. Choose Daytime and Auto + Window sensor. Adjust the LDR and compare with the table.
4. At a 24 °C setpoint, try 22, 23.8, 24 and 28 °C. Expect heating, heating, idle and cooling. In Sleep, move from 200 cm to 50 cm to trigger navigation. Return to at least 90 cm to rearm.

The optional demo uses the public, unencrypted broker broker.hivemq.com on port 1883. Topic separation avoids accidental overlap but provides no access control. Use synthetic data only and keep physical actuators disconnected. The broker may connect as soon as the MQTT-enabled flow starts.

## Signal path

The ESP32 publishes temperature, distance and daylight on the **sensors** topic. Node-RED selects the phase, computes the curtain and lamp settings and sends **output**. The ESP32 drives the simulated outputs and replies on **ack**. Sensor data expires after six seconds. A command timeout switches off lamp and climate LEDs on the ESP32.

| Simulated component | ESP32 GPIO |
| --- | --- |
| LDR / NTC | 35 / 34 |
| Ultrasonic trigger / echo | 23 / 4 |
| Curtain servo | 18 |
| Warm / daylight LEDs | 25 / 26 |
| Heating / cooling LEDs | 32 / 33 |
| LCD SDA / SCL | 21 / 22 |

## Reproduce the energy study

The [test harness](test.js) executes the project's actual Node-RED function bodies with an in-memory context and a controlled clock. It checks five scheduled times, three light levels, thermostat transitions, stale readings, navigation expiry, vacancy and four daily profiles. It does not start Node-RED or compile the firmware.

| Sky | Occupancy | Adaptive lamp | Fixed lamp |
| --- | --- | ---: | ---: |
| Clear | Home | 36.9 Wh | 192 Wh |
| Overcast | Home | 82.3 Wh | 192 Wh |
| Clear | Away 09–17 | 30.5 Wh | 96 Wh |
| Overcast | Away 09–17 | 37.7 Wh | 96 Wh |

Each day has 96 quarter-hour samples. The fixed baseline draws 12 W throughout occupied waking hours (07:00–23:00 by default). Adaptive power scales linearly with brightness. The study excludes HVAC, control electronics and servo energy. All figures are simulations.

## R2 development

Edit [the flow template](templates/flows.json) and [firmware](templates/Wokwi/sketch.ino) in templates. Keep the DEMOID placeholder consistent across MQTT topics and refresh the embedded copies in Copy_Files.html if editing the sketch or diagram. Generated demo files are ignored by Git. Rerun tests and generate a fresh demo after changes.

## License

[MIT License](LICENSE)
