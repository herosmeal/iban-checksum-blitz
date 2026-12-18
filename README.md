# iban-checksum-blitz

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/herosmeal/iban-checksum-blitz/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/herosmeal/iban-checksum-blitz/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fast bulk IBAN checksum validator in Node: one pass over the raw input bytes, answers written straight into a preallocated buffer, and the ISO 13616 mod-97 reduction deferred by accumulating up to 15 converted digits in a double before folding them in. The rearrangement needs no second pass — the first four characters always convert to exactly 6 digits, so the moved prefix folds in with a single multiply by 10^6 mod 97. Each line is answered `CC VALID`, `CC INVALID`, or `XX INVALID` when its first two non-space characters are not both ASCII letters; validity is 15–34 characters matching `/^[A-Z]{2}\d{2}[A-Z0-9]+$/` with rearranged mod-97 equal to 1, no country table. Standard library only, no network. It reads the single file in `MAKEFUN_INPUT_DIR` (fallback `/input`) and writes the matching `.out` file in `MAKEFUN_OUTPUT_DIR` (fallback `/output`).

## Run it

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=k2gx7yjv&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
