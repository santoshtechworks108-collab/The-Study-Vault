# SANTOSH TECHWORKS — NCERT MATHEMATICS SERIES
## Class 12 Mathematics: Chapter 9 — Differential Equations
**Curriculum Coverage:** NCERT Class 12 Mathematics — Master Revision Notes & Key Formulas

| SUBJECT | GRADE / CLASS | CHAPTER | RESOURCE TYPE |
| :--- | :--- | :--- | :--- |
| Mathematics | Class 12 | Chapter 9 | Master Study Guide |

---

### Study Objectives & Exam Guidelines
* Determine Order and Degree of differential equations.
* Solve Variable Separable, Homogeneous, and First-Order Linear Differential Equations.
* Calculate Integrating Factor ($\text{IF} = e^{\int P \, dx}$) and find general/particular solutions.

---

## 1. Order & Degree
- **Order:** The order of the highest derivative present in the differential equation.
- **Degree:** The highest power/exponent of the highest order derivative, provided equation is a polynomial in derivatives.

---

## 2. Solving First-Order Differential Equations
1. **Variable Separable Form:** $f(y) \, dy = g(x) \, dx \implies \int f(y) \, dy = \int g(x) \, dx + C$.
2. **Homogeneous Equations:** $\frac{dy}{dx} = f\left(\frac{y}{x}\right) \implies$ Substitute $y = v x \implies \frac{dy}{dx} = v + x \frac{dv}{dx}$.
3. **Linear Differential Equations:** $\frac{dy}{dx} + P(x) y = Q(x)$
   - **Integrating Factor:** $\text{IF} = e^{\int P \, dx}$
   - **General Solution:** $y \cdot (\text{IF}) = \int Q(x) \cdot (\text{IF}) \, dx + C$

---

## 3. Worked Examples
- **Example 1:** Find order and degree of $\frac{d^2y}{dx^2} + \left(\frac{dy}{dx}\right)^3 + y = 0$.
  *Solution:* Highest derivative is $\frac{d^2y}{dx^2} \implies \text{Order} = 2$. Power of highest derivative is $1 \implies \text{Degree} = 1$.
- **Example 2:** Solve $\frac{dy}{dx} + y = e^{-x}$.
  *Solution:* $P = 1, Q = e^{-x}$. $\text{IF} = e^{\int 1 \, dx} = e^x$.
  Solution: $y e^x = \int e^{-x} e^x \, dx = \int 1 \, dx = x + C \implies y = (x + C) e^{-x}$.

---

## 4. Common Exam Mistakes to Avoid
- Attempting to state degree when the differential equation is not a polynomial in derivatives (e.g. $\sin(y')$ has undefined degree).
- Forgetting to multiply $Q(x)$ by Integrating Factor $\text{IF}$ before integrating.
