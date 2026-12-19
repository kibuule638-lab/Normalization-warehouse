---
slug: bcnf-vs-3nf
title: BCNF vs 3NF Explained | Normalization Warehouse
description: Understand Boyce-Codd Normal Form (BCNF) vs Third Normal Form (3NF) with a simple school tutoring table, MySQL 8.4 SQL, and clear decision rules.
h1: BCNF vs 3NF: What Boyce-Codd Normal Form Adds
breadcrumbLabel: BCNF vs 3NF
published: 2026-12-19
updated: 2026-12-19
related: [{"href":"/third-normal-form-3nf/","title":"Third Normal Form (3NF)","desc":"Learn the 3NF rule before comparing it with BCNF."},{"href":"/database-normalization-explained/","title":"Database Normalization Explained","desc":"Full walkthrough from 0NF through 3NF."},{"href":"/normalization-vs-denormalization/","title":"Normalization vs Denormalization","desc":"Practical trade-offs beyond textbook purity."},{"href":"/database-normalization-quiz/","title":"12-Question Normalization Quiz","desc":"Practice spotting keys and dependencies."}]
---

<div class="direct-answer">
<strong>BCNF (Boyce-Codd Normal Form)</strong> is a slightly stricter version of <strong>3NF</strong>. In 3NF, a non-key arrow into part of a candidate key is allowed. In BCNF, <strong>every determinant on the left side of a functional dependency must be a superkey</strong>. Most tables in 3NF are already in BCNF.
</div>

<div class="cta-row">
  <a class="btn btn-primary" href="/app/#stage-3">Practice 3NF in the 3D warehouse</a>
</div>

## What is the rule for BCNF vs 3NF?

**The rule in plain words:** If column X tells you column Y, then X itself must uniquely identify the whole row.

**Formal rule:** A relation is in **BCNF** if for every non-trivial functional dependency `X → Y`, **`X` is a superkey**. **3NF** accepts that rule *or* allows `Y` to be a prime attribute (part of a candidate key).

Because BCNF closes that extra exception, **every BCNF table is automatically in 3NF**, while a few rare 3NF tables are not in BCNF.

<figure class="diagram">
  <svg viewBox="0 0 640 138" width="640" height="138" role="img" aria-labelledby="bcnf-svg-title bcnf-svg-desc">
    <title id="bcnf-svg-title">Nested relationship between 1NF, 2NF, 3NF, and BCNF</title>
    <desc id="bcnf-svg-desc">Four nested rounded rectangles showing BCNF strictly inside 3NF, which sits inside 2NF, which sits inside 1NF.</desc>
    <rect x="20" y="10" width="600" height="118" rx="18" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
    <text x="44" y="36" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#334155">1NF (atomic cells)</text>
    <rect x="115" y="24" width="490" height="90" rx="16" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
    <text x="139" y="50" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#0c4a6e">2NF (whole key)</text>
    <rect x="225" y="38" width="365" height="62" rx="14" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/>
    <text x="249" y="64" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#134e4a">3NF (no transitive chain)</text>
    <rect x="385" y="48" width="190" height="42" rx="12" fill="#d1fae5" stroke="#059669" stroke-width="2"/>
    <text x="480" y="74" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#065f46">BCNF (left side = key)</text>
  </svg>
  <figcaption>Text summary: Every BCNF table passes 3NF, every 3NF table passes 2NF, and every 2NF table passes 1NF. Only tables with overlapping candidate keys fall in the narrow gap between 3NF and BCNF.</figcaption>
</figure>

## When is a table in 3NF but NOT in BCNF?

This only happens when **three rare conditions** are all true at once:

1. The table has **at least two candidate keys**.
2. Those candidate keys are **composite** (more than one column).
3. They **overlap** (share at least one column).

In our school-supplies shop (`Customers`, `CustomerPhone`, `Products`, `Orders`, `OrderLines`), none of the five tables have overlapping composite candidate keys—so our 3NF shop schema is **already in BCNF**!

Now look at a classic school tutoring table that creates the gap: `Tutoring(Student, Subject, Tutor)`.

Rules for this school:
- Each **Tutor** teaches **only one Subject** (`Tutor → Subject`).
- Each **Student** has **one Tutor** per **Subject** (`(Student, Subject) → Tutor`).

| Student | Subject | Tutor |
| --- | --- | --- |
| Aisha | Math | Mr. Okello |
| Brian | Math | Mr. Okello |
| Aisha | Science | Ms. Namazzi |
| Carol | Math | Ms. Apio |

Look at the two overlapping composite candidate keys: `(Student, Subject)` and `(Student, Tutor)`.

- **Is it in 3NF?** Yes! The extra rule is `Tutor → Subject`, and `Subject` is a *prime attribute* (part of `(Student, Subject)`). 3NF allows it.
- **Is it in BCNF?** No! In `Tutor → Subject`, **`Tutor` is NOT a superkey** on its own—Mr. Okello appears twice (for Aisha and Brian).
- **The hidden bug:** If Brian and Aisha both drop Math, Mr. Okello disappears and you lose the fact that Mr. Okello teaches Math!

## How do you fix it into BCNF (and what is the trade-off)?

Split off `Tutor → Subject` into its own table:

**`Tutors`** (BCNF)

| Tutor | Subject |
| --- | --- |
| Mr. Okello | Math |
| Ms. Namazzi | Science |
| Ms. Apio | Math |

**`StudentTutors`** (BCNF)

| Student | Tutor |
| --- | --- |
| Aisha | Mr. Okello |
| Brian | Mr. Okello |
| Aisha | Ms. Namazzi |
| Carol | Ms. Apio |

Now every determinant is a superkey, and Mr. Okello's subject stays safe even with zero students.

**The famous catch:** BCNF decomposition is not always **dependency preserving**. Notice `StudentTutors` no longer stores `Subject`, so preventing Aisha from accidentally getting *two different Math tutors* requires joining both tables (or a constraint check across tables). That is why textbooks say:
- **3NF** always preserves dependencies and is lossless.
- **BCNF** removes *all* functional-dependency redundancy, occasionally at the cost of checking one rule across a join.

## How to test any table for BCNF in 3 steps

When designing a real database schema, use this quick three-step check before worrying about Boyce-Codd Normal Form:

1. **List every non-trivial dependency `X → Y`:** Write down which columns truly determine other columns based on your business rules—not just based on five sample rows.
2. **Find every candidate key:** Check which minimal column (or pair of columns) uniquely identifies every possible row.
3. **Inspect the left side (`X`):** If `X` is always a superkey, your table is already in BCNF. If `X` is not a superkey, split `X → Y` into its own lookup table (`X` becomes its primary key) and check whether you still need to enforce cross-table uniqueness.

In practice, adding a **surrogate primary key** (such as `TutorID` in `Tutors`) does **not** magically fix BCNF if `TutorName` is still unique or still repeats with `Subject`. Always test the real-world rules between columns.

## MySQL 8.4 example

```sql
-- BCNF split for the tutoring example
CREATE TABLE Tutors (
  Tutor   VARCHAR(60) PRIMARY KEY,
  Subject VARCHAR(60) NOT NULL
);

CREATE TABLE StudentTutors (
  Student VARCHAR(60) NOT NULL,
  Tutor   VARCHAR(60) NOT NULL,
  PRIMARY KEY (Student, Tutor),
  FOREIGN KEY (Tutor) REFERENCES Tutors(Tutor)
);

-- Rebuild full tutoring schedule
SELECT st.Student, t.Subject, st.Tutor
FROM StudentTutors st
JOIN Tutors t ON t.Tutor = st.Tutor
ORDER BY st.Student, t.Subject;
```

## Quick check

<details>
  <summary>1. Are all five tables in our 3NF Kampala school-supplies shop already in BCNF?</summary>
  <p>Yes! None of <code>Customers</code>, <code>CustomerPhone</code>, <code>Products</code>, <code>Orders</code>, or <code>OrderLines</code> has overlapping composite candidate keys.</p>
</details>

<details>
  <summary>2. What is the single difference between 3NF and BCNF?</summary>
  <p>For every non-trivial dependency <code>X → Y</code>, BCNF requires <code>X</code> to be a superkey with no exceptions. 3NF also allows <code>Y</code> to be part of a candidate key.</p>
</details>

<details>
  <summary>3. If a table has only one candidate key, can it be in 3NF and fail BCNF?</summary>
  <p>No. Failing BCNF while passing 3NF requires at least two overlapping composite candidate keys.</p>
</details>

## Frequently asked questions

<details>
  <summary>Should beginners aim for 3NF or BCNF?</summary>
  <p>Start by mastering 3NF. For the vast majority of real tables, 3NF and BCNF produce the exact same schema anyway.</p>
</details>

<details>
  <summary>Does every BCNF schema guarantee lossless joins?</summary>
  <p>Yes. Standard BCNF decomposition always creates a lossless join—you can reconstruct the original rows cleanly with <code>JOIN</code>s.</p>
</details>

<details>
  <summary>Why is 3NF sometimes chosen over BCNF?</summary>
  <p>Because a 3NF design can always preserve every dependency so each rule can be checked inside a single table, while a BCNF split sometimes needs a check across two tables (in the tutoring example, enforcing one tutor per student per subject).</p>
</details>

## Sources & further reading

- Codd, E. F. (1974). *Recent Investigations into Relational Data Base Systems*. IFIP Congress.
- Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. *Database System Concepts* (7th ed.). McGraw-Hill.
- Elmasri, R., &amp; Navathe, S. B. *Fundamentals of Database Systems* (7th ed.). Pearson.
- Date, C. J. *An Introduction to Database Systems* (8th ed.). Addison-Wesley.
