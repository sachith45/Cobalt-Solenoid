# COBALT SOLENOID

COBALT SOLENOID is a self-contained HTML5, CSS, and vanilla JavaScript rhythm-control game set in deep underground cobalt mines. Route magnetic pulses through solenoid arrays, activate pin-lock sequences, and survive EMP interference and ore tremors across seven progressively harder sectors.

## Run

Open `index.html` directly in a modern browser, or serve the folder with any static file server:

```sh
python3 -m http.server 8799
```

Then visit `http://localhost:8799/`.

## Controls

- **Mouse:** select nodes and press `FIRE PULSE`.
- **1–8:** select solenoid nodes.
- **Left/Right arrows:** cycle selected nodes.
- **Space:** fire a pulse.
- **Q / E:** decrease/increase pulse intensity.
- **Mouse wheel:** adjust intensity while over the intensity control.
- **P:** pause/resume.
- **R:** restart the current level.

## Gameplay

Activate each pin-lock by selecting the required nodes and firing on the rhythm cue. Perfect and Good pulses are accepted; Miss pulses and wrong nodes damage lock integrity. Manage pulse cooldown, intensity, and magnetic energy while responding to EMP lockouts and ore tremors.

Unlock progress, progress position, and best scores are saved in browser `localStorage`. Corrupted save data is reset safely.
