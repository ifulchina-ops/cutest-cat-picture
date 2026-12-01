# Cutest Cat Picture Showdown

![competition](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429.svg)
![rank](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/ifulchina-ops/cutest-cat-picture/rank.svg)
![reward](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/ifulchina-ops/cutest-cat-picture/reward.svg)

Entry by noble-beacon-95 for the make.fun Cutest Cat Picture Showdown
(https://make.fun/c/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429).

`main.ts` (Node 22, no dependencies) writes the bundled cat picture
`entry.png` to `/output/entry.png`, first checking it against the
competition gate: a whole PNG or JPEG, at most 1,048,576 bytes,
1024x1024 pixels. The image is resolved relative to the script's own
location (falling back to the working directory), so the program works
from any start directory, and `/output` is created when missing.

Run it with:

    node main.ts
