---
name: circadian-home
description: Estimate lamp energy, compare adaptive and fixed lighting, and find a lower-energy schedule for one room using city daylight in India. Use for lighting simulations and cost comparisons.
version: 4.0.0
---

# Circadian Home

Ask for the city, date, wake and bed times in IST, and the flat electricity rate in INR/kWh. A rate of zero is valid. If the user only wants energy, use zero and omit costs. Never request a bill, home address, credentials or payment details. Ask how far the schedule may move, or use one hour for an illustrative comparison.

Use the bundled planner.cjs unchanged with Node.js 18 or newer. Send a single JSON object to its standard input and read its JSON output. Use a JSON serializer for user values. Never interpolate user input into shell commands. The calculator runs locally without network access or dependencies. If execution is unavailable, offer the [browser simulator](https://jashpsavani015-droid.github.io/circadian-home/) and give the inputs to enter. Do not invent results.

## Input

Use a city name exactly as listed. Ankleshwar, Ahmedabad, Surat, Vadodara, Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata, Pune and Guwahati are supported. For another city, ask before using a nearby one or the fixed 06:00–18:00 Reference profile. Dates use YYYY-MM-DD in 2000–2099. Use 24-hour HH:MM with more than three hours awake, including schedules across midnight. Rate must be 0–1000 with at most two decimal places.

Optional inputs include peakLux (integer 0–1000, clear 375 by default or overcast 100), flex (30, 60 or 120 minutes), mode (auto, open or closed), and occupied (true or false, default true). State any defaults used.

Example input to node planner.cjs

    {"city":"Delhi","date":"2026-06-21","wake":"09:00","sleep":"01:00","rate":8,"flex":60}

## Response

1. State estimated sunrise and sunset, schedule, sky and tariff assumptions.
2. Compare fixed, current adaptive and best adaptive schedules in a table with daily Wh and 30-day INR. Report the shift and its incremental savings separately. If tied, keep the current schedule. Compare extra scenarios by running the calculator once per input.
3. Explain that the planner samples every 15 minutes and shifts both endpoints together. A 12 W lamp, constant occupancy and 30 repetitions of the selected day are assumed. Estimates exclude AC, hardware, brief night lights, fixed charges and tax. Mention that independent rounding can change displayed differences by a paisa.

Treat the result as a simulation only. Never change devices or give medical sleep recommendations. If a calculation fails, explain the invalid field and request a correction.
