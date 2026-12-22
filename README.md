# Mermaid Times

A sea-themed times tables game (2× to 12×) for phones, with a weekly goal.

- **Practice Lagoon** – no clock, number pad, pick tables, optional "both ways" (4 × 3 and 3 × 4) and tricky fish mixed in. Wrong answers get a tip, like "3 × 8 = 24, and one more group of 8 makes 32".
- **Race the Tide** – one table (all 12 facts shuffled) or a mix of tables (6 questions per table: 4 random + 2 tricky fish). No lives; 100 points per right answer plus up to 50 for speed. Beat your best score.
- **Tricky Fish** – any fact she gets wrong or takes over 8 seconds on. It is set free after 3 right in a row, each under 8 seconds, over at least 2 different days. Each direction (4 × 3 vs 3 × 4) is tracked separately.
- **Weekly goal** – 4 days out of Monday–Sunday. A day counts after one finished race or 20 practice questions. The treasure is agreed with a grown-up and typed in on the Grown-ups page.
- **Grown-ups** (hold the button for 2 seconds) – 11 × 12 grid of every fact, direction trouble, slowest tables, recent weeks.

The "4 groups of 3" line fades out for each fact as she gets it right in a row.

Progress is saved in the phone's browser. Single `index.html`, no build step.

## Shell Sums (`sums.html`)

Untimed column addition and subtraction, laid out like a worksheet.

- Toggles: Add / Minus / Mix · Tens / Hundreds · carrying or borrowing: No / Some / Every sum.
- A page of 10 sums. She fills in the answer one column at a time from the ones, can tap dotted circles to write a carried 1, and can tap a top digit to borrow from it.
- Wrong answers show which column to look at; after one try, "Show me how" explains each column.
- The home screen shows how often each kind of sum is right first time.
- **Three-number sums** (separate section): three numbers stacked in one column sum, like 22 + 33 + 3, 55 − 17 − 18 or 45 + 20 − 18. Add / Minus / Mix, tens or hundreds. Carry marks and borrowing go up to 2, since three numbers can need it. "Show me how" works down each column.

## Offline

Both games work offline after they have been opened once with internet (a service worker keeps a copy on the phone). Pages still update automatically whenever the phone is online.

## Pearl Tingxie (`chinese.html`)

Chinese spelling (听写) for the P1 1B lists, lessons 15 to 19. Every word is practised both ways:

- **Write the word:** she sees the Hanyu Pinyin and hears the word, then writes the characters with her finger, stroke by stroke (or on paper, then checks against animated strokes). Characters in brackets on the school list are shown in grey and not tested.
- **Write the pinyin:** she sees the characters and types the pinyin on a letter keyboard, then taps a letter and a tone to place the tone mark. It checks letters, tone and where the mark sits.
- **Strokes (笔画):** she draws the named stroke inside an example character (横折弯 in 朵, 横折斜钩 in 风, 斜钩 in 我, 卧钩 in 心).
- **Mock 听写:** one lesson exactly as the school tests it, scored out of the total.
- **Tricky words:** anything missed comes back until it is right 2 times in a row on 2 different days.
- **Read-aloud 听写 (on paper):** the phone reads each word twice and shows whether to write 汉字 or 汉语拼音; a grown-up presses Next. Like the test, or every word both ways. At the end, an answer sheet to mark her paper; ✗ marks go to Tricky words.

Pinyin for section 二 words is not on the school list, so standard Hanyu Pinyin is used; common alternatives (like xué sheng / xué shēng) are accepted.

Character drawing uses [Hanzi Writer](https://hanziwriter.org) (MIT, see `LICENSE-hanzi-writer.txt`) with stroke data from hanzi-writer-data (Arphic Public License, see `ARPHICPL.TXT`). Both are bundled, so it works offline too.

## Seahorse Spelling (`english.html`)

English spelling for the P1 Term 4 list (weeks 2, 3, 4, 6, 7, 8). The next test week is picked automatically.

- **Spell it:** the phone says the word, a sentence using it, then the word again (or just the word twice). She types the letters on an on-screen keyboard (with space, apostrophe and hyphen). Wrong letters show in red and missing letters as gaps; after one try, Show me reveals it with a spelling tip.
- **Read-aloud spelling (on paper):** the phone reads each item; a grown-up presses Next; answer sheet to mark at the end; ✗ goes to Tricky words.
- **Word Explorer:** for every item, a child-friendly meaning, an example sentence, other ways to use the word, its word family, words that mean the same, opposites and a spelling tip.
- **Tricky words:** misspelt items come back until right 2 times in a row on 2 different days.


## Primary 2 lagoon map (Dec 2026)

The home screen is now a map of P2 maths topics. Every game uses the same engine (`lagoon.js`, `lagoon.css`): 10 questions a session, two tries (first wrong shows a hint, second shows the answer), up to 3 tricky items mixed in.

| Page | Game | What it covers |
|---|---|---|
| numbers.html | Numbers to 1000 | Place value, number words, compare and order, 1/10/100 more or less, number patterns |
| sums.html | Shell Sums | Column + and − (now starts at hundreds), three-number stacks |
| words.html | Word Problems | Pick the bar model, one-step and two-step problems |
| money.html | Shell Shop | Count Singapore coins and notes, pay exact amounts, $ and ¢, money stories |
| clock.html | Tide Clock | Read and set clocks to the minute, a.m./p.m., durations, h and min |
| measure.html | Measuring Reef | Rulers (cm), scales (g, kg), jugs (ℓ), choosing units, measuring stories |
| fractions.html | Kelp Cake Fractions | Name and shade fractions, compare, add and subtract like fractions, make 1 whole |
| shapes.html | Shapes & Graphs | 2D shapes incl. semicircle and quarter circle, sides and corners, 3D solids, patterns, picture graphs with a scale |

**Weekly goal (4 days, Mon to Sun):** a day counts after any finished maths game, a times-table race, 20 times-table practice questions, or an English spelling round. Chinese tingxie does not count.

**Times tables:** P2 tables (2, 3, 4, 5, 10) have a gold edge; 6 to 12 are bonus. "All P2 tables" fills the mixed race.

**Tricky Fish** lists tricky items from every topic, with a button to practise each topic's set (`page.html#tricky`). An item is freed after 2 right-first-time answers on 2 different days.

**Grown-ups** shows questions, % right first time and tricky count per topic this week. Reset clears everything.
