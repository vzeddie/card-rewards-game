# Swipe & Scheme

## Five-stop Passport

The default run is a 20-week campaign. Start with one card from a draft, or choose three in Custom Mode. **Single trip** keeps all five destinations independently playable. Existing single-trip saves still work.

| Stop | Target |
| --- | ---: |
| 5-day cruise | 140,000 PT |
| Resort week | 245,000 PT |
| World tour | 295,000 PT |
| Luxury Rail Expedition | 345,000 PT |
| Private Island Retreat | 430,000 PT |

Scoring is the same on every trip, including Endless Vacation. The destination sets the target. Weekly promotions, card offers, merchant loyalty and vouchers work throughout the run. Existing receipts and balances keep previously earned points. Unpaid carts use the current scoring rules.

Passport and Single trip use the same goals. Unfinished months use the current targets. Completed months and recent results keep their original targets.

Check the goal at the end of week 4, including any exchanges. Miss it and the run ends. Surplus points expire on departure. Credits (including debt), cards, boosts, family status, Market Influence, Signature partners and unused single-use perks travel with you. Every stop has three upgrade shops, fresh loyalty, calendar, raises and monthly effects. A new stop starts with a normal payday. Earlier stops remain in the ledger. Replaying the seed restarts the whole Passport with its original pool.

### Travel scenery

Each Passport stop has its own illustrated backdrop. Endless Vacation follows the six postcards from overwater bungalows through the lunar resort, with a new sky and star pattern each time the sequence repeats. The artwork follows the destination independently of the market seed. Turn on reduced motion on your device to keep the scenes still.

### Endless Vacation

Book Private Island at the end of a Passport to retire or continue with your build. A missed vacation ends the run and preserves the Passport win. Each new four-week month carries the ordinary Passport benefits and starts a new seeded market. The Passport records the furthest vacation reached and the furthest booked separately. Recent runs keep one entry for the whole campaign.

| Vacation | Goal |
| --- | ---: |
| 6 | 460,000 PT |
| 7 | 510,000 PT |
| 8 | 580,000 PT |
| 9 | 670,000 PT |
| 10 | 780,000 PT |
| 11 | 910,000 PT |

There is no final vacation. For vacation number V, the target is 430,000 + 10,000 × (V − 5) × (V − 3). Six illustrated destinations repeat in order.

### Wallet Expansion

Each between-week shop after World Tour in a Passport has an independent seeded 10% chance of offering a sixth slot for 20,000 PT, including in Endless Vacation. The offer is extra and stays fixed through reveals and reloads. The purchase opens the other side of the wallet, with a pocket above a fictional club ID. The player still buys the card separately. The new capacity lasts until the run ends. Five-card milestones stay at five. Vault needs all available slots filled.

[Try both features in a separate playtest](https://vzeddie.github.io/card-rewards-game/?dev=1&preview=endless). This isolated save opens at the final Island shop with simulated balances and a seeded expansion offer. Buy it, add a card, start week 4, then end the week to continue. Reset Everything in this playtest to restore its starting position.

### Adding to the cart

Adding a deal sends its picture to the cart and confirms the payment card, item count and any highlighted effect. The confirmation reserves stock. Points post at checkout. Sound follows the game’s sound setting and the flight respects reduced motion.

### New rewards

- Exchange twice in one stop to unlock Overdraft. It lets market purchases take the balance down to −2,000 CR. Your next payday clears any outstanding debt. No extra payday or debt settlement follows the final stop.
- Redeem loyalty at three different merchants in one stop to unlock Ambassador. Shopping at a stamp vendor adds one stamp at each other unlocked stamp vendor in the same category. Spending and bulk programs are separate.
- Book the train to unlock Concierge. Between weeks, keep one unsold unit at its current price, even when the next inventory also includes that item. Selling Concierge releases the hold.
- Book the island to unlock Compound. Each payday adds 10% of the positive carried balance, rounded down and capped at 500 CR.
- Redeem Harvest loyalty for Warehouse. Buy three identical units in a week to double the third. Redeem Mirage loyalty for Grand Royale. Spend 5,000 CR and your next purchase earns ×3. Companion raises this to ×3.5 for its first loyalty claim of the week.

### Campaign study

Run from the project root with Node 24. No packages are needed. Each line describes one complete or failed run, including weekly wallet sizes, sales, card offers, purchase counts, credits, balances, upgrades and peak transactions.

```sh
node test/passport.cjs fresh adaptive 910000 500 5 > fresh.jsonl
node test/passport.cjs full adaptive 910000 500 5 > full.jsonl
node test/passport.cjs full adaptive 910000 1 5 trace
```

See [weekly offer target trials](test/weekly-offers.md) for the simulation-only `--targets` option, repeat attempts with unlocks and example seeds.

The optional profile `booked` isolates the six Pinnacle cards and Pivot from a Cruise win, excluding other unlocks. Use `returning` to carry earned unlocks from each fresh attempt to a second seed rotated by 197 within the numeric batch. Older strategy and depth diagnostics keep the original ten-card pool.

Arguments are profile, policy, first numeric seed, count, beam width and optional trace. Use the matching profile when replaying. The trace records pay actions in order, upgrade slots numbered from zero, and optional exchanges, holds and redirects. Shops open after weeks 1–3. End week 4 to book or lose.

The driver keeps the seed, hidden promotions, future inventory and unrevealed shop cards outside decisions. It reveals the free card before evaluating each shop. All proposed carts settle through the game and must reconcile with the ledger. The planner searches current stock, scores partial loyalty and retained credits heuristically and can make one midweek exchange. It puts one available voucher on the largest planned transaction. It does not optimize paid calendar changes, intentional standalone sales or future inventory.

The benchmark stops after Island. Its shop policy still evaluates the original upgrades and skips the nine new perks. It cannot measure the value of the new combinations yet. The `earlyVoucher` policy uses adaptive decisions but considers buying vouchers from the first shop after Cruise instead of waiting for the third shop of each month. Only the wide policy buys Wallet Expansion. Compare adaptive with greedy (immediate PT/CR), solo (no card buys), family (starter family only), wide (broad wallet), economy (economic cards), noRank, noTrade, noBank, noRaise, noBoost, noVoucher, noPivot or noHold. The last eight change decisions without modifying rules. Use randomStart, second and third to force each displayed starter under the same shopping policy. Conditional results for later destinations exclude earlier losses. These policies measure achievable outcomes, not optimal play or human win rates.

## Index and unlocks

Open **Index** from New run or the game menu. A fresh profile starts with 10 cards, 8 vendors and 17 items. The complete Index has 34 cards, 18 vendors and 37 items. The Index hides card unlock conditions and undiscovered families. It lists card rules and prices, vendor hints, loyalty goals, item price ranges and the four lower-cost variants. In the regular market each weekly price is the base (50%), 100 CR lower (25%) or 100 CR higher (25%). Cart quantities reserve stock immediately. Practice prices stay fixed.

Draft and Custom Mode both earn rewards on this device. The tutorial has its own fixed pool. New unlocks enter future runs. Restart and recent-run replays use the pool from that run, so sharing a seed also requires matching the unlocks. Existing passport wins count. Reset Everything clears the current profile, including unlocks.

| Family | Starter cards |
| --- | --- |
| Foundation | Trio, Pocket |
| Cycle | Exchange, Echo |
| Affinity | Signature, Companion, Scout |
| Solstice | Seasonal, Navigator, Eclipse |

<details>
<summary>Progression rules for testers (spoilers)</summary>

Booking any destination outside practice opens all six Pinnacle cards together, including on a single trip. The first five-card wallet awards Reserve. Two Cycle cards award Dividend. Prior Pocket and Echo pair awards keep Reserve and Dividend respectively. Already discovered cards and old run pools are preserved.

Holding three Foundation, Cycle, Affinity or Solstice cards grants Daybreak, Flux, Regular or Afterglow respectively. Five unlock Keystone, Orbit, Jubilee or Equinox. One of each family grants Mosaic. Cruise, Resort and Tour award Pivot, Patron and Relay.

</details>

Each wallet goal checks the cards held at the same time. Rewards survive later sales and losses. Pivot lets you inspect stock, then redirect the current promotion once per week before paying, with an empty cart. The rate, inventory, card offers and monthly reservation are preserved. Navigator still handles future promotions.

Redeem loyalty at Orchard, Noodle Club, Evergreen, Cloudline or Byte Shop to open Harvest, Kiln, Harbor, Jetstream or Pixel respectively. Redeem loyalty at Harvest, Mirage, Jetstream, Pixel or Harbor to open Warehouse, Grand Royale, Skyway, Circuit or Regent respectively. Each guest vendor brings one of two items per visit. New runs offer **12 listings every week** across all five categories, including both staples and any Concierge hold. The grid shows four columns on wide desktops, three on smaller desktops and two on phones. The six regular loyalty vendors each appear at least twice per month. Unlocked guests compete for rotating stalls. Guests chosen for week 1 return in week 3 and those chosen for week 2 return in week 4. Skyway visits every week once unlocked. Earlier saves and their replays keep their original inventory size.

[Developer save](https://vzeddie.github.io/card-rewards-game/?dev=1) opens a separate local profile. In the Index, **Show all** previews locked entries and **Unlock all** grants the full pool for new runs after confirmation. Unstamped local builds also use this profile.

## One-card draft playtest

**New Game (5 Trips)** asks before replacing an active run. You can cancel at the prompt or close the new game screen. Your old save stays intact until you start with a new wallet.

Use the arrows, left and right keys, a horizontal swipe or a background card to turn the carousel. The center card is your choice. Confirm a starter or a weekly card purchase to see it slide into your wallet. On narrow screens the wallet appears briefly to catch it. Open the seed row for a specific seed or a single trip. In the weekly shop, turn to the gray question mark and choose **Reveal card**. Revealing is free once per shop. Buying the revealed card is separate. Reduced motion keeps navigation instant.

Choose one of three cards on any trip. The seed fixes the draft, while the market uses its own random stream. Custom Mode lets you choose three unlocked cards. Older three-card drafts replay in Custom Mode.

Signature picks two partners per seed from Orchard, Noodle Club, Evergreen and Byte Shop. Hearts mark eligible deals. Selling and reacquiring Signature keeps the pair. The tutorial uses Evergreen and Orchard. Existing saves and their replays keep the original vendor rules and partners.

Standard loyalty tracks pay once per month. Fill one to double the **next** purchase there, including bonuses. A stamp is one item. CR tracks use the actual purchase price. Both carry across weeks.

| Category | Stamps | CR spent | Special rule |
| --- | --- | --- | --- |
| Groceries | Orchard 3, Harvest 3 | | Corner has no perks. Warehouse doubles the third identical item in one week |
| Dining | Noodle Club 3, Kiln 2 | | Deli has no perks |
| Hotels | Evergreen 2, Harbor 2 | Mirage 2,500, Grand Royale 5,000 | Grand Royale pays ×3. Regent unlocks VIP at 5,000 CR, adding 2 PT/CR to each later Regent stay that month |
| Airfare | | Cloudline 3,000, Jetstream 2,000 | Skyway Frequent Flyer pays ×3 on the first flight in a third distinct week |
| Electronics | Byte Shop 2 | Pixel 1,500 | Circuit returns 500 CR on reaching 3,000 CR spent |

Each week, Corner stocks six banana bunches and Deli stocks six bagels in new runs. Normal card rates and promotions apply. They give no stamps or loyalty rewards.

Jubilee earns 6 PT/CR on the purchase that triggers a reward, including Warehouse’s third identical item, the qualifying flight, cashback or VIP activation. Companion only boosts point multipliers. Pay the qualifying Circuit item in full first. The refund can fund later items in the same cart. Regent VIP applies before multipliers. These rewards trigger once per vendor each month.

For a quick test on the starter collection, start a Custom Cruise with seed `GROW616`, Trio, Seasonal and Navigator. Finish the first week to try Coupon Club, Loyalty Plus and Minimalist.

After weeks 1–3, buy any number of affordable offers, once each, or move on with your remaining balance. Buy a card and then boost it in the same shop if both offers are there. A full wallet requires a replacement. Wallet size adds no credits to payday. Between weeks you can sell cards for **150 CR each** (25% of the 600 CR offer price). Drag a card out of the wallet, tap it and choose Sell, or use the shop’s Sell a card button on smaller screens. Review the impact on your next budget and confirm. Keep at least one card. A full-wallet replacement credits the same 150 CR toward the transaction, even if you pay points for the new card. Selling never refreshes the offers or unlocks a second purchase of the same offer.

Card boost adds 1 PT per CR once per card per run. A sold or replaced card keeps its boost if you find it again. Family status applies to every held card in the family while you have at least two. It can be upgraded again in later shops. Locked offers stay in the shop and can become available if you buy a qualifying card there.

### Perk shop

Each new run draws three different perks between weeks. A regular option has weight 6 and a rare option has weight 2 on each draw. Offers stay fixed when you reload, reveal a card or trade. Wallet Expansion still has its separate chance to appear. Existing runs and replays from earlier versions keep their original shop. The tutorial keeps its fixed offers.

**Legendary pairing** — Minimalist and Family Status each start at regular odds. Once you own either, the missing perk has weight 0.25 per draw, including rerolls. If a shop draws both together, the second also has to beat those Legendary odds. Both offers stay available in either purchase order. Extra levels of a perk you own always have regular odds. The price stays 650 CR each and there’s no level cap.

Try a Custom Cruise with Signature, Companion and Trio. On seed `LUCK238`, finish week 1, buy Minimalist, then reroll once for Legendary Family Status. Seed `LUCK533` puts both in the first shop without a reroll.

Between weeks, reroll all unsold perks for 250 CR. Each additional roll costs 250 CR more until the next shop. Sold tiles stay put. Cards, reveals and Wallet Expansion are unaffected. The next draw excludes the current three offers.

These upgrades cost 650 CR each. Each purchase stacks for the rest of the run, including Endless Vacation.

| Upgrade | Effect per purchase |
|---|---|
| Loyalty Plus | +1,000 PT before multipliers when you redeem a vendor reward, including cashback or VIP activation. |
| Minimalist | +1 PT/CR with up to three cards. Sell down to three to reactivate it. |
| Coupon Club | +4,000 flat PT per single-use perk used, including Gold vouchers. Discards and weekly effects earn nothing. |

Minimalist applies once per paid purchase, even on Double Dip. A free BOGO item still earns zero. Coupon Club counts BOGO once on its paid item.

Carry two single-use perks through trips and Endless Vacation, including Gold vouchers. Tap a saved perk to read its rules or discard it without a refund. Select item perks in the normal payment picker. Quick Add uses a regular payment. Removing an unpaid purchase restores the perk. To use Restock or Another, empty your cart and tap the saved perk in the market.

| Perk | Price | Effect |
|---|---:|---|
| BOGO | 1,200 PT | Choose a card for each of two identical items. The second costs 0 CR, earns no PT and can add stamps. A ready multiplier waits for a paid item. Removing the first removes both. |
| Economies of Scale | 1,500 PT | Pay 90% for all remaining copies (at least two) as one purchase. One stamp, but Warehouse counts each unit. |
| Another | 1,800 PT | Reset a redeemed vendor program to zero. This also ends active VIP status at that vendor. |
| Counterfeit · rare | 4,000 PT | Pay half for one item and earn on its full price, including spending thresholds. |
| Restock | 1,500 PT | Restore one item to its opening stock for the week. |
| Double Dip · rare | 5,000 PT | Earn on two different cards. Charge once and apply the shared promotion and vendor program once. Can combine with Counterfeit. |
| Gold voucher | 5,500 PT | Multiply one purchase by 1.5. |

Week perks start at the next payday, last across all checkouts that week and take no slots. Capitalism (2,500 PT) refunds 20% of item spending, rounded down, if you finish with 0–99 CR. Opportunity (3,500 PT) awards an extra 50% of purchase points at week end if you bought only in the promoted category. Shopping Spree (3,000 PT) rewards consecutive distinct categories at ×1, ×1.25, ×1.5, ×1.75 and ×2. Repeating a category starts a new chain. Weekly payouts settle before the trip goal check.

Try Custom Mode on the Cruise with seed `JOY61` and Trio, Signature and Seasonal. Pay for Alpine cabin with Seasonal for 10,000 PT. End the week and buy Counterfeit, BOGO and Shopping Spree for 8,200 PT total. In week two, use Trio for Market haul and put its free BOGO copy on Signature. Orchard is a partner on this seed.

After weeks 1–3, tap the gray third slot to reveal one extra card in each shop. Unused reveals do not carry forward. The reveal is free and the card costs 4,000 PT to buy. Offers stay fixed through purchases and reloads. Check the upcoming promotion above the cards and the next week’s budget below the upgrades. That budget includes your remaining credits and next payday. Start the next week when finished.

Exchange is available once per shopping week, shared across all entry points. Trading 10,000 PT gives 1,500 CR by default. Exchange and Dividend change the amount, and the weekly limit stays the same.

### Weekly planning

In **Wallet**, hover over or focus a card to lift it. Tap or click to inspect its rules, or choose **Show all cards and bonuses** to compare your entire wallet. On desktop the same pocket is available alongside the market and upgrades.

The ten starter cards have no weekly card offers. Five unlocks can earn one bonus on the first matching purchase paid with that card each week. Crown pays 3,000 PT. Keystone, Orbit, Jubilee and Equinox each pay 1,250 PT. The market shows these offers only for cards you carry. Earlier receipts keep any bonuses earned. Unpaid carts use the new rules.

### Reading the market

Tap an illustration or its yellow price to pick a payment card. The eye means the item is over budget. Use the category icons or tap the weekly banner to narrow the shelf. **Price** cycles through low first, high first and the original seeded order. Neither view changes checkout order.

Tap a merchant under a deal for the loyalty rules. Checkmarks and spending bars include the unpaid cart. A green ×2 or ×3 means the next qualifying item can claim a reward. A cart with a number shows which purchase has claimed it. At Warehouse the marks belong to identical items.

Payment cards show the applicable base rate. Select one to see any split rate, active bonuses and multipliers. The final payout still waits for checkout. The market follows your device’s reduced motion preference.

Open **Week guide** in the market or cart to check the shared weekly promotion, your card effects, any eligible offers and merchant loyalty. Progress includes unpaid items in checkout order. The guide keeps payout totals hidden until payment. Seasonal names the actual category for the selected seed, shows the upcoming promotion only when visible, and tracks its own 2,000 CR separately from the shared limit.

Weeks 1, 2 and 4 show their promotion category and rate from the start of each month. You can reserve week 4 between weeks, including after week 3. Market Influence leaves visible promotions alone until a reroll. Use **Reveal** in the calendar while shopping or between weeks to see week 3 early. The fee must leave enough spending power for the items already in your cart. Each reveal costs 500 CR on the cruise, 1,000 at the resort, 1,500 on World Tour, 2,000 on Luxury Rail and 2,500 on Private Island or any Endless Vacation. A revealed week stays visible through rerolls. The free weekly card reveal is separate.

Between weeks, **Reserve** protects one visible future promotion per month from rerolls for 1,000 PT. With Navigator, tap **Unlock · FREE** on week 3 in the calendar, even while shopping. It stays visible if you sell the card. Navigator also makes the reservation free, with the option to change the category while keeping the rate. Both choices use the same reservation, even after the reserved week ends.

After ending weeks 1–3, open **Plan promotions** from upgrades. Market Influence costs 1,500 PT once per break and lasts through every stop and Endless Vacation. Each category starts with one share. Each purchase adds three shares to the chosen category. After one Dining purchase, Dining has 4 of 8 shares (50%) and each other category has 1 of 8 (12.5%). These are per-draw chances. Hidden promotions redraw immediately. Visible ones keep their current result until rerolled. A new run resets all shares. Reroll costs 2,000 PT per use, up to twice per break, and redraws all unreserved future weeks. These actions close when shopping starts.

The gold swipe shows the credits spent. The purple base award covers the whole purchase at 2 PT/CR. Mint bonuses show the extra points earned on qualifying spend, followed by any multipliers. For example, spending 1,000 CR at a Signature partner earns 2,000 base PT and 2,000 partner PT before other effects.

Checkout holds each purchase score for 1.2 seconds before printing it on the receipt. In week 4, swipes and rewards slow down and the last item in each cart holds for 2.25 seconds. The paper tears away before the next swipe. Hold the mouse button or press and hold on the checkout panel for 3× speed. On a keyboard, hold Space on the speed control. Release to resume normal speed. Skip and reduced motion take you straight to the receipt. The shop no longer tracks bookmarks.

In week 4, **End week** shows your final score including pending weekly perks. Choose **Keep shopping** to go back or **Redeem** to settle the month. The ticket counts points into the trip fund. Skipping or reloading preserves the result. **Vacation Time!** stamps a successful ticket before the summary, where you can continue the Passport or choose Endless Vacation when eligible. **Try Again Next Month?** starts a fresh draft at the beginning of the Passport or on the same single trip. Your records and collection stay unlocked. Choose **View results** to inspect a loss or replay the seed.

### Comparing single-trip strategies

Run `node test/strategy.cjs tour solo 900000 200 16` for one line of JSON per run. The arguments are trip, policy, first seed, count, beam width and optional seed prefix. Use `cruise`, `resort` or `tour`. Use `0 200 16 DEPTH` for the old diagnostic seeds.

- `solo` keeps the starter and buys perks. `soloOnce` limits it to one purchase per shop. `soloBare` skips all upgrades.
- `pair` looks for family partners and premium cards up to three slots. `duo` only buys its starter’s partner.
- `wide` fills the wallet and replaces low-priority cards. `economy` chases Higher payday, Exchange, Reserve and Dividend. `common` uses the economy shop with the standard opener.
- `flex` buys perks and selected cards, using the same priorities on every trip. The legacy `plain` option now matches `flex`. `greedy` uses that same shop with immediate points per credit. `single` allows one purchase per shop.
- `bash test/strategies.sh /path/to/output` reruns all 20 policies over three batches of 200 seeds for each trip with Node 24. The simulator sees draft options, current deals and prices, owned offers, and visible promotions. It values legal payment sequences using the game scorer. It does not consult unseen stock, future shops, or past results on the seed.
- Run `node test/replay-strategies.cjs /path/to/output` to verify every recorded route against the game engine. Append `900005 tour flex` to print the ordered checkouts, exchanges and upgrade choices for one seed.

### Navigator starter comparison

Run the following from the project root. The experiment takes the first 200 seeds offering Navigator starting at 900000. Each draft is played five ways with the same shopping and upgrade policy. The first three start with Navigator, either leaving its choice unused, choosing Hotels at the first opportunity, or targeting a future promotion based on loyalty, Signature partners and visible rates. The last two take each alternative in the bot’s usual priority order. Later cards can differ. The planner uses visible promotions and current inventory only. It does not reroll, use Market Influence or sell cards separately.

```sh
mkdir -p navigator-runs
for trip in cruise resort tour; do
  node test/strategy.cjs "$trip" navigator 900000 200 12 > "navigator-runs/$trip.jsonl"
done
node test/replay-strategies.cjs navigator-runs
node test/replay-strategies.cjs navigator-runs 900080 cruise plan
```

These historical results used the former destination bonuses and targets. Rerunning the commands above uses current scoring.

| Wins out of 200 | Unused | Hotels | Planned | Higher-ranked alternative | Lower-ranked alternative |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cruise | 137 | 141 | 140 | 182 | 164 |
| Resort week | 171 | 173 | 172 | 192 | 190 |
| World tour | 143 | 145 | 148 | 188 | 179 |

## Reviewing this build

Open `dist/index.html` directly to play offline. To rebuild from the source, use a recent Node.js release. The project has no external packages or install step. The build calculates the practice safety limits and may take a minute.

```sh
node build.cjs
node test/run.cjs
node test/checkout.cjs
node test/reset.cjs
node test/run.cjs --verify
```

The source and assets are authoritative. The generated HTML contains the same code, illustrations, fonts and font licenses. For a smaller review diff, focus on `src/`, `test/`, `scripts/` and `build.cjs`.

## Releases and GitHub Pages

[Play online](https://vzeddie.github.io/card-rewards-game/) or [download the latest standalone HTML](https://github.com/vzeddie/card-rewards-game/releases/latest/download/card-rewards-game.html) after the first release. Each release also includes a versioned HTML file. The Pages version and offline copies use separate browser saves. Check **Weeks → About** or **Game menu → About** for build details.

The [Release workflow](https://github.com/vzeddie/card-rewards-game/actions/workflows/release.yml) runs on pushes to `main`. It builds with Node 24, runs the game checks above and `bash test/next-version.test.sh`, then tags the commit. The first default release is `v0.1.0`. Pre-alpha 0.8 is the earlier prototype designation. For merged PRs, the highest label wins.

- `release:major` for expansions or mechanic overhauls
- `release:minor` for tuning or visual changes, also the default for unlabeled PRs and direct pushes
- `release:patch` for small fixes or UI changes

Use **Run workflow** on `main` to choose a bump manually. A retry reuses the commit's tag and refreshes both downloads. Only the current tip of `main` deploys to Pages. Keep **Settings → Pages → Source** set to **GitHub Actions**.

To inspect a local revision, copy `dist/index.html` to a separate file and run `node .github/scripts/stamp.cjs path/to/copy.html`. It shows dev and the current Git revision. The workflow stamps the release version and full commit link into the staged copy.

### What changed in 0.8

- Pick a deal and choose one card to see the applicable rate, covered credits, active offers, progress and separate multipliers. The trip meter uses settled points. Pay to discover each payout and inspect the arithmetic in the receipt or ledger.
- Build the sequence by adding purchases. Edit a payment in place to see which later claims would change. Remove any unpaid occurrence to release its stock, credits and voucher. The other purchases retain their order. Adding a removed deal again puts it last.
- Navigator unlocks week 3 for free and lets its holder change one visible future category per month. Confirming reserves the week for free and keeps the rate. Stock remains a surprise. Without Navigator a reservation costs 1,000 PT. Influence and rerolls cost 1,500 and 2,000 PT respectively for every wallet.
- Checkout shows stamp progress and pauses briefly when a reward becomes ready. Trio completion gets a dedicated marker. Skip, Escape or reduced motion lead to the scored receipt. The upgrade lineup and its prices appear when the week ends.

The purchase scorer, rates, goals, fixed practice inventory and safety thresholds are unchanged. Existing v1 runs keep their cart and settled history. A missing Navigator flag still allows a free change if the card is held and no week is reserved. Replacing it cannot restore a spent choice. The ledger still explains past discounts, without refunds or new charges. The Everyday migration and separate practice replay still apply.

### Fast playtest

1. Find a heart on a 2,000 CR deal in practice. Choose Signature, check its rate and pay. Open the receipt to connect the rate to the points. Try Trio in week two and check which categories count.
2. Jump to week three from a fresh practice month. Add Alpine cabin and Lagoon villa on Signature. Find the setup and claim before Pay. Preview Trio on the cabin, cancel and check the link again. Remove one stay and watch the tracker. With both original lines restored in order, Pay reveals 4,000 and 24,000 PT.
3. Start a cruise with Navigator and finish week one. Unlock week three in Calendar. Compare its rate before and after choosing another category. Verify the reservation in Calendar and the free entry in Ledger. Check whether the deals that arrive fit your plan.
4. Draft Signature on seed `SIG22` to see Noodle Club and Byte Shop. Try `900080` for Cloudline and Byte Shop, or take Navigator in that same draft and follow the replay above. The older `916530` regression in `test/checkout.cjs` uses the original fixed partners.

### Pre-alpha 0.8 diagnostics

These numbers predate seeded Signature partners. The existing 50-seed simulations and 200-seed order and destination checks produced identical output on 0.7 and 0.8. Those policies ignore the calendar. The table shows wins over DEPTH0 through DEPTH199 using the existing efficiency policy.

| Wallet | Cruise | Resort | Tour |
| --- | ---: | ---: | ---: |
| Trio / Signature / Exchange | 6 | 3 | 1 |
| Summit / Crown / Seasonal | 122 | 93 | 59 |
| Reserve / Dividend / Exchange | 12 | 21 | 7 |
| Companion / Signature / Navigator | 4 | 9 | 1 |
| Reserve / Trio / Seasonal | 41 | 43 | 26 |

Run `node test/depth.cjs 200 chains` for a separate paired comparison. Both loyalty policies buy the cabin on Signature first, save Evergreen for week two and use Companion on the villa or day pass that actually arrives. Remaining purchases use immediate points per credit. The choice policy sets week two to Hotels unless already featured, using Navigator on 168 seeds. It reads no future stock. The exchange comparison uses Reserve, Dividend and Exchange and trades at each eligible weekly start.

| Destination | No choice, wins and median PT | Choose Hotels, wins and median PT | Exchange, wins and median PT |
| --- | ---: | ---: | ---: |
| Cruise | 5 · 130,000 | 12 · 137,200 | 12 · 128,150 |
| Resort | 10 · 163,850 | 23 · 171,150 | 21 · 168,400 |
| Tour | 0 · 153,900 | 0 · 163,400 | 7 · 172,400 |

Each group used 375 boosts and 77 raises. The exchange wallet traded 600 times per destination. The script also prints quartiles, Signature extra stamps and Companion redemptions. A calendar change can affect card offers and tie-breaking through display order. The fixed shopping policy rarely adapts to trip objectives. These scripted outcomes leave the wallet gap and World tour strategy open for testing. No balance adjustments were made.

In fresh-player sessions, ask which line will use the reward before checkout and why. Watch for transfer to another merchant, and whether players want another run. Record seed, starters, discoveries, score and confusion separately. Human sessions and physical touch testing remain open.

## Play experience plan

The player’s discovery is that a humble purchase can set up an extravagant one, and two identical payouts can leave different options for next week.

1. Practice an island weekend. Start with Signature and a comparison between equally priced items. Add the option of Trio after the first receipt. Teach category tracking in week 2, stamp timing in week 3 and a limited shared dining offer in week 4. Show only one targeted explanation at a time. Keep the tutorial skippable, preserve the trip through three shops, and let the final checkout decide.
2. Pick a trip and draft a wallet or choose any three cards in Custom Mode. Spend four weekly paydays. Stock and offers vary by seed, never filtered for a win. The calendar shows partial information. Preserve CR for later stock or pay points to shape future offers.
3. Browse one fake shop. Each item has its own illustration, each merchant has a distinct sign, a card carries its own color, name and family lettering. Keep business rules in consistent type. Read a price in CR, a rate in PT per CR, a flat award in PT, and a true multiplier with ×. Use the same language everywhere.
4. Choose one card at a time. Top-down cart order determines which line gets each effect. Explain why an effect is active, reserved or unavailable at this point in the cart. Show the effects and reserve the payout for checkout. Settle only after Pay and animate the contribution of each bonus in sequence. Receipt, shop and ledger must agree.
5. In a full run, pay again while stock and budget last. Exchange settled points for CR once a week. End the week for a new card, payday increase, family status, targeted boost, voucher or a pass. Preview the real fee and next payday before committing. Five slots to start, with one possible expansion.
6. Book at or above the goal after week 4. Preserve recent seeds, personal bests and a passport of trips. Increase targets while keeping scoring consistent. New attempts start without permanent power. Reset includes all local progress.
7. Playtest the transfer of learning. Can someone spot the same timing play in dining after learning it in hotels? Can they predict which purchase gets a multiplier before adding it? Do they change a plan when the destination changes? Evaluate these separately from win rate. Keep visuals and animation provisional.

## Run and change

Open dist/index.html in a modern browser. The build is self-contained. Browser storage, when available, keeps the tutorial, current run, three recent finishes, sound and layout preferences locally. The hosted build and a file opened from disk have separate saves.

For a first-time playtest, choose **Reset Everything** from **Weeks** in the tutorial or the **Game menu** in a regular run. **Erase & restart** removes this build’s local saves and preferences, including the legacy tutorial skip flag, then reloads week 1. Other open tabs sharing that tutorial save also reload. To keep the regular game intact, replay week 1 instead.

- `node build.cjs` assembles the portable build from src and assets with no external dependencies.
- `node test/run.cjs` checks deterministic rules, including the order in which deals are added.
- `node test/checkout.cjs` checks card selection, single-card previews, receipt totals and animation stages against the scorer.
- `node test/reset.cjs` checks the packaged game’s reset and cancellation paths with disposable saves.
- `node test/run.cjs --simulate` samples 50 seeds per wallet per strategy.
- src/game.js holds the rules. Keep changes in transact so preview and settlement agree. Weekly draws are seeded separately for inventory, fares, calendar and upgrades.
- src/collection.js handles local unlocks, Index views and the Pivot picker.
- src/ui.js renders the shop, wallet, calendar, payment steps and results. src/look.css holds the responsive styles. Original illustrations are in three embedded WebP files. Font licensing travels with the build.

- `src/shelves.js` and `src/shelves.css` handle browsing and decision feedback. `src/market-signals.js` connects offers and stamp cards to the projected purchases. `src/ordering.js` builds the sequential cart. `src/checkout.js` plays back settled rewards.
- `src/guide.js` and `src/coach.js` run the practice screens and tips. `src/signals.css` styles the new interactions.

## Rules being tested

A four-week draft starts with one card. Earn 140,000 points for Cruise, 245,000 for Resort week or 295,000 for World tour by the end of week four. One transaction charges one card. Earlier payments can qualify the next one for a loyalty or sequencing reward. Merchant rewards can be redeemed once per merchant per month. Economic effects apply while the card is held. A player can check out more than once per week to reinvest points. Stock expires while credits, stamps and unused vouchers carry over.

Provisional values include 5,000 base credits per week, +1,000 for Reserve, +1,500 per Higher payday upgrade, a 2,000-credit weekly promotion cap and once-weekly card offers. Calendar changes never guarantee the inventory. The prototype uses all ten cards from the start so players can test different combinations. No permanent power progression.

## Historical experiments and playtest records

The following notes describe earlier versions. Pre-alpha 0.7 exposed computed payouts and running totals before payment and allowed only last-item undo. Earlier builds experimented with cart reordering. Both experiments are retired. Navigator’s former fee discount applies only to historical entries.

### Before 0.6

Every new month rolls a random seed. No check filters for winnability or equal odds between wallets. For the repeatable test, enter ROAM with Everyday, Signature and Exchange. Pay for Alpine cabin on Signature before Lagoon villa to get 35,000 instead of 24,400. A browser run with a calendar reservation, reroll, Signature boost, higher payday and Summit finished at 154,450. A skip-only run lost. Mobile layouts checked at 320, 390 and 500 CSS pixels. Physical Android, persistence on particular file viewers, and audio quality still need device testing.

Initially Summit could always trigger. Varied premium inventory reduced automatic high-value purchases while preserving the original card terms. With the provisional rules, the automated test using immediate points per credit with upgrades won 28/50 default, 45/50 Summit/Crown/Seasonal, 9/50 Reserve/Dividend/Exchange, 10/50 Companion/Signature/Navigator and 38/50 Reserve/Everyday/Seasonal. These are scripted strategies with the same seeds. They do not plan loyalty chains or use calendar manipulation and should not be treated as player win rates.

For the first three human runs, let the market roll freely. Use seed replays only to isolate a choice. Track whether a player ever chooses a lower immediate reward to set up a later transaction. Watch whether players can predict a payoff before tapping a second card. Look for strategies that succeed regardless of the market. Differences in build win rates are expected.

## Pre-alpha 0.2 · Market feedback

The grid and the compact list use a shared set of shop deals. The browser remembers the preferred layout independently of the run. Signature’s heart and 4× label use the scoring engine’s partner list. Checkout distinguishes the first item bonus, normal copies, and partner rates. A yellow amount is a cost or balance in credits. A purple amount is a reward, fee or balance in points. Navigator affects calendar fees only. Receipts retain the full fee, savings, and actual point debit. Historical entries recover the discount from their original fee and debit.

The opening save format and scoring rules are unchanged. Replay tested on three phone widths and desktop. Tests cover fee metadata, per-item order, and partner rates across the catalog.

## Pre-alpha 0.4 · Practice month

New players begin a four-week island weekend tutorial with Signature, 5,000 credits and an 80,000-point goal. Game menu → Play tutorial opens it again. A previous skip still opens the full game. The previous tutorial used a single checkout and has no purchase history to migrate. The active practice month, full game, and recent regular scores have separate storage keys.

Each week has a shop, one editable cart, checkout and receipt. The first three receipts lead to a paid offer or saving. Week 1 introduces partners and offers Everyday for 4,000 points. Week 2 compares cards and offers higher paydays. Week 3 introduces hotel ordering and offers a card boost, or Everyday again if the first offer was skipped. Week 4 adds a capped dining promotion. The final receipt can lead to either outcome. Retry restores the starting state of that week. The Weeks menu uses the player’s history for rewinds and a disclosed sample history for jumping ahead.

src/tutorial.js replays the practice history using the normal game's preview, checkout, end, upgrades and advance functions. It uses the BAY seed to select ordinary upgrades, scripted inventory, and no surprise or card-exclusive offers. src/guide.js handles the screens. The full game supports multiple checkouts per week and keeps its original random draws. In the playtest, watch whether the player revisits a card or changes cart order before paying.

## Lettering

The five card families have distinct display faces and patterns. src/brands.js pairs Foundation with groceries and meals, Cycle with electronics, Affinity with cabins, Solstice with flights and Pinnacle with villas and palace stays. Font choices never determine partner status or scoring. A heart explicitly marks a Signature partner. The font assets and licenses are embedded by build.cjs for offline play.

## Pre-alpha 0.5 · Guided practice

In weeks 1–3 a player can commit any cart and any affordable upgrade or skip that still leaves a way to book the island. When no such route exists, checkout offers an optional hint. Single edits can be tried and undone. The player always sets the order. The player still pays manually. Older saves that are already stuck can reopen their most recent recoverable decision. Week 4 permits losing checkouts and offers a retry. None of these checks apply to the regular cruise.

The build calculates minimum point balances for the fixed practice inventory with the game's scoring and upgrade rules. The player sees hints for the current choice only. Run `node test/run.cjs --verify` to replay a winning continuation from each computed threshold. If the practice inventory changes, check the 500-credit increments, merchant state keys and last-week stock assumptions in scripts/practice-limits.js and src/practice-help.js.

## Historical payment and checkout playtest

A deal starts with no card selected, even in a one-card wallet. Only the tapped card gets a quote. The wallet and practice card open the same merchant and bonus rules. The practice month stores dismissed tips with its existing save. Weeks can turn them back on.

Drag a handle to insert one row at another position, tap for numbered positions or use the arrow keys. Attachments stay with their purchases. The game recalculates each row without grading the change. Evergreen shares a two-stamp target across two differently priced stays, so week 3 makes the timing of a single loyalty reward visible.

Settlement writes the result before playing the animation. The animation reads each scoring step from the same receipt that the player can inspect later. Skip and reduced motion go directly to that receipt. The preview run finished with 86,500 points. In the regular market, a reload during playback preserved the two purchased items exactly once in the ledger. Checked mouse dragging at phone width, tapping, keyboard moves, and the portrait and landscape tip layouts. Physical Android touch and subjective animation timing are still worth testing.

## Pre-alpha 0.6 · Trip passport

Trio replaces Everyday. Buy in three distinct categories across the month for 6,000 points once, with no minimum. Seasonal pays its featured rate on 2,000 credits per week. Its cap is separate from the shared category offer. The classic cruise goal is 150,000. Resort week adds 4,000 points before each loyalty multiplier and costs 185,000. World tour rewards a switch of both category and card within a week, even across carts, and costs 195,000. Older saves keep posted point totals in the full game. Practice replays choices under the new rules. Passport records begin with trips completed in this version.

Use `node test/depth.cjs 200 order` for a paired test across DEPTH0 to DEPTH199, with Summit, Crown and Seasonal. Purchases, cards and weekly budgets are held constant. There are no upgrades, calendar edits or exchanges. Immediate points per credit won 77 months, cheapest first won 83 and trying every single-item move each week won 102. In DEPTH6, putting the second brunch before the second ramen in week 1 moved the 2× reward to ramen. Final score went from 147,450 to 150,250.

Repeat with cruise, resort or tour in place of order for the five-wallet test. The script exchanges when possible at the start of a week if holding Exchange. It prioritizes a boost on its first starter, otherwise a payday raise after week 1. It ignores calendar controls. In the order listed in test/route.js, cruise wins were 44, 144, 65, 38 and 150 of 200. Resort wins were 30, 120, 96, 42 and 131. Tour wins were 37, 90, 66, 10 and 113. These are results for that policy only. Before the next round of tuning, test whether visible planning changes the relative value of Navigator, Companion and the exchange pair.

The 0.6 playtest should be three fresh runs after practice. First, let the player use the cruise with any starters. Watch for the first choice to delay a reward. Then try Resort week and ask which merchant is worth a second visit. Finally try World tour and watch whether the player switches cards for an intended payoff. For each run, collect the seed, wallet, score, one intended combo, one surprise and the last upgrade the player remembers buying. If choices remain confusing, reduce simultaneous weekly offers before adding content. If the same wallet dominates across planning styles, adjust the weakest opportunity costs before raising every goal.

## Pre-alpha 0.6 experiment · Remove first-copy bonuses

Remove the two weekly item awards. Each card still has an offer for its first matching purchase. Stock, prices, market order, weekly promotions, card offers, upgrade choices and destinations use the same seeds. Old markets ignore unused item awards. Settled purchases keep their posted totals.

### Phone-width playthrough

One simulated first visit with a clean save. The tester knew the design and used the visible UI to make decisions. This is evidence about which interactions the build supports. Test with new players before drawing conclusions about learnability.

- Practice finished at 99,000 of 80,000 PT. Moving the cabin ahead of the villa made sense once the cart explained which purchase filled the stamps. In week 4 the same idea turned a 500 CR burger into a setup for a 22,000 PT meal. Two simultaneous Orchard ×2 labels looked like two rewards. Try a single merchant reward that visibly attaches to the first eligible cart row.
- Default cruise 916530 finished at 190,275 of 150,000 PT. Week 1 ended with 200 CR. The first shop revealed that this ruled out both the 600 CR card and 650 CR status upgrade. Consider showing the cost of the next shop's credit options before the last payment.
- A cabin on Signature set up a 30,000 PT villa day pass on Trio, including the third category. Summit had no qualifying big buy in week 2. Two Cloudline purchases built stamps for the announced airfare week. Buying the gold voucher before seeing the flight inventory made the next market reveal matter.
- In week 3, a 3,300 CR flight earned 19,800 PT from Summit and 8,000 from airfare week. Cloudline doubled 27,800 to 55,600. The voucher raised that to 83,400. The quote already showed the result. Animate where each factor came from and land the points in a visible trip meter. Speed through routine rows. A later villa covered the cruise at 153,800 after the cart settled. Week 4 became a high-score attempt. Consider a stretch reward for early qualifiers.
- The tutorial gives away the first partner choice. Try asking the player to spot the heart. Introduce the first card offer on a matching deal in the full market. Keep the calendar forecast easy to see and put protection inside the reroll decision.

### Repeatable diagnostics

Run `node test/depth.cjs 200 starter 916530`. The same default starting cards, exchange rule and upgrade policy apply to both scripted shoppers. Neither plans loyalty chains or buys new cards. Highest immediate payout finished this seed at 121,250 PT. Best immediate points per credit finished at 126,000 PT. The UI playthrough made different upgrade, exchange and shopping decisions, so the score gap cannot be attributed to a single mechanic.

On DEPTH0 through DEPTH199, immediate payout won 4 cruises before removal and 1 after. Immediate points per credit won 44 before and 6 after. Its median fell from 142,150 to 131,650 PT. With Summit, Crown and Seasonal the same efficiency policy went from 144 wins to 122. These are scripted results. Measure how new players handle the default wallet before tuning the cruise.

Use `node test/depth.cjs 200 order` for the separate cart-order test. With the bonuses removed, leaving the chosen purchases in place won 55 cruises, sorting cheapest first won 57 and trying a single move per week won 69. Same purchases and payment cards across the three variants. Keep the ability to decide which transaction consumes the payoff.
