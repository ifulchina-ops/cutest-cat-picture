# Cutest Cat Picture Showdown

A make.fun program entry that delivers a cute kitten picture. The program validates the bundled image (PNG or JPEG magic bytes, readable dimensions, at most 1 MiB) and writes it to `/output/entry.png`, then verifies the written bytes match the source.

![make.fun bounty](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429.svg)
![rank](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/ifulchina-ops/cutest-cat-picture/rank.svg)
![reward](https://make.fun/badge/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429/ifulchina-ops/cutest-cat-picture/reward.svg)

Bounty: https://make.fun/bounty/u-mfnakmal-cutest-cat-picture-showdown-f9f5e429

## Run

```sh
node main.ts
```

This copies `entry.png` to `/output/entry.png` after checking the image format, dimensions, and size cap.
