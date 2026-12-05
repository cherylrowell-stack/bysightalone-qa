# Investigating and verifying an Artwork performance regression

## Problem and investigation

A desktop Chrome run exceeded the existing 15-second budgets: Artwork search readiness under simulated 5G took 22.129 seconds, and the homepage load check took 18.775 seconds. These were separate failures requiring different explanations.

The trace showed the Artwork hero taking 21.683 seconds in the failed run, compared with about one second in another navigation. The homepage trace recorded 11.688 seconds in the connection phase even though the CDN reported a cache hit. Five subsequent homepage GETs from the Mac returned HTTP 200 in 0.210–0.895 seconds. Those observations did not justify attributing the homepage failure to image size alone.

## Change and release verification

The desktop Artwork WebP was resized with the same aspect ratio and framing, then deployed to WordPress on 5 December 2026 after backing up the original. The mobile hero was outside this change. The public preload URL was checked after the edge-cache purge to confirm it served the approved replacement byte for byte.

| Asset | Dimensions | Bytes |
| --- | --- | ---: |
| Original desktop hero | 1536 × 1024 | 427,482 |
| Deployed desktop hero | 1296 × 864 | 274,798 |

The verified saving is **152,684 bytes (35.7%)**. The deployed SHA-256 is `8c9050dda06b7e4834e84333782d724b92c4045d4329d59480e30ee9f48b7974`. Homepage code and cache settings were unchanged.

## Recorded Mac production retest

The two original desktop tests were repeated three times with one worker: **6 passed, 0 failed**.

| Measurement (seconds) | Prior failing run | Repeat 1 | Repeat 2 | Repeat 3 |
| --- | ---: | ---: | ---: | ---: |
| Artwork search, simulated 5G, cache disabled | 22.129 | 1.397 | 1.866 | 2.197 |
| Home load | 18.775 | 2.355 | 2.641 | 1.987 |
| Writing load | — | 2.477 | 1.706 | 1.772 |
| Artwork load | — | 2.710 | 3.217 | 2.427 |
| About load | — | 0.751 | 0.151 | 0.139 |

The four page rows are measurements inside one LOAD-01 test per repeat, not four separate tests. These dated results were reviewed from the updated source repository's main branch; they are not new runs performed by this portfolio update.

## Runnable coverage

[performance.spec.js](../specs/performance.spec.js) retains the existing 4G/5G network profiles and budgets: 30 seconds for 4G artwork-search readiness, 15 seconds for 5G readiness, and 15 seconds per normal page visit. JSON report attachments record the profile, readiness time, TTFB, DOM/load timings and slowest resources.

```sh
npm run test:performance
npm run test:desktop -- --grep 'NET-01 5G|LOAD-01' --workers=1 --repeat-each=3
```

See [the portfolio validation record](../results/2026-12-05.md) for the subsequent Windows desktop/mobile checks performed while adding this case study.

## What the evidence supports

The image byte reduction is directly verified. The timing improvement is observational: the failing run used two configured workers and the repeated retest used one. Network variability, connection setup, concurrency and caching can influence these measurements. The normal page visits share a browser context/cache, while the throttled checks disable the cache. These are lab browser timings, not field Core Web Vitals, Lighthouse scores or proof that this image change caused every timing improvement. The Mac retest covered desktop Chrome only; mobile Chrome emulation is recorded separately.
