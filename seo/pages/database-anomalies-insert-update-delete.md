---
slug: database-anomalies-insert-update-delete
title: Database Anomalies Explained | Normalization Warehouse
description: Learn what insert, update, and delete anomalies are using Kampala school-shop tables, valid MySQL 8.4 SQL, and a link to the live Anomaly Lab in 3D.
h1: Database Anomalies: Insert, Update, and Delete Bugs Explained
breadcrumbLabel: Database Anomalies
published: 2026-12-19
updated: 2026-12-19
related: [{"href":"/database-normalization-explained/","title":"Database Normalization Explained","desc":"Walk through the full path from 0NF to 3NF."},{"href":"/second-normal-form-2nf/","title":"Second Normal Form (2NF)","desc":"See how splitting Products stops price update bugs."},{"href":"/third-normal-form-3nf/","title":"Third Normal Form (3NF)","desc":"See how splitting Customers protects city updates."},{"href":"/glossary/#anomaly","title":"Glossary: Anomaly","desc":"Quick definition and warehouse shelf analogy."}]
---

<div class="direct-answer">
A <strong>database anomaly</strong> is a data bug caused by mixing unrelated facts into one table. There are three kinds: <strong>update anomalies</strong> (partial edits leave mismatched copies), <strong>insert anomalies</strong> (you cannot add one fact without another), and <strong>delete anomalies</strong> (deleting a row accidentally wipes out an unrelated fact).
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-2">Open the Anomaly Lab in 3D</a>
</div>

## What causes anomalies in plain words?

**The rule in plain words:** When two separate subjects share one table, changing one subject accidentally breaks the other.

**Formal rule:** Modification anomalies arise from unnormalized schemas containing functional dependencies that are not enforced by a table's candidate keys, causing redundant storage of facts across tuples.

Here is a flattened 1NF `OrderLines` slice showing how mixing `Orders`, `Customers`, and `Products` on one shelf creates all three bugs:

| OrderID | ProductID | CustomerName | CustomerCity | ProductName | UnitPrice | Qty |
| --- | --- | --- | --- | --- | --- | --- |
| O1 | P1 | Aisha | Kampala | Pen | 1500 | 10 |
| O3 | P4 | Aisha | Kampala | Calculator | 25000 | 1 |
| O3 | P1 | Aisha | Kampala | Pen | 1500 | 5 |
| O5 | P1 | Brian | Jinja | Pen | 1500 | 20 |

<figure class="diagram">
  <svg viewBox="0 0 700 132" width="700" height="132" role="img" aria-labelledby="anom-svg-title anom-svg-desc">
    <title id="anom-svg-title">The three database anomalies in one view</title>
    <desc id="anom-svg-desc">Three cards side by side: Update Anomaly shows Pen price 1500 clashing with 1800; Insert Anomaly shows Stapler blocked without an OrderID; Delete Anomaly shows Calculator lost when Order O3 is deleted.</desc>
    <rect x="10" y="16" width="216" height="100" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <text x="118" y="44" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#92400e">Update Anomaly</text>
    <text x="118" y="70" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">O1 Pen = 1800 UGX</text>
    <text x="118" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#991b1b">O5 Pen still = 1500 UGX!</text>
    <rect x="242" y="16" width="216" height="100" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="350" y="44" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#0c4a6e">Insert Anomaly</text>
    <text x="350" y="70" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">Add Stapler (5000 UGX)</text>
    <text x="350" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#991b1b">Blocked: no OrderID yet!</text>
    <rect x="474" y="16" width="216" height="100" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
    <text x="582" y="44" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#991b1b">Delete Anomaly</text>
    <text x="582" y="70" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#0f172a">Delete Order O3</text>
    <text x="582" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#991b1b">Calculator record vanishes!</text>
  </svg>
  <figcaption>Text summary: Update anomalies cause disagreeing copies of Pen's price. Insert anomalies block adding unsold items like Stapler. Delete anomalies lose Calculator when Order O3 is removed.</figcaption>
</figure>

## What is an update anomaly?

An **update anomaly** happens when the same fact is stored in multiple rows and a change misses at least one copy.

In the table above, Pen (`P1`) costs `1,500` UGX on orders `O1`, `O3`, and `O5`. If a cashier updates `O1` to `1,800` UGX and forgets `O3` and `O5`, the shop database now claims a Pen costs **both** `1,800` and `1,500` UGX on the same day.

**How 2NF & 3NF fix it:** Keep `UnitPrice` once in `Products`, and keep `CustomerCity` once in `Customers`. Editing Pen's price or Aisha's city updates **one single row**.

## What is an insert anomaly?

An **insert anomaly** happens when you cannot record one valid fact until you also invent an unrelated fact.

Suppose the Kampala shop buys a brand-new item: **Stapler (`P5`, `5,000` UGX)**. Nobody has ordered one yet. In the 1NF table above, the primary key is `(OrderID, ProductID)`, and primary keys can never be `NULL`. So SQL rejects inserting Stapler without a fake order ID!

**How 2NF & 3NF fix it:** With a separate `Products(ProductID PK, ProductName, UnitPrice)` table, you insert Stapler cleanly with zero orders needed. Likewise, a separate `Customers` table lets a new customer sign up before buying anything.

## What is a delete anomaly?

A **delete anomaly** happens when deleting a row destroys a separate fact you wanted to keep.

In our shop dataset, **Order `O3`** is the *only* order that contains a **Calculator (`P4`, `25,000` UGX)**. If Aisha cancels `O3` and you delete its rows from the 1NF table, the shop completely forgets that Calculators exist—along with their product code and price!

**How 2NF & 3NF fix it:** Deleting `O3` removes rows from `OrderLines` and `Orders`, while `(P4, 'Calculator', 25000)` stays safe on the `Products` shelf.

## Side-by-side comparison: 1NF vs 3NF in MySQL 8.4

```sql
-- ❌ Before (1NF flat table): triggers insert anomaly!
INSERT INTO OrderLines_1NF (OrderID, ProductID, ProductName, UnitPrice, Qty)
VALUES (NULL, 'P5', 'Stapler', 5000, 0);
-- Error: Column 'OrderID' cannot be null

-- ❌ Before (1NF flat table): partial update creates contradiction
UPDATE OrderLines_1NF
SET UnitPrice = 1800
WHERE OrderID = 'O1' AND ProductID = 'P1';
-- O3 and O5 still say 1500!

-- ✅ After (3NF schema): clean, safe one-row operations
INSERT INTO Products (ProductID, ProductName, UnitPrice)
VALUES ('P5', 'Stapler', 5000);

UPDATE Products
SET UnitPrice = 1800
WHERE ProductID = 'P1';

-- Deleting O3 never removes Calculator (P4) from Products
DELETE FROM OrderLines WHERE OrderID = 'O3';
DELETE FROM Orders WHERE OrderID = 'O3';
```

## Common mistakes when diagnosing anomalies

- **Calling every error an anomaly:** A syntax typo or wrong password is not a modification anomaly. Anomalies come specifically from schema design mixing unrelated entities.
- **Assuming `ON DELETE CASCADE` prevents delete anomalies:** Cascades delete *child* rows cleanly, which is the opposite of protecting master records like `Products` from being deleted with an order.
- **Testing only happy-path reads:** A messy table looks fine when you only run `SELECT *`. Always test what happens when you *edit*, *add an unused item*, or *delete the last link*.

## Quick check

<details>
  <summary>1. Deleting the only Music class wipes out Mr. Kato's teacher record. Which anomaly is this?</summary>
  <p>A <strong>delete anomaly</strong>. Teacher facts should sit in a separate <code>Teachers</code> table so deleting a class keeps Mr. Kato's record.</p>
</details>

<details>
  <summary>2. You cannot register a new student until they pick a course. Which anomaly is this?</summary>
  <p>An <strong>insert anomaly</strong>. Splitting <code>Students</code> away from <code>Enrolments</code> fixes it immediately.</p>
</details>

<details>
  <summary>3. Changing Jinja to Jinja City updates two orders and misses one. Which anomaly is this?</summary>
  <p>An <strong>update anomaly</strong>. Keeping <code>CustomerCity</code> once in <code>Customers</code> eliminates the mismatch.</p>
</details>

## Frequently asked questions

<details>
  <summary>Which normal form eliminates the most anomalies?</summary>
  <p>Reaching <strong>3NF</strong> prevents update, insert, and delete anomalies for nearly all standard relational designs.</p>
</details>

<details>
  <summary>Why does the Anomaly Lab in the 3D warehouse work best across stages?</summary>
  <p>In the 3D trainer, you can click Update, Insert, and Delete in Stage 0 or 1 to watch rows clash, block, or vanish—then switch to Stage 3 to see all three tests pass cleanly.</p>
</details>

<details>
  <summary>Can foreign keys prevent orphaned records?</summary>
  <p>Yes. A foreign key on <code>Orders.CustomerID</code> prevents inserting an order for a customer ID that does not exist in <code>Customers</code>.</p>
</details>

## Sources & further reading

- Codd, E. F. (1970). *A Relational Model of Data for Large Shared Data Banks*. Communications of the ACM, 13(6).
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Oracle Corporation. *MySQL 8.4 Reference Manual* — `INSERT`, `UPDATE`, `DELETE`, and Foreign Keys.
