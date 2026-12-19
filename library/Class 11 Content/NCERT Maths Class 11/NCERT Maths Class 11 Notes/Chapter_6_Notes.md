# SANTOSH TECHWORKS — NCERT MATHEMATICS SERIES
## Class 11 Mathematics: Chapter 6 — Permutations and Combinations
**Curriculum Coverage:** NCERT Class 11 Mathematics — Master Revision Notes & Key Formulas

| SUBJECT | GRADE / CLASS | CHAPTER | RESOURCE TYPE |
| :--- | :--- | :--- | :--- |
| Mathematics | Class 11 | Chapter 6 | Master Study Guide |

---

### Study Objectives & Exam Guidelines
* Master Fundamental Principle of Counting (Addition and Multiplication Rules).
* Understand factorials, permutations (arrangements where order matters), and combinations (selections where order does not matter).
* Solve real-world word problems involving circular permutations and restricted selections.

---

## 1. Fundamental Principle of Counting
- **Multiplication Principle:** If an event occurs in $m$ ways and a second event in $n$ ways, both in succession occur in $m \times n$ ways.
- **Addition Principle:** If an event can occur in $m$ ways OR $n$ ways mutually exclusively, it occurs in $m + n$ ways.

---

## 2. Factorial Notation
- $n! = n \times (n-1) \times (n-2) \times \dots \times 3 \times 2 \times 1$.
- Special cases: $0! = 1$ and $1! = 1$.

---

## 3. Permutations & Combinations Formulas

- **Permutations ($^nP_r$):** Number of arrangements of $n$ distinct objects taken $r$ at a time:
  $$^nP_r = \frac{n!}{(n-r)!}$$
- **Permutations with Repetitions:** Number of arrangements of $n$ objects where $p_1$ are of one kind, $p_2$ of second kind:
  $$\text{Arrangements} = \frac{n!}{p_1! \, p_2! \, \dots \, p_k!}$$
- **Combinations ($^nC_r$):** Number of selections of $n$ distinct objects taken $r$ at a time:
  $$^nC_r = \frac{n!}{r!(n-r)!}$$

---

## 4. Key Properties of Combinations
1. $^nC_0 = ^nC_n = 1$
2. $^nC_r = ^nC_{n-r}$
3. $^nC_a = ^nC_b \implies a = b \text{ or } a + b = n$
4. $^nC_r + ^nC_{r-1} = ^{n+1}C_r$

---

## 5. Worked Examples
- **Example 1:** How many 3-digit numbers can be formed from digits $1, 2, 3, 4, 5$ if no digit is repeated?
  *Solution:* $^5P_3 = \frac{5!}{(5-3)!} = \frac{120}{2} = 60$.
- **Example 2:** In how many ways can a committee of 3 members be selected from 7 people?
  *Solution:* $^7C_3 = \frac{7!}{3! \times 4!} = \frac{7 \times 6 \times 5}{3 \times 2 \times 1} = 35$.

---

## 6. Common Exam Mistakes to Avoid
- Confusing permutations (order matters) with combinations (order does not matter).
- Forgetting to account for repeated letters in anagram/word arrangement problems.
