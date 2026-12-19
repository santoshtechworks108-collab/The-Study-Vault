# SANTOSH TECHWORKS — NCERT MATHEMATICS SERIES
## Class 11 Mathematics: Chapter 7 — Binomial Theorem
**Curriculum Coverage:** NCERT Class 11 Mathematics — Master Revision Notes & Key Formulas

| SUBJECT | GRADE / CLASS | CHAPTER | RESOURCE TYPE |
| :--- | :--- | :--- | :--- |
| Mathematics | Class 11 | Chapter 7 | Master Study Guide |

---

### Study Objectives & Exam Guidelines
* Master the expansion of $(a + b)^n$ for positive integral index $n$.
* Learn Pascal's Triangle properties and general/middle term formulas.
* Apply binomial expansions to numerical approximations and divisibility proofs.

---

## 1. Binomial Theorem Statement
For any positive integer $n$:
$$(a + b)^n = ^nC_0 a^n + ^nC_1 a^{n-1}b + ^nC_2 a^{n-2}b^2 + \dots + ^nC_r a^{n-r}b^r + \dots + ^nC_n b^n$$

In summation notation:
$$(a + b)^n = \sum_{r=0}^{n} ^nC_r a^{n-r} b^r$$

---

## 2. Key Terms & Properties
- **Total Number of Terms:** The expansion of $(a + b)^n$ contains **$n + 1$ terms**.
- **General Term ($T_{r+1}$):**
  $$T_{r+1} = ^nC_r a^{n-r} b^r$$
- **Middle Term(s):**
  - If $n$ is **even**, there is 1 middle term: $T_{\frac{n}{2} + 1}$.
  - If $n$ is **odd**, there are 2 middle terms: $T_{\frac{n+1}{2}}$ and $T_{\frac{n+3}{2}}$.

---

## 3. Special Expansions
1. $(1 + x)^n = ^nC_0 + ^nC_1 x + ^nC_2 x^2 + \dots + ^nC_n x^n$
2. $(1 - x)^n = ^nC_0 - ^nC_1 x + ^nC_2 x^2 - \dots + (-1)^n ^nC_n x^n$
3. Sum of binomial coefficients: $^nC_0 + ^nC_1 + \dots + ^nC_n = 2^n$

---

## 4. Worked Examples
- **Example 1:** Expand $(x + 2)^4$.
  *Solution:* $^4C_0 x^4 + ^4C_1 x^3(2) + ^4C_2 x^2(2)^2 + ^4C_3 x(2)^3 + ^4C_4 (2)^4 = x^4 + 8x^3 + 24x^2 + 32x + 16$.
- **Example 2:** Find the 4th term in expansion of $(x - 2y)^{12}$.
  *Solution:* Here $r = 3, n = 12$. $T_4 = T_{3+1} = ^{12}C_3 x^{12-3} (-2y)^3 = 220 x^9 (-8y^3) = -1760 x^9 y^3$.

---

## 5. Common Exam Mistakes to Avoid
- Confusing term number with $r$: for the $k$-th term, $r = k - 1$.
- Forgetting negative signs when expanding $(a - b)^n$.
