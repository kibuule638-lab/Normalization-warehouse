---
slug: database-normalization-explained
title: Database Normalization (0NF–3NF) | Normalization Warehouse
description: A plain-English guide to database normalization from 0NF to 3NF with worked school-shop tables, MySQL 8.4 examples, anomalies, and a free 3D trainer.
h1: Database Normalization Explained: From Messy Table to 3NF
breadcrumbLabel: Normalization Explained
published: 2026-12-19
updated: 2026-12-19
showToc: true
related: [{"href":"/first-normal-form-1nf/","title":"First Normal Form (1NF)","desc":"Remove comma-separated lists and repeating groups."},{"href":"/second-normal-form-2nf/","title":"Second Normal Form (2NF)","desc":"Fix partial dependencies on composite primary keys."},{"href":"/third-normal-form-3nf/","title":"Third Normal Form (3NF)","desc":"Split transitive chains so facts depend only on the key."},{"href":"/database-anomalies-insert-update-delete/","title":"Insert, Update & Delete Anomalies","desc":"See the three bugs normalization prevents."},{"href":"/bcnf-vs-3nf/","title":"BCNF vs 3NF","desc":"Learn when Boyce-Codd Normal Form goes one step further."}]
---

<div class="direct-answer">
<strong>Database normalization</strong> is the process of splitting one crowded table into smaller, linked tables so every fact is stored once. It removes repeated values and prevents edit, add, and delete mistakes. Most everyday apps aim for <strong>Third Normal Form (3NF)</strong>, stepping through 1NF and 2NF in order.
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/">Try it in the 3D warehouse</a>
  <a class="btn btn-secondary" href="/database-normalization-quiz/">Take the 12-question quiz</a>
</div>

## What is database normalization in plain words?

Imagine a school-supplies shop in Kampala selling pens, rulers, notebooks, and calculators priced in Ugandan Shillings (UGX). If the shop writes every order on one wide sheet, the sheet quickly fills with repeated cities, repeated product prices, and cells jammed with lists.

Normalization reorganizes that wide sheet into neat warehouse shelves:

- **One table** stores facts about **one subject** (Customers, Products, Orders, or OrderLines).
- **One row** stores **one record** (for example, Aisha's customer details).
- **One cell** stores **one single value** (never a bag of items or two phone numbers).
- **Primary keys** uniquely identify each row, while **foreign keys** link shelves together.

**Formal definition:** Normalization is a stepwise decomposition method introduced by Edgar F. Codd (1970) that applies functional-dependency rules to reduce data redundancy and prevent update, insertion, and deletion anomalies in relational databases.

## Why does normalization matter for real databases?

Every beginner wonders why we bother splitting one simple spreadsheet into five SQL tables. The answer shows up the moment data changes.

Suppose the shop raises the price of a **Pen** from `1,500` UGX to `1,800` UGX. In one giant unnormalized table, Pen appears in orders `O1`, `O3`, and `O5`. If you edit two rows and forget the third, your database contradicts itself.

Without normalization, three bugs appear regularly:

1. **Update anomaly:** Updating a repeated fact in one row leaves stale copies in other rows.
2. **Insert anomaly:** You cannot add a new product (like a Stapler) until someone buys it inside an order.
3. **Delete anomaly:** Deleting the only order containing a Calculator erases the Calculator's name and price forever.

Read the full breakdown with worked tables in our guide to [insert, update, and delete anomalies](/database-anomalies-insert-update-delete/).

## How do 0NF, 1NF, 2NF, and 3NF fit together?

Each normal form builds strictly on the one before it. You never skip 1NF to jump to 3NF. Think of it as three short warehouse inspections:

<figure class="diagram">
  <svg viewBox="0 0 760 150" width="760" height="150" role="img" aria-labelledby="norm-flow-title norm-flow-desc">
    <title id="norm-flow-title">Database normalization steps from 0NF to 3NF</title>
    <desc id="norm-flow-desc">Four connected boxes showing progression: 0NF messy single sheet with lists, 1NF one value per cell, 2NF every column depends on the whole key, and 3NF no piggyback dependencies between non-key columns.</desc>
    <rect x="8" y="20" width="166" height="106" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
    <text x="91" y="48" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#0f172a">0NF (Unnormalized)</text>
    <text x="91" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#334155">1 giant ShopData table</text>
    <text x="91" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#334155">Lists jammed in cells</text>
    <line x1="174" y1="73" x2="200" y2="73" stroke="#0369a1" stroke-width="3"/>
    <polygon points="200,67 210,73 200,79" fill="#0369a1"/>
    <rect x="210" y="20" width="162" height="106" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="291" y="48" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#0c4a6e">1NF (Atomic)</text>
    <text x="291" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">One value per slot</text>
    <text x="291" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">No repeating groups</text>
    <line x1="372" y1="73" x2="398" y2="73" stroke="#0f766e" stroke-width="3"/>
    <polygon points="398,67 408,73 398,79" fill="#0f766e"/>
    <rect x="408" y="20" width="162" height="106" rx="12" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/>
    <text x="489" y="48" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#134e4a">2NF (Whole Key)</text>
    <text x="489" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">No partial dependency</text>
    <text x="489" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">Products split out</text>
    <line x1="570" y1="73" x2="596" y2="73" stroke="#059669" stroke-width="3"/>
    <polygon points="596,67 606,73 596,79" fill="#059669"/>
    <rect x="606" y="20" width="146" height="106" rx="12" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
    <text x="679" y="48" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#064e3b">3NF (Direct)</text>
    <text x="679" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">No transitive chain</text>
    <text x="679" y="96" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">Customers split out</text>
  </svg>
  <figcaption>Text summary: Unnormalized (0NF) puts repeating lists in one table. 1NF makes every cell hold one value. 2NF ensures columns depend on the whole primary key. 3NF removes links between non-key columns.</figcaption>
</figure>

| Normal Form | Plain Rule | What Changes in Our Shop |
| --- | --- | --- |
| **0NF** | Everything sits on one messy shelf. | `ShopData` jams phones and item lists into single cells. |
| **1NF** | One value per cell, no lists. | Items unpack into `OrderLines`; phones unpack into `CustomerPhone`. |
| **2NF** | Every column depends on the **whole** key. | `ProductName` and `UnitPrice` move to `Products`; `OrderDate` and customer columns move to `Orders`. |
| **3NF** | No non-key column depends on another non-key column. | `CustomerName` and `CustomerCity` move to `Customers`, linked by `CustomerID`. |

## Worked example: starting with the messy 0NF table

Here is the unnormalized `ShopData` table for five orders in our Kampala school-supplies shop. Spot the three red flags: comma-separated phone numbers, packed item lists, and repeated customer cities.

| OrderID | OrderDate | CustomerName | CustomerCity | CustomerPhones | Items |
| --- | --- | --- | --- | --- | --- |
| O1 | 2026-03-01 | Aisha | Kampala | 0771000111, 0752000222 | Pen x10 @1500; Notebook x2 @3500 |
| O2 | 2026-03-02 | Brian | Jinja | 0700333444 | Ruler x5 @2000 |
| O3 | 2026-03-04 | Aisha | Kampala | 0771000111, 0752000222 | Calculator x1 @25000; Pen x5 @1500 |
| O4 | 2026-03-05 | Carol | Kampala | 0782555666 | Notebook x4 @3500; Ruler x2 @2000 |
| O5 | 2026-03-07 | Brian | Jinja | 0700333444 | Pen x20 @1500 |

Try running a simple query like "How many Pens did we sell this week?" on this table. Standard SQL cannot sum `"Pen x10 @1500; Notebook x2 @3500"` cleanly without fragile string parsing. That is why we normalize step by step.

## Step 1: Reaching First Normal Form (1NF)

**The rule in plain words:** One slot holds one single value. Never cram a list into one cell.

To fix `ShopData`, we unpack the two multi-valued columns:

1. `Items` becomes one row per order-product pair in `OrderLines`, keyed by the composite primary key `(OrderID, ProductID)`.
2. `CustomerPhones` becomes one row per phone number in `CustomerPhone`, keyed by `(CustomerName, Phone)` for now (and upgraded to `CustomerID` in 3NF).

Here is a slice of `OrderLines` once every cell holds a single atomic value:

| OrderID | ProductID | OrderDate | CustomerName | CustomerCity | ProductName | UnitPrice | Qty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| O1 | P1 | 2026-03-01 | Aisha | Kampala | Pen | 1500 | 10 |
| O1 | P3 | 2026-03-01 | Aisha | Kampala | Notebook | 3500 | 2 |
| O2 | P2 | 2026-03-02 | Brian | Jinja | Ruler | 2000 | 5 |
| O3 | P4 | 2026-03-04 | Aisha | Kampala | Calculator | 25000 | 1 |
| O3 | P1 | 2026-03-04 | Aisha | Kampala | Pen | 1500 | 5 |
| O4 | P3 | 2026-03-05 | Carol | Kampala | Notebook | 3500 | 4 |
| O4 | P2 | 2026-03-05 | Carol | Kampala | Ruler | 2000 | 2 |
| O5 | P1 | 2026-03-07 | Brian | Jinja | Pen | 1500 | 20 |

Every cell is now atomic, so SQL can finally run `SUM(Qty)`. Yet notice that **Pen (`1500`)** and **Kampala** still repeat across multiple rows. Dive deeper in [First Normal Form (1NF)](/first-normal-form-1nf/).

## Step 2: Reaching Second Normal Form (2NF)

**The rule in plain words:** On a table with a two-part key, every column must depend on the **whole** key, not just half.

In our 1NF `OrderLines` table, the composite primary key is `(OrderID, ProductID)`. Check each column one by one:

- `ProductName` and `UnitPrice` depend **only on `ProductID`**. A Pen costs `1,500` UGX on every order. That is a **partial dependency**.
- `OrderDate`, `CustomerName`, and `CustomerCity` depend **only on `OrderID`**. Knowing the order number already gives you the date and buyer. Another **partial dependency**.
- `Qty` depends on **both `OrderID` and `ProductID`**. You must know both the order and the item to know how many were bought.

So we split `OrderLines` into three tables:

- **`Products(ProductID PK, ProductName, UnitPrice)`** — 4 clean rows, one per school supply.
- **`Orders(OrderID PK, OrderDate, CustomerName, CustomerCity)`** — 5 rows, one per order.
- **`OrderLines(OrderID PK/FK, ProductID PK/FK, Qty)`** — 8 rows, holding only the quantity.

Now you can add a new product (`P5`, `Stapler`, `5000` UGX) even before anyone orders it. Walk through every arrow in [Second Normal Form (2NF)](/second-normal-form-2nf/).

## Step 3: Reaching Third Normal Form (3NF)

**The rule in plain words:** Every non-key column must depend directly on the primary key, never by piggybacking on another non-key column.

Look closely at the 2NF `Orders` table:

| OrderID | OrderDate | CustomerName | CustomerCity |
| --- | --- | --- | --- |
| O1 | 2026-03-01 | Aisha | Kampala |
| O2 | 2026-03-02 | Brian | Jinja |
| O3 | 2026-03-04 | Aisha | Kampala |
| O4 | 2026-03-05 | Carol | Kampala |
| O5 | 2026-03-07 | Brian | Jinja |

`CustomerCity` describes the **customer**, not the **order**. It follows a chain: `OrderID → CustomerID → CustomerCity`. That piggyback chain is a **transitive dependency**.

By adding a `Customers` table with a stable `CustomerID` primary key, we reach clean **3NF** across five focused tables:

**Customers**

| CustomerID | CustomerName | CustomerCity |
| --- | --- | --- |
| C1 | Aisha | Kampala |
| C2 | Brian | Jinja |
| C3 | Carol | Kampala |

**CustomerPhone**

| CustomerID | Phone |
| --- | --- |
| C1 | 0771000111 |
| C1 | 0752000222 |
| C2 | 0700333444 |
| C3 | 0782555666 |

**Orders**

| OrderID | OrderDate | CustomerID |
| --- | --- | --- |
| O1 | 2026-03-01 | C1 |
| O2 | 2026-03-02 | C2 |
| O3 | 2026-03-04 | C1 |
| O4 | 2026-03-05 | C3 |
| O5 | 2026-03-07 | C2 |

`Products` stays untouched (`P1`–`P4`), and `OrderLines` keeps `(OrderID, ProductID, Qty)`. If Aisha moves from Kampala to Entebbe, you update **one single cell** in `Customers`. See the full transitive dependency walkthrough in [Third Normal Form (3NF)](/third-normal-form-3nf/).

## What does the finished 3NF schema look like in MySQL 8.4?

Below is the complete, valid MySQL 8.4 schema for the normalized Kampala school-supplies shop, including primary keys, foreign keys, and a sample join query.

```sql
-- Complete 3NF schema for the Kampala school-supplies shop (MySQL 8.4)
CREATE TABLE Customers (
  CustomerID   VARCHAR(10) PRIMARY KEY,
  CustomerName VARCHAR(60) NOT NULL,
  CustomerCity VARCHAR(60) NOT NULL
);

CREATE TABLE CustomerPhone (
  CustomerID VARCHAR(10) NOT NULL,
  Phone      VARCHAR(20) NOT NULL,
  PRIMARY KEY (CustomerID, Phone),
  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)
);

CREATE TABLE Products (
  ProductID   VARCHAR(10) PRIMARY KEY,
  ProductName VARCHAR(60) NOT NULL,
  UnitPrice   INT NOT NULL CHECK (UnitPrice >= 0) -- UGX
);

CREATE TABLE Orders (
  OrderID    VARCHAR(10) PRIMARY KEY,
  OrderDate  DATE NOT NULL,
  CustomerID VARCHAR(10) NOT NULL,
  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)
);

CREATE TABLE OrderLines (
  OrderID   VARCHAR(10) NOT NULL,
  ProductID VARCHAR(10) NOT NULL,
  Qty       INT NOT NULL CHECK (Qty > 0),
  PRIMARY KEY (OrderID, ProductID),
  FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
  FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
);

-- Rebuild an order receipt cleanly with JOINs
SELECT o.OrderID, o.OrderDate, c.CustomerName, p.ProductName,
       ol.Qty, p.UnitPrice, (ol.Qty * p.UnitPrice) AS LineTotalUGX
FROM Orders o
JOIN Customers c ON c.CustomerID = o.CustomerID
JOIN OrderLines ol ON ol.OrderID = o.OrderID
JOIN Products p ON p.ProductID = ol.ProductID
WHERE o.OrderID = 'O1';
```

## Is 3NF always the final step, or should you go further?

For almost all transaction-heavy apps (shops, bookings, school systems, inventory), **3NF** is the sweet spot. Two related ideas help you decide when to adjust:

- **Stricter normalization ([BCNF vs 3NF](/bcnf-vs-3nf/)):** When a table has overlapping candidate keys, Boyce-Codd Normal Form catches one subtle edge case that 3NF allows.
- **Planned copies ([Normalization vs Denormalization](/normalization-vs-denormalization/)):** Analytics dashboards sometimes copy a summary total or keep a snapshot `SalePrice` at order time so old receipts never change when catalog prices rise.

Note that keeping `SalePrice` on `OrderLines` is a **business rule** (recording the historical price paid on that day), not a normalization failure.

## Common normalization mistakes beginners make

- **Thinking 3NF bans repeated IDs:** Foreign keys like `C1` and `P1` *must* repeat to link rows together. Normalization removes repeated descriptive facts like cities and prices, not linking keys.
- **Skipping 1NF:** Trying to fix partial dependencies before unpacking lists makes functional dependencies impossible to read.
- **Using a customer's name as a primary key:** Two buyers can both be named Aisha. A surrogate key like `CustomerID` (`C1`, `C2`, `C3`) never breaks when someone changes their name.
- **Over-splitting unrelated columns:** A `ZipCode` or `City` lookup table only helps when you need to validate or attach extra attributes to each city. Do not create empty one-column tables without a real reason.

## Try it hands-on

Move the crates yourself across all four stages and watch the live SQL tables, dependency arrows, and Anomaly Lab respond immediately.

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-0">Start Stage 0 in 3D</a>
  <a class="btn btn-secondary" href="/glossary/">Browse the glossary</a>
</div>

## Quick check

<details>
  <summary>1. In a 3NF schema, why is it fine for C1 to appear twice in Orders?</summary>
  <p><code>C1</code> is a foreign key linking orders back to Aisha's row in <code>Customers</code>. Repeating a short key preserves the relationship without duplicating Aisha's name or city.</p>
</details>

<details>
  <summary>2. Which normal form fixes a single table cell holding "Pen, Ruler, Notebook"?</summary>
  <p>First Normal Form (1NF). Every cell must hold one single atomic value with no comma-separated lists.</p>
</details>

<details>
  <summary>3. If UnitPrice sits inside OrderLines(OrderID, ProductID, Qty, UnitPrice), which rule breaks?</summary>
  <p>Second Normal Form (2NF). <code>UnitPrice</code> depends only on <code>ProductID</code>, which is only part of the composite key <code>(OrderID, ProductID)</code>.</p>
</details>

## Frequently asked questions

<details>
  <summary>What is the difference between 1NF, 2NF, and 3NF in one sentence each?</summary>
  <p><strong>1NF</strong> puts one value in every cell. <strong>2NF</strong> makes every column depend on the whole primary key. <strong>3NF</strong> makes every non-key column depend only on the key, never on another non-key column.</p>
</details>

<details>
  <summary>Do I need to memorize higher forms like 4NF and 5NF first?</summary>
  <p>No. Most database courses and real web apps focus on 1NF through 3NF (and occasionally BCNF). Mastering 3NF eliminates the vast majority of everyday data bugs.</p>
</details>

<details>
  <summary>Does normalizing a database make queries slower?</summary>
  <p>Joining well-indexed primary and foreign keys is very fast on modern databases. It usually speeds up writes and shrinks duplicate rows. Heavy reporting queries can use summary tables or views if needed.</p>
</details>

<details>
  <summary>Why does Normalization Warehouse use a school-supplies shop example?</summary>
  <p>Everyone understands pens, notebooks, prices, and buyers without needing domain jargon. The small Kampala shop dataset has just enough rows to trigger every rule and anomaly clearly.</p>
</details>

<details>
  <summary>Can I copy the SQL from this guide into MySQL directly?</summary>
  <p>Yes. Every schema snippet in this guide uses standard MySQL 8.4 syntax including primary keys, foreign keys, and <code>CHECK</code> constraints (enforced starting in MySQL 8.0.16).</p>
</details>

## Sources & further reading

- Codd, E. F. (1970). *A Relational Model of Data for Large Shared Data Banks*. Communications of the ACM, 13(6), 377–387.
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Date, C. J. *An Introduction to Database Systems* (8th ed.). Addison-Wesley.
- Oracle Corporation. *MySQL 8.4 Reference Manual* — `CREATE TABLE`, Foreign Key Constraints, and `CHECK` Constraints.
