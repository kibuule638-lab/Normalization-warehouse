---
slug: third-normal-form-3nf
title: Third Normal Form (3NF) Guide | Normalization Warehouse
description: Learn Third Normal Form (3NF) in plain words. Remove transitive dependencies with Kampala shop tables, MySQL 8.4 SQL, myths busted, and Stage 3 in 3D.
h1: Third Normal Form (3NF): Remove Transitive Dependencies
breadcrumbLabel: Third Normal Form (3NF)
published: 2026-12-19
updated: 2026-12-19
related: [{"href":"/second-normal-form-2nf/","title":"Second Normal Form (2NF)","desc":"Prerequisite step: eliminate partial dependencies first."},{"href":"/bcnf-vs-3nf/","title":"BCNF vs 3NF","desc":"See the one rare case where BCNF is stricter than 3NF."},{"href":"/normalization-vs-denormalization/","title":"Normalization vs Denormalization","desc":"When teams intentionally relax 3NF for reporting speed."},{"href":"/database-normalization-quiz/","title":"12-Question Normalization Quiz","desc":"Test your skills on shop and transfer examples."}]
---

<div class="direct-answer">
<strong>Third Normal Form (3NF)</strong> means a table is already in 2NF and has <strong>no transitive dependencies</strong>: no non-key column may depend on another non-key column. Every descriptive fact must point straight to the primary key—remembered as: <em>the key, the whole key, and nothing but the key</em>.
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-3">Try 3NF in the 3D warehouse</a>
</div>

## What is the rule for Third Normal Form (3NF)?

**The rule in plain words:** Every detail on a shelf must describe the key directly, never by piggybacking on another detail.

**Formal rule:** A relation is in Third Normal Form (3NF) if it is in 2NF and, for every non-trivial functional dependency `X → A`, either `X` is a superkey or `A` is a prime attribute (part of a candidate key).

In everyday database design, reaching **3NF** stops repeated facts, protects against anomalies, and keeps SQL joins clean and predictable.

## What is a transitive dependency?

Think of a chain of arrows `A → B → C`. Here `A` is the primary key, `B` is a non-key column, and `C` depends on `B` rather than directly on `A`.

In our 2NF `Orders` table:

| OrderID | OrderDate | CustomerName | CustomerCity |
| --- | --- | --- | --- |
| O1 | 2026-03-01 | Aisha | Kampala |
| O2 | 2026-03-02 | Brian | Jinja |
| O3 | 2026-03-04 | Aisha | Kampala |
| O4 | 2026-03-05 | Carol | Kampala |
| O5 | 2026-03-07 | Brian | Jinja |

`OrderID` determines which customer placed the order. The customer determines `CustomerCity`. So `CustomerCity` **piggybacks** through the customer!

<figure class="diagram">
  <svg viewBox="0 0 700 155" width="700" height="155" role="img" aria-labelledby="nf3-svg-title nf3-svg-desc">
    <title id="nf3-svg-title">Breaking the transitive dependency chain from 2NF Orders to 3NF</title>
    <desc id="nf3-svg-desc">Top row shows broken 2NF chain: OrderID arrow to CustomerID arrow to CustomerCity. Bottom row shows fixed 3NF split: Orders holds OrderID and CustomerID foreign key, Customers holds CustomerID, CustomerName, and CustomerCity.</desc>
    <rect x="20" y="18" width="128" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="84" y="45" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="#991b1b">OrderID</text>
    <line x1="148" y1="40" x2="210" y2="40" stroke="#dc2626" stroke-width="2.5"/>
    <polygon points="210,34 220,40 210,46" fill="#dc2626"/>
    <rect x="220" y="18" width="160" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="300" y="45" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="#991b1b">Customer (non-key)</text>
    <line x1="380" y1="40" x2="442" y2="40" stroke="#dc2626" stroke-width="2.5"/>
    <polygon points="442,34 452,40 442,46" fill="#dc2626"/>
    <rect x="452" y="18" width="220" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="562" y="45" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="#991b1b">CustomerCity (piggyback)</text>
    <rect x="20" y="92" width="290" height="46" rx="8" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
    <text x="165" y="120" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#065f46">Orders(OrderID PK, OrderDate, CustomerID FK)</text>
    <line x1="310" y1="115" x2="366" y2="115" stroke="#059669" stroke-width="2.5" stroke-dasharray="6,4"/>
    <polygon points="366,109 376,115 366,121" fill="#059669"/>
    <rect x="376" y="92" width="296" height="46" rx="8" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
    <text x="524" y="120" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#065f46">Customers(CustomerID PK, Name, City)</text>
  </svg>
  <figcaption>Text summary: The chain OrderID → Customer → CustomerCity is broken by moving CustomerName and CustomerCity onto Customers and keeping CustomerID as a foreign key on Orders.</figcaption>
</figure>

## Before and after: introducing the Customers shelf

When we split out `Customers` with a stable `CustomerID` key, we also upgrade `CustomerPhone` to reference `CustomerID` instead of `CustomerName`.

**`Customers` (3NF)**

| CustomerID | CustomerName | CustomerCity |
| --- | --- | --- |
| C1 | Aisha | Kampala |
| C2 | Brian | Jinja |
| C3 | Carol | Kampala |

**`Orders` (3NF)**

| OrderID | OrderDate | CustomerID |
| --- | --- | --- |
| O1 | 2026-03-01 | C1 |
| O2 | 2026-03-02 | C2 |
| O3 | 2026-03-04 | C1 |
| O4 | 2026-03-05 | C3 |
| O5 | 2026-03-07 | C2 |

Now suppose Aisha moves from **Kampala** to **Entebbe**. You update **one cell** in `Customers`, and every order (`O1`, `O3`) automatically reflects Entebbe through the foreign key `C1`.

## What does 3NF look like in MySQL 8.4?

```sql
-- 3NF split: Customers separated from Orders with stable CustomerID
CREATE TABLE Customers (
  CustomerID   VARCHAR(10) PRIMARY KEY,
  CustomerName VARCHAR(60) NOT NULL,
  CustomerCity VARCHAR(60) NOT NULL
);

CREATE TABLE Orders (
  OrderID    VARCHAR(10) PRIMARY KEY,
  OrderDate  DATE NOT NULL,
  CustomerID VARCHAR(10) NOT NULL,
  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)
);

-- Update Aisha's city in ONE single row
UPDATE Customers
SET CustomerCity = 'Entebbe'
WHERE CustomerID = 'C1';
```

## How to spot a transitive dependency fast

Whenever you inspect a 2NF table with a single-column primary key, walk across each non-key column and ask two quick questions:

- **"Does this value describe the row's subject directly, or does it describe another column in this row?"** On `Orders`, `OrderDate` describes the order directly. `CustomerCity` describes the customer, not the order.
- **"If I change this value for one customer, would I have to edit multiple orders?"** If the answer is yes, you just caught a transitive dependency hiding in plain sight.

Splitting out that second subject (`Customers`, `Suppliers`, `Departments`, or `Branches`) gives every fact one permanent home and makes updates reliable.

## Another quick example: Employees and Departments

Transitive chains appear in almost every business database. Take `Employees(EmpID, EmpName, DeptID, DeptName)`:

- `DeptName` depends on `DeptID`, not directly on `EmpID`.
- Split into `Departments(DeptID PK, DeptName)` and `Employees(EmpID PK, EmpName, DeptID FK)`.

If you rename department `D2` from `"IT"` to `"Engineering"`, you edit one row in `Departments` instead of hundreds of employee rows.

## Common 3NF myths and mistakes

- **Myth: "3NF removes all repeated values."** False! Foreign keys like `C1` and `C2` *intentionally* repeat in `Orders` to connect rows back to `Customers`.
- **Mistake: Leaving `CustomerName` as the linking key.** Two customers can share a name. Always link tables with a unique ID like `CustomerID`.
- **Mistake: Forgetting `CustomerPhone`.** Once `Customers` has `CustomerID`, point `CustomerPhone` to `CustomerID` too so renaming Aisha never breaks her phone rows.
- **Mistake: Ignoring calculated columns.** Storing `LineTotal` next to `Qty` and `UnitPrice` inside one table risks mismatch if `Qty` changes without recomputing `LineTotal`. Calculate totals in a query or view.

## Quick check

<details>
  <summary>1. In Orders(OrderID, CustomerID, CustomerCity), which column causes the transitive dependency?</summary>
  <p><code>CustomerCity</code>. It depends on <code>CustomerID</code> (a non-key column in <code>Orders</code>), not directly on <code>OrderID</code>.</p>
</details>

<details>
  <summary>2. Why can a new customer register before buying anything once we reach 3NF?</summary>
  <p>Because <code>Customers</code> is its own table keyed by <code>CustomerID</code>. No order is required to store a customer record.</p>
</details>

<details>
  <summary>3. If Brian deletes his last order O5, is his phone number lost?</summary>
  <p>No. His record lives in <code>Customers</code> and his number lives in <code>CustomerPhone</code>, both separate from <code>Orders</code>.</p>
</details>

## Frequently asked questions

<details>
  <summary>What does "the key, the whole key, and nothing but the key" mean?</summary>
  <p>It summarizes 1NF through 3NF: every column belongs to a primary key (1NF), depends on the entire composite key (2NF), and depends on nothing except the key (3NF).</p>
</details>

<details>
  <summary>Is 3NF good enough for production apps?</summary>
  <p>Yes. Most web apps, school portals, and retail databases stop at 3NF because it prevents everyday anomalies while remaining simple to query.</p>
</details>

<details>
  <summary>When is 3NF different from BCNF?</summary>
  <p>Only when a table has multiple overlapping candidate keys and a non-superkey determines part of another candidate key. See our <a href="/bcnf-vs-3nf/">BCNF vs 3NF</a> guide for a clear example.</p>
</details>

<details>
  <summary>Should I store CustomerCity in its own Cities table?</summary>
  <p>Only if you store extra facts about each city (like district or delivery fee) or need a strict dropdown list. Otherwise keeping <code>CustomerCity</code> on <code>Customers</code> is already 3NF.</p>
</details>

## Sources & further reading

- Codd, E. F. (1971). *Further Normalization of the Data Base Relational Model*. IBM Research Report RJ909.
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Oracle Corporation. *MySQL 8.4 Reference Manual* — Foreign Key Constraints and `UPDATE` Syntax.
