---
slug: about
title: About Normalization Warehouse | Stanley
description: Who built Normalization Warehouse, why it uses a 3D Kampala school-supplies shop, how lessons are verified, and how to report a mistake.
h1: About Normalization Warehouse
breadcrumbLabel: About
published: 2026-12-19
updated: 2026-12-19
ogType: website
showToc: false
related: [{"href":"/database-normalization-explained/","title":"Database Normalization Explained","desc":"Read the main step-by-step guide."},{"href":"/privacy/","title":"Privacy Policy","desc":"What small flags are saved in your browser."}]
---

<div class="direct-answer">
<strong>Normalization Warehouse</strong> is a free interactive learning tool and plain-English guide created by <strong>Stanley</strong>, an IT student and developer. It helps absolute beginners understand 0NF, 1NF, 2NF, and 3NF visually by arranging 3D warehouse shelves while live relational tables update alongside them.
</div>

## Why I built this

Most database normalization tutorials start with abstract letters like `R(A, B, C, D)` and functional-dependency math before learners have ever seen a real table break.

I wanted something concrete. Everyone understands a small school-supplies shop—Aisha, Brian, and Carol buying pens, rulers, notebooks, and calculators in Ugandan Shillings (UGX). Turning tables into shelves, columns into crates, and primary keys into gold key plates makes rules like *"depend on the whole key"* click visually.

## How accuracy is checked

- Every table row in these static guides matches the exact seed data inside the interactive 3D trainer (`CUSTOMERS`, `PRODUCTS`, and `ORDERS`).
- All SQL examples follow standard **MySQL 8.4** syntax, including primary keys, foreign keys, and `CHECK` constraints.
- Definitions cross-check standard database textbooks: Codd (1970, 1971, 1974), Elmasri &amp; Navathe, Silberschatz/Korth/Sudarshan, and C. J. Date.
- No invented reviews, fake statistics, awards, or unverified claims appear on this site.

## Found an error or want to suggest an improvement?

If you spot a typo, a misleading explanation, or a SQL edge case, please send a short note to:

- **Email:** <a href="mailto:kplar19@gmail.com">kplar19@gmail.com</a>

I read every correction and update the affected lesson and its "Last updated" date clearly.

<div class="cta-row">
  <a class="btn btn-primary" href="/app/">Open the 3D trainer</a>
  <a class="btn btn-secondary" href="/">Back to Home</a>
</div>
