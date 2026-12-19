---
slug: first-normal-form-1nf
title: First Normal Form (1NF) Guide | Normalization Warehouse
description: Learn First Normal Form (1NF) with plain rules, before-and-after school-shop tables, MySQL 8.4 SQL, common mistakes, and a link to Stage 1 in 3D.
h1: First Normal Form (1NF): One Value Per Cell
breadcrumbLabel: First Normal Form (1NF)
published: 2026-12-19
updated: 2026-12-19
related: [{"href":"/second-normal-form-2nf/","title":"Second Normal Form (2NF)","desc":"Next step: remove partial dependencies from composite keys."},{"href":"/database-normalization-explained/","title":"Database Normalization Explained","desc":"See how 0NF, 1NF, 2NF, and 3NF connect end to end."},{"href":"/database-anomalies-insert-update-delete/","title":"Insert, Update & Delete Anomalies","desc":"Understand the bugs unnormalized tables trigger."},{"href":"/glossary/#atomic","title":"Glossary: Atomic Value","desc":"Quick definition and warehouse shelf analogy."}]
---

<div class="direct-answer">
<strong>First Normal Form (1NF)</strong> requires every cell in a database table to hold one single atomic value, with no comma-separated lists and no repeating column groups. Each row must also be unique, identified by a primary key. Reaching 1NF is always step one before 2NF and 3NF.
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-1">Try 1NF in the 3D warehouse</a>
</div>

## What is the rule for First Normal Form (1NF)?

**The rule in plain words:** One slot holds one fact. Never stuff a list of items or two phone numbers into a single cell.

**Formal rule:** A relation is in First Normal Form (1NF) if every attribute domain contains only atomic (indivisible) values, there are no repeating groups of attributes, and each tuple is uniquely identified by a primary key.

In the 3D warehouse analogy, an unnormalized cell is like a bulging plastic bag tied with multiple products inside. Converting to 1NF means unpacking each item into its own neat box on a shelf slot.

## What breaks 1NF in the school-supplies shop?

Look at the starting `ShopData` row for Aisha's order `O1` in our Kampala school-supplies shop:

| OrderID | OrderDate | CustomerName | CustomerCity | CustomerPhones | Items |
| --- | --- | --- | --- | --- | --- |
| O1 | 2026-03-01 | Aisha | Kampala | 0771000111, 0752000222 | Pen x10 @1500; Notebook x2 @3500 |
| O2 | 2026-03-02 | Brian | Jinja | 0700333444 | Ruler x5 @2000 |

Two columns violate 1NF immediately:

1. **`CustomerPhones`** jams two mobile numbers (`0771000111` and `0752000222`) into one text field. Searching for `0752000222` requires fragile wildcard text matching.
2. **`Items`** packs product codes, quantities, and UGX prices together into one string. SQL cannot sum quantities or filter by product cleanly.

## How do you fix repeating groups into 1NF?

Unpack each multi-valued column into separate rows so every slot holds one atomic value.

<figure class="diagram">
  <svg viewBox="0 0 680 150" width="680" height="150" role="img" aria-labelledby="nf1-svg-title nf1-svg-desc">
    <title id="nf1-svg-title">Unpacking a crammed 0NF cell into atomic 1NF rows</title>
    <desc id="nf1-svg-desc">One wide row O1 containing Pen x10 and Notebook x2 splits via an arrow into two atomic rows: (O1, P1, Pen, 1500, 10) and (O1, P3, Notebook, 3500, 2).</desc>
    <rect x="12" y="34" width="276" height="82" rx="10" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
    <text x="150" y="60" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#92400e">0NF Cell (repeating list)</text>
    <text x="150" y="84" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="#0f172a">O1 | Pen x10; Notebook x2</text>
    <line x1="288" y1="75" x2="338" y2="75" stroke="#0284c7" stroke-width="3"/>
    <polygon points="338,69 348,75 338,81" fill="#0284c7"/>
    <rect x="348" y="18" width="320" height="50" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="508" y="48" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="#0c4a6e">O1 | P1 | Pen | 1500 | Qty 10</text>
    <rect x="348" y="82" width="320" height="50" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="508" y="112" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" fill="#0c4a6e">O1 | P3 | Notebook | 3500 | Qty 2</text>
  </svg>
  <figcaption>Text summary: Order O1's packed item list splits into two separate OrderLines rows—one for Pen (P1, Qty 10) and one for Notebook (P3, Qty 2).</figcaption>
</figure>

**After 1NF — `OrderLines` (composite key `OrderID, ProductID`):**

| OrderID | ProductID | OrderDate | CustomerName | CustomerCity | ProductName | UnitPrice | Qty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| O1 | P1 | 2026-03-01 | Aisha | Kampala | Pen | 1500 | 10 |
| O1 | P3 | 2026-03-01 | Aisha | Kampala | Notebook | 3500 | 2 |
| O2 | P2 | 2026-03-02 | Brian | Jinja | Ruler | 2000 | 5 |

**After 1NF — `CustomerPhone` (composite key `CustomerName, Phone`):**

| CustomerName | Phone |
| --- | --- |
| Aisha | 0771000111 |
| Aisha | 0752000222 |
| Brian | 0700333444 |

Notice that `OrderLines` is now strictly in 1NF—no crammed cells anywhere—even though `CustomerCity` and `UnitPrice` still repeat. Fixing those repeats happens in [Second Normal Form (2NF)](/second-normal-form-2nf/) and [Third Normal Form (3NF)](/third-normal-form-3nf/).

## Why shouldn't you use Phone1, Phone2, Phone3 columns?

A common shortcut adds numbered columns like `Phone1`, `Phone2`, and `Phone3` instead of a child table. That still fails 1NF because it creates a **repeating column group**:

- What happens when a shop buyer has four phone numbers? You must alter the table schema.
- Searching for one phone number forces `WHERE Phone1 = ? OR Phone2 = ? OR Phone3 = ?`.
- Most rows carry wasted `NULL` slots in `Phone2` and `Phone3`.

A separate `CustomerPhone` table handles zero, one, or ten phone numbers cleanly with the exact same structure.

## What does 1NF look like in MySQL 8.4?

```sql
-- Valid 1NF tables: every column holds one atomic value
CREATE TABLE OrderLines_1NF (
  OrderID      VARCHAR(10) NOT NULL,
  ProductID    VARCHAR(10) NOT NULL,
  OrderDate    DATE NOT NULL,
  CustomerName VARCHAR(60) NOT NULL,
  CustomerCity VARCHAR(60) NOT NULL,
  ProductName  VARCHAR(60) NOT NULL,
  UnitPrice    INT NOT NULL, -- UGX
  Qty          INT NOT NULL,
  PRIMARY KEY (OrderID, ProductID)
);

CREATE TABLE CustomerPhone_1NF (
  CustomerName VARCHAR(60) NOT NULL,
  Phone        VARCHAR(20) NOT NULL,
  PRIMARY KEY (CustomerName, Phone)
);

-- Now SQL can sum quantities cleanly without string splitting
SELECT ProductName, SUM(Qty) AS TotalUnitsSold
FROM OrderLines_1NF
GROUP BY ProductName;
```

## Common 1NF mistakes to avoid

- **Hiding lists inside JSON or CSV strings:** Putting `"0771000111,0752000222"` in a `TEXT` column prevents indexing and foreign-key checks.
- **Numbered columns (`Item1`, `Item2`, `Item3`):** Repeating column names are still repeating groups. Put items in rows, not across columns.
- **Forgetting a primary key:** Without a primary key, identical duplicate rows can sneak into the table silently.
- **Expecting 1NF to stop all repetition:** Seeing `Kampala` or `1500` repeated in 1NF is normal. That is exactly why 2NF and 3NF come next.

## Quick check

<details>
  <summary>1. Does adding Phone1 and Phone2 columns satisfy 1NF?</summary>
  <p>No. Numbered columns are a repeating group. A customer with three phones breaks the design, and queries must check every column.</p>
</details>

<details>
  <summary>2. What makes a good primary key for OrderLines_1NF?</summary>
  <p>The composite key <code>(OrderID, ProductID)</code>, assuming each product appears once per order line with its summed <code>Qty</code>.</p>
</details>

<details>
  <summary>3. Is a person's full name always non-atomic?</summary>
  <p>It depends on how your app uses it. If you sort or search by surname separately, split <code>FirstName</code> and <code>LastName</code>. If you only print a greeting, one field is fine.</p>
</details>

## Frequently asked questions

<details>
  <summary>What does "atomic value" mean in 1NF?</summary>
  <p>Atomic means one single, indivisible fact for your app's needs—like one price (<code>1500</code>), one phone number, or one product ID—never a list of multiple items in one cell.</p>
</details>

<details>
  <summary>Can a 1NF table still have repeated cities or product prices?</summary>
  <p>Yes. 1NF only eliminates multi-valued cells and repeating groups. Repeated facts caused by partial and transitive dependencies are fixed in 2NF and 3NF.</p>
</details>

<details>
  <summary>Is a DATE like 2026-03-01 atomic even though it has year, month, and day?</summary>
  <p>Yes. SQL treats a <code>DATE</code> column as one single typed value you can sort, compare, and query with built-in date functions.</p>
</details>

<details>
  <summary>What happens when I fix 1NF in the 3D trainer?</summary>
  <p>In Stage 1, you drag the crammed <code>Items</code> crate into the Unpack Bay to create <code>OrderLines</code>, and drag <code>CustomerPhones</code> onto the <code>CustomerPhone</code> shelf.</p>
</details>

## Sources & further reading

- Codd, E. F. (1970). *A Relational Model of Data for Large Shared Data Banks*. Communications of the ACM, 13(6).
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Oracle Corporation. *MySQL 8.4 Reference Manual* — Primary Keys and Data Types.
