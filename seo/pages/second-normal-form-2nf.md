---
slug: second-normal-form-2nf
title: Second Normal Form (2NF) Guide | Normalization Warehouse
description: Master Second Normal Form (2NF) by fixing partial dependencies on composite primary keys with school-shop tables, MySQL 8.4 SQL, and Stage 2 in 3D.
h1: Second Normal Form (2NF): Depend on the Whole Key
breadcrumbLabel: Second Normal Form (2NF)
published: 2026-12-19
updated: 2026-12-19
related: [{"href":"/first-normal-form-1nf/","title":"First Normal Form (1NF)","desc":"Prerequisite step: make every cell atomic first."},{"href":"/third-normal-form-3nf/","title":"Third Normal Form (3NF)","desc":"Next step: remove transitive dependencies on Orders."},{"href":"/glossary/#partial","title":"Glossary: Partial Dependency","desc":"See how half-key arrows work in the 3D warehouse."},{"href":"/database-anomalies-insert-update-delete/","title":"Insert, Update & Delete Anomalies","desc":"See why splitting Products fixes insert and delete bugs."}]
---

<div class="direct-answer">
<strong>Second Normal Form (2NF)</strong> means a table is already in 1NF and every non-key column depends on the <strong>entire primary key</strong>, not just part of it. It removes <strong>partial dependencies</strong> whenever a table uses a composite (multi-column) primary key, splitting single-key facts into their own tables.
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-2">Try 2NF in the 3D warehouse</a>
</div>

## What is the rule for Second Normal Form (2NF)?

**The rule in plain words:** Every column on a shelf must depend on the **whole** key plate, never on just half of it.

**Formal rule:** A relation is in Second Normal Form (2NF) if it is in 1NF and no non-prime attribute (a column outside any candidate key) is functionally dependent on a proper subset of any candidate key.

Notice an important shortcut: if a table's primary key is a **single column** (like `CustomerID` alone), it cannot have a partial dependency—it passes 2NF automatically once it is in 1NF.

## What is a partial dependency in the 1NF OrderLines table?

After Stage 1, our `OrderLines` table uses the composite key `(OrderID, ProductID)`. Check every other column by asking: *"Do I need BOTH `OrderID` AND `ProductID` to know this value?"*

| Column | Needed Key Column(s) | Partial Dependency? | Correct Shelf |
| --- | --- | --- | --- |
| `ProductName` | `ProductID` only | Yes — half the key | `Products` |
| `UnitPrice` | `ProductID` only | Yes — half the key | `Products` |
| `OrderDate` | `OrderID` only | Yes — half the key | `Orders` |
| `CustomerName` | `OrderID` only | Yes — half the key | `Orders` (then `Customers` in 3NF) |
| `CustomerCity` | `OrderID` only | Yes — half the key | `Orders` (then `Customers` in 3NF) |
| `Qty` | **`(OrderID, ProductID)`** | No — whole key | Stays on `OrderLines` |

<figure class="diagram">
  <svg viewBox="0 0 700 175" width="700" height="175" role="img" aria-labelledby="nf2-svg-title nf2-svg-desc">
    <title id="nf2-svg-title">Partial dependencies inside composite key (OrderID, ProductID)</title>
    <desc id="nf2-svg-desc">Composite key box with OrderID and ProductID. Amber arrows show OrderDate, CustomerName, and CustomerCity depending only on OrderID, and ProductName and UnitPrice depending only on ProductID. A green arrow shows Qty depending on both halves together.</desc>
    <rect x="20" y="20" width="160" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="100" y="47" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" font-weight="700" fill="#92400e">OrderID (PK part)</text>
    <rect x="20" y="110" width="160" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="100" y="137" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" font-weight="700" fill="#92400e">ProductID (PK part)</text>
    <line x1="180" y1="42" x2="290" y2="42" stroke="#d97706" stroke-width="2.5"/>
    <polygon points="290,36 300,42 290,48" fill="#d97706"/>
    <rect x="300" y="18" width="376" height="48" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
    <text x="488" y="47" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="#92400e">Partial: OrderDate, CustomerName, CustomerCity</text>
    <line x1="180" y1="132" x2="290" y2="132" stroke="#d97706" stroke-width="2.5"/>
    <polygon points="290,126 300,132 290,138" fill="#d97706"/>
    <rect x="300" y="108" width="376" height="48" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
    <text x="488" y="137" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="#92400e">Partial: ProductName, UnitPrice (UGX)</text>
    <line x1="180" y1="54" x2="290" y2="85" stroke="#059669" stroke-width="2.5"/>
    <line x1="180" y1="120" x2="290" y2="89" stroke="#059669" stroke-width="2.5"/>
    <rect x="300" y="72" width="160" height="30" rx="6" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
    <text x="380" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#065f46">Full key: Qty</text>
  </svg>
  <figcaption>Text summary: OrderDate, CustomerName, and CustomerCity depend only on OrderID. ProductName and UnitPrice depend only on ProductID. Only Qty depends on both key columns together.</figcaption>
</figure>

## Before and after: moving partial columns to their own shelves

Here are the three clean tables that replace our bloated 1NF `OrderLines` table:

**`Products`** (key: `ProductID`)

| ProductID | ProductName | UnitPrice |
| --- | --- | --- |
| P1 | Pen | 1500 |
| P2 | Ruler | 2000 |
| P3 | Notebook | 3500 |
| P4 | Calculator | 25000 |

**`Orders`** (key: `OrderID`)

| OrderID | OrderDate | CustomerName | CustomerCity |
| --- | --- | --- | --- |
| O1 | 2026-03-01 | Aisha | Kampala |
| O2 | 2026-03-02 | Brian | Jinja |
| O3 | 2026-03-04 | Aisha | Kampala |
| O4 | 2026-03-05 | Carol | Kampala |
| O5 | 2026-03-07 | Brian | Jinja |

**`OrderLines`** (key: `OrderID, ProductID`)

| OrderID | ProductID | Qty |
| --- | --- | --- |
| O1 | P1 | 10 |
| O1 | P3 | 2 |
| O2 | P2 | 5 |
| O3 | P4 | 1 |
| O3 | P1 | 5 |
| O4 | P3 | 4 |
| O4 | P2 | 2 |
| O5 | P1 | 20 |

Two real-world wins appear right away: you can add a new unsold **Stapler** (`P5`, `5000` UGX) to `Products` anytime, and updating Pen's price changes **one single cell** instead of three order lines.

## What does 2NF look like in MySQL 8.4?

```sql
-- 2NF schema: Products and Orders split away from OrderLines
CREATE TABLE Products (
  ProductID   VARCHAR(10) PRIMARY KEY,
  ProductName VARCHAR(60) NOT NULL,
  UnitPrice   INT NOT NULL CHECK (UnitPrice >= 0) -- UGX
);

CREATE TABLE Orders_2NF (
  OrderID      VARCHAR(10) PRIMARY KEY,
  OrderDate    DATE NOT NULL,
  CustomerName VARCHAR(60) NOT NULL,
  CustomerCity VARCHAR(60) NOT NULL
);

CREATE TABLE OrderLines (
  OrderID   VARCHAR(10) NOT NULL,
  ProductID VARCHAR(10) NOT NULL,
  Qty       INT NOT NULL CHECK (Qty > 0),
  PRIMARY KEY (OrderID, ProductID),
  FOREIGN KEY (OrderID) REFERENCES Orders_2NF(OrderID),
  FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
);

-- Safe insert: add an unsold item without creating a fake order
INSERT INTO Products (ProductID, ProductName, UnitPrice)
VALUES ('P5', 'Stapler', 5000);
```

## Why isn't 2NF finished yet?

Look closely at `Orders_2NF`: Aisha's city (`Kampala`) still sits on both `O1` and `O3`, and Brian's city (`Jinja`) sits on both `O2` and `O5`. Those repeats are **transitive dependencies**, not partial dependencies, because `Orders_2NF` has a single-column primary key (`OrderID`). Fixing them takes us to [Third Normal Form (3NF)](/third-normal-form-3nf/).

## Common 2NF mistakes

- **Moving `Qty` off `OrderLines`:** Quantity belongs to a specific product inside a specific order, so it requires the whole composite key.
- **Inventing a fake ID just to skip 2NF:** Adding `LineID INT AUTO_INCREMENT` hides the composite key `(OrderID, ProductID)` on paper, but the partial dependency on `ProductID` still creates update anomalies! Always check every **candidate key**, not just the surrogate ID.
- **Trying to apply 2NF before 1NF:** Make sure cells contain single values first so dependencies are clear.

## Quick check

<details>
  <summary>1. In a library table Loans(BookID, MemberID, Title, DueDate), which column breaks 2NF?</summary>
  <p><code>Title</code> depends only on <code>BookID</code>, regardless of which member borrowed the book. Move <code>Title</code> into a <code>Books</code> table keyed by <code>BookID</code>.</p>
</details>

<details>
  <summary>2. Does a 1NF table with a single-column primary key automatically pass 2NF?</summary>
  <p>Yes—assuming it has no other multi-column candidate keys. A single-column key cannot be split into a proper subset.</p>
</details>

<details>
  <summary>3. If Pen is deleted from Order O5, does Pen vanish from Products in 2NF?</summary>
  <p>No. Only the line in <code>OrderLines</code> is deleted; Pen remains safely in <code>Products</code>.</p>
</details>

## Frequently asked questions

<details>
  <summary>What is a composite key?</summary>
  <p>A composite key combines two or more columns to identify each row uniquely—like <code>(OrderID, ProductID)</code> on <code>OrderLines</code>—because neither column alone is unique.</p>
</details>

<details>
  <summary>What is the difference between a partial dependency and a full dependency?</summary>
  <p>A full dependency needs every column in the primary key. A partial dependency needs only one part of a composite key.</p>
</details>

<details>
  <summary>Should I keep historical prices on OrderLines in a real store?</summary>
  <p>Yes—storing <code>UnitPriceAtSale</code> records the price the customer actually agreed to on that order date, which depends on the order and product together, while the live catalog price stays in <code>Products</code>.</p>
</details>

<details>
  <summary>Does 2NF fix CustomerCity repeating across orders?</summary>
  <p>No. <code>CustomerCity</code> repeats inside <code>Orders_2NF</code>, which has a single-column key (<code>OrderID</code>). That is a transitive dependency fixed by 3NF.</p>
</details>

## Sources & further reading

- Codd, E. F. (1971). *Further Normalization of the Data Base Relational Model*. IBM Research Report RJ909.
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Oracle Corporation. *MySQL 8.4 Reference Manual* — Foreign Key Constraints.
