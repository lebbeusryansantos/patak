# LinkedIn Screenshot Captions

Use these captions for the media attachments in your LinkedIn Projects entry. Each caption matches its corresponding file in `docs/screenshots/linkedin/`.

---

## 1. Main Tracker (Desktop)
**File:** `docs/screenshots/linkedin/01-tracker-desktop.png`

The main desktop view brings the entire daily loop onto one screen without scrolling: the water-fill vessel on the left, quick +550 ml and manual entry below it, and Today's Log plus History on the right. Here, a 300 ml shortfall from yesterday is automatically added to today's 2,000 ml base goal (2,300 ml total), computed directly from the log rather than stored in a separate summary table.

## 2. Main Tracker (Mobile)
**File:** `docs/screenshots/linkedin/02-tracker-mobile.png`

Most of my actual water logging happens on my phone, so I sized the vessel using viewport height (`dvh`) and tightened header and card spacing so the vessel, remaining amount, goal toggle, and logging controls fit cleanly above the fold. Every button and input keeps a 44 px minimum touch target, and the layout adapts into a single column with zero horizontal overflow.

## 3. Today's Log
**File:** `docs/screenshots/linkedin/03-todays-log.png`

Today's Log gives a quick snapshot of the day through a compact summary bar showing active count, active intake total, voided count, and total recorded entries. Status filter pills (All, Active, Voided) update live as entries are added or voided across devices, keeping active intake strictly separate from voided records.

## 4. Advanced Filtering
**File:** `docs/screenshots/linkedin/04-advanced-filters.png`

To keep the main interface calm, advanced controls stay tucked inside a collapsible Filters panel until needed. From there, I can sort by time, amount, or recently voided, group by status, Manila hour, or time of day, and filter by exact amount, min, max, or a custom range with quick 250, 500, 550, and 1,000 ml presets.

## 5. Voided Records
**File:** `docs/screenshots/linkedin/05-voided-records.png`

Grouping Today's Log by Status makes Patak's append-only design visible at a glance. Active entries contribute to today's intake total, while voided entries stay struck-through in their own section with a separate void timestamp and optional reason. PostgreSQL triggers block DELETE, TRUNCATE, and edits, so mistakes are corrected transparently instead of erased.

## 6. Bulk Void Confirmation
**File:** `docs/screenshots/linkedin/06-bulk-void.png`

When several accidental or test entries need to be cleaned up at once, Select mode lets me pick multiple active entries and void them together through a confirmation dialog. The selection scope is locked strictly to currently visible active entries from today (voided rows cannot be selected), and the dialog summarizes the exact count, total ml, and optional reason presets before updating the database.

## 7. CSV Export Options
**File:** `docs/screenshots/linkedin/07-csv-export.png`

Because Patak is for my own long-term tracking, I wanted full ownership of my data without exposing private account details. The Export CSV menu generates files directly in the browser across four scopes (All Records, Current Filtered Results, Active Records, or Voided Records), including original Asia/Manila timestamps, amounts, status, void timestamps, and reasons, with no email addresses or internal IDs.

## 8. History
**File:** `docs/screenshots/linkedin/08-history.png`

The History view summarizes past days newest first, showing each day's intake against its full daily target (including any capped carry-over from the day before) along with a clear Met or Missed badge. Outcome pills and a month selector let me review older months on demand, loading earlier logs only when an older month is selected.

## 9. About Page
**File:** `docs/screenshots/linkedin/09-about.png`

The public About page stays accessible while signed out so anyone reviewing the project can understand why I built Patak, how the carry-over and append-only rules work, what tools power it, and what I learned along the way. It also links directly to the public GitHub repository for inspecting the source code and database migrations.

## 10. Updates Timeline
**File:** `docs/screenshots/linkedin/10-updates.png`

Rather than leaving changes buried in commit messages, I built a public Updates page backed by a typed changelog file in the repository. It tracks Patak's progression from Phase 1 authentication and Postgres triggers through the Today's Log upgrade, responsive layout refinements, and the 56 passing Vitest tests that guard the core rules.
