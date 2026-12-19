# SANTOSH TECHWORKS — NCERT MATHEMATICS SERIES
## Class 12 Mathematics: Chapter 7 — Integrals
**Curriculum Coverage:** NCERT Class 12 Mathematics — Master Revision Notes & Key Formulas

| SUBJECT | GRADE / CLASS | CHAPTER | RESOURCE TYPE |
| :--- | :--- | :--- | :--- |
| Mathematics | Class 12 | Chapter 7 | Master Study Guide |

---

### Study Objectives & Exam Guidelines
* Master Indefinite Integrals, standard integration formulas, and Integration by Substitution.
* Master Integration by Parts ($\int u \, dv = u v - \int v \, du$) and Partial Fractions.
* Master Definite Integrals and Fundamental Theorem of Calculus along with properties.

---

## 1. Standard Integration Formulas
1. $\int x^n \, dx = \frac{x^{n+1}}{n+1} + C \quad (n \neq -1)$
2. $\int \frac{1}{x} \, dx = \ln|x| + C$
3. $\int e^x \, dx = e^x + C$
4. $\int \sin x \, dx = -\cos x + C, \quad \int \cos x \, dx = \sin x + C$
5. $\int \sec^2 x \, dx = \tan x + C, \quad \int \frac{1}{x^2 + a^2} \, dx = \frac{1}{a} \tan^{-1}\left(\frac{x}{a}\right) + C$
6. $\int \frac{1}{\sqrt{a^2 - x^2}} \, dx = \sin^{-1}\left(\frac{x}{a}\right) + C$

---

## 2. Integration Methods
- **Integration by Substitution:** Set $u = g(x) \implies du = g'(x) dx$.
- **Integration by Parts (ILATE Rule):**
  $$\int u v \, dx = u \int v \, dx - \int \left( u' \int v \, dx \right) dx$$
- **Special Form:** $\int e^x [f(x) + f'(x)] \, dx = e^x f(x) + C$.

---

## 3. Definite Integral Properties
1. $\int_a^b f(x) \, dx = \int_a^b f(t) \, dt$
2. $\int_a^b f(x) \, dx = -\int_b^a f(x) \, dx$
3. $\int_a^b f(x) \, dx = \int_a^c f(x) \, dx + \int_c^b f(x) \, dx$
4. **King's Property:** $\int_0^a f(x) \, dx = \int_0^a f(a - x) \, dx$
5. $\int_{-a}^a f(x) \, dx = 2 \int_0^a f(x) \, dx$ if $f(x)$ is EVEN, and $0$ if $f(x)$ is ODD.

---

## 4. Worked Examples
- **Example 1:** Evaluate $\int_0^{\pi/2} \frac{\sin x}{\sin x + \cos x} \, dx$.
  *Solution:* Let $I = \int_0^{\pi/2} \frac{\sin x}{\sin x + \cos x} \, dx$. By King's Property, $I = \int_0^{\pi/2} \frac{\cos x}{\cos x + \sin x} \, dx$.
  Adding both: $2I = \int_0^{\pi/2} 1 \, dx = \frac{\pi}{2} \implies I = \frac{\pi}{4}$.

---

## 5. Common Exam Mistakes to Avoid
- Forgetting constant of integration $+C$ in indefinite integrals.
- Incorrect order of integration by parts (ILATE: Inverse, Logarithmic, Algebraic, Trigonometric, Exponential).
