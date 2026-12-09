## verdict

1. **Resolved — sub-display-precision exposure and narrative.** Reopened the same `many-holdings-1440.png`, `many-holdings-390.png` and `many-holdings-320.png` paths. Legends and primary rows now show positive tiny weights as <0.1%; deltas preserve their direction with +<0.01 pp and −<0.01 pp. The deterministic insight describes an increase/decrease of less than 0.1 percentage points instead of displaying false-zero endpoints or calling the decrease unchanged. `many-holdings-expanded-1440.png` also shows threshold values and directional deltas throughout the expanded comparison. The longer threshold values remain legible at 390px and 320px.

2. **Regression check — clear.** `portfolio-1440.png` retains the ordinary $10,000 → $15,000 comparison and 20.0% → 46.7% NVIDIA exposure. `zero-investment-1440.png` shows unchanged endpoints, unsigned 0.00 pp in all four rows and the explicit zero-investment explanation. No material regression from this correction is visible in the supplied captures.

## remaining

Clear for the scored precision fix. This ship verdict covers the scored fix, not a new review of the whole surface. The prior review's wireframe-image and external QUALITY BAR comparison limitations remain.

disposition: ship
