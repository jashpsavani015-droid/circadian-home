# Contributing to Circadian Home

Start with the [browser demo](https://jashpsavani015-droid.github.io/circadian-home/). No account or hardware is needed to run it.

## First experiment

Choose Living room, set wake to 07:00 and bedtime to 23:00, select Occupied, Clear sky and Automatic curtains. At noon the display should show 83% opening and 0.25% lamp power. Switch to Always open and check that the lamp drops to zero. Export the selected room CSV. Summing the adaptive_Wh column should give 36.9 Wh to one decimal place.

If something differs, [report what you saw](https://github.com/jashpsavani015-droid/circadian-home/issues/new/choose). Include the room, schedule, time and settings. Omit private details and credentials.

## Make a change

1. Fork the repository and create a branch from main. Keep one behaviour change per pull request.
2. Edit the browser UI or adapter in index.html. Lighting model changes belong in the library. For R2, edit templates, never the generated demo directory. Keep the MQTT placeholder and embedded Wokwi copies consistent.
3. Run these commands from the repository root with Node.js 22. Install the pinned package before testing. Run `npm run sync` after a package update. Avoid hand-editing the generated block.

```sh
npm ci --ignore-scripts
npm test
```

4. Include a regression case for model changes. For UI work, check keyboard access and a narrow screen. Describe what you tested, including any untested hardware or browser paths.
5. Explain the observed behaviour, expected result and your change in the pull request. Use synthetic inputs. Avoid personal schedules or screenshots that reveal account information.

## Useful areas to explore

- Make the energy graph easier to read with a screen reader.
- Add a reproducible daytime absence schedule to the R3 forecast. Preserve the existing default and compare against the R2 away cases.
- Test how saved settings behave when storage is unavailable or a user upgrades browsers.

The parity check compares automatic curtains, timed daylight and the same room settings. A deliberate difference between versions should be documented and covered by a targeted test.
