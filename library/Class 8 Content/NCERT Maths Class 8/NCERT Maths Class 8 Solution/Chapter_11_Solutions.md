# SANTOSH TECHWORKS — GANITA PRAKASH SERIES
## Class 8 Maths (Ganita Prakash, Part 2): Chapter 11 — Exploring Some Geometric Themes
**Curriculum Coverage:** NCERT Ganita Prakash Class 8 Maths (Part 2) — In-Text & Figure It Out Solutions


| SUBJECT | GRADE / CLASS | CHAPTER | RESOURCE TYPE |
| :--- | :--- | :--- | :--- |
| Mathematics | Class 8 | Chapter 11 | Complete Solutions |


---


## 11.1 Fractals


**Q1. (Sierpinski Triangle — Q1) Describe the first few steps that lead to the Sierpinski Triangle.**
**Solution:**
1. **Step 0:** Solid equilateral triangle.
2. **Step 1:** Join midpoints to divide into `4` smaller equilateral triangles; remove the centre (leaving `3`).
3. **Step 2:** Repeat on each remaining triangle indefinitely.


**Q2. (Sierpinski Triangle — Q2) Find the number of holes at each step.**
**Solution:** Step 0: `0` | Step 1: `1` | Step 2: `4` | Step 3: `13` | Step 4: `40`.
* **General rule:** **`3⁰ + 3¹ + … + 3ⁿ⁻¹ = (3ⁿ − 1) / 2`**.


**Q3. (Sierpinski Triangle — Q3) Find the area remaining after step `n` (starting area = `1 sq. unit`).**
**Solution:**
* **(a) Sierpinski Carpet:** Removes `1/9`, leaves `8/9` ⇒ **`(8/9)ⁿ`**.
* **(b) Sierpinski Gasket (triangle):** Removes `1/4`, leaves `3/4` ⇒ **`(3/4)ⁿ`**.


**Q4. (Koch Snowflake — Q1) Describe the first few steps.**
**Solution:** Start with an equilateral triangle. At each step, replace the middle third of every straight edge with two sides of a smaller outward-pointing equilateral triangle (`1` edge becomes `4`).


**Q5. (Koch Snowflake — Q2) Find the number of sides at step `n`.**
**Solution:** Step 0: `3` | Step 1: `12` | Step 2: `48` | Step 3: `192`. **General rule:** **`3 × 4ⁿ`**.


**Q6. (Koch Snowflake — Q3) Find the perimeter at step `n` (starting side = `1 unit`).**
**Solution:** Each step multiplies perimeter by `4/3` ⇒ **`3 × (4/3)ⁿ` units** *(grows without bound while enclosed area stays finite)*.


---


## 11.2 Visualising Solids


**Q7. Corner-cutting shapes.**
**Solution:**
* Square cut at midpoints → smaller **square** (rotated `45°`).
* Equilateral triangle cut at third-marks → **regular hexagon**.
* Square cut at third-marks → **regular octagon**.


**Q8. Match profile shapes to solids.**
**Solution:**
* **(a) Square profile:** **Cube**
* **(b) Circular profile:** **Sphere**
* **(c) Triangular profile:** **Triangular pyramid (tetrahedron)**
* **(d) Trapezium + circle:** **Frustum**
* **(e) Pentagon + rectangle:** **Pentagonal prism**


---


## 11.3–11.4 Nets & Special Solids


**Q9. Faces, edges, and vertices of a prism with `10`-sided ends (and `n`-sided base).**
**Solution:**
* **`10`-sided:** Faces `=` **`12`**, Edges `=` **`30`**, Vertices `=` **`20`**.
* **`n`-sided:** **`F = n + 2`, `E = 3n`, `V = 2n`** (`V − E + F = 2`).


**Q10. Faces, edges, and vertices of a pyramid with `10`-sided base (and `n`-sided base).**
**Solution:**
* **`10`-sided:** Faces `=` **`11`**, Edges `=` **`20`**, Vertices `=` **`11`**.
* **`n`-sided:** **`F = n + 1`, `E = 2n`, `V = n + 1`** (`V − E + F = 2`).


**Q11. How many distinct nets does a cube have?**
**Solution:** Exactly **`11` distinct nets**.


**Q12. Tetrahedron, cylinder, and cone nets.**
**Solution:**
* **Regular tetrahedron:** One large equilateral triangle divided into `4` smaller equilateral triangles by joining midpoints.
* **Cylinder:** A rectangle (`length = 2πr`, `height = h`) + **two circles** of radius `r`.
* **Cone:** A circular sector (`arc length = 2πr`) + **one circle** of radius `r`.


---


## 11.5 Views, Projections & Optical Illusions


**Q13. Count cubes in a step-pyramid stack (layers `1, 3, 6, 10`).**
**Solution:** `1 + 3 + 6 + 10 =` **`20 cubes`** *(a tetrahedral number)*.


**Q14. What 2D shapes can a cube’s shadow/projection make?**
**Solution:** Up to **`5` distinct shapes:** **square, rectangle, parallelogram, rhombus,** and **regular hexagon** *(viewed along a body diagonal)*.


**Q15. Penrose staircase & impossible (Penrose) triangle.**
**Solution:**
* **Penrose staircase:** Impossible 2D optical illusion; a real ball would always reach a genuine lowest step.
* **Impossible triangle:** Can be built to look closed from **one exact angle only**. It works because the brain assumes a single 3D interpretation, checks local corners rather than the whole shape, and prefers smooth continuous connections.


---


## Key Exam Chapter Summary
* **Euler’s Formula:** `V − E + F = 2` for every convex polyhedron.
* **Cube Nets:** Exactly `11`; shadows include up to a **regular hexagon**.
* **Fractals:** Sierpinski Gasket area `= (3/4)ⁿ`; Carpet `= (8/9)ⁿ`; Koch Snowflake perimeter `= 3 × (4/3)ⁿ`.
