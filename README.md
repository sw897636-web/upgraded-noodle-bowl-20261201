# One Pack, One Seriously Upgraded Bowl

[![make.fun](https://make.fun/badge/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4.svg)](https://make.fun/bounty/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4)
[![rank](https://make.fun/badge/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4/sw897636-web/upgraded-noodle-bowl-20261201/rank.svg)](https://make.fun/bounty/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4)
[![reward](https://make.fun/badge/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4/sw897636-web/upgraded-noodle-bowl-20261201/reward.svg)](https://make.fun/bounty/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4)

Entry for the [make.fun bounty "One Pack, One Seriously Upgraded Bowl"](https://make.fun/bounty/u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4): one complete upgraded recipe for a single pack of instant noodles.

## The bowl

Miso brown-butter chicken ramen: the seasoning sachet becomes a broth boosted with white miso, brown butter, sesame oil and grated garlic; thin pork belly seared on high heat; cabbage and sweetcorn charred in the pork fat; a 6:30 jammy egg; noodles cooked apart so they never drink the broth and go soggy; finished with chilli crisp, spring onions, sesame and lime.

## How it works

`main.ts` (Node 22, standard library only) holds five drafted recipes, scores each against the judge's five criteria in order — completeness for one single pack, delicious layered flavour, inventive upgrade, beginner-cookability, concrete variations and tips — and writes the winner to `/output/entry.txt`.

Run it:

```sh
node main.ts
```

The output is deterministic: two runs produce byte-identical files. The winning recipe is 914 characters (918 bytes), inside the 1–1000 character gate.

## Files

- `main.ts` — the entrypoint: candidate recipes, scoring, output.
- `entry.txt` — the final recipe, byte-identical to the program's output.
- `LICENSE` — MIT.
