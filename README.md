# Santosh TechWorks StudySpace

A lightweight, static study and quiz site for chapter-based school learning. It is designed for GitHub Pages and uses relative paths throughout.

The landing page includes class filters for Classes 6–10 and subject filters for Mathematics, Science, English, and Social Science. The landing and quiz pages share an interactive celestial backdrop that respects reduced-motion preferences. A theme toggle switches between light and dark mode and remembers the selection across both pages.

## Project structure

```text
quiz_session/
├── index.html                         # Landing page and class/subject/chapter picker
├── quiz-session.html                  # Reusable one-question-at-a-time quiz
├── quizzes.json                       # Content registry for classes, subjects, and chapters
├── content/
│   ├── class6_SocialQuiz.md            # Class 6 Social Science source quiz
│   ├── class6_chapter7_IntroductionToIndia'sCulturalRoots.md # Class 6 Social Science source quiz
│   ├── class6_math_perimeter_and_area.md # Class 6 Mathematics quiz
│   ├── class6_math_data_handling.md     # Class 6 Mathematics quiz
│   └── Class8_Hydrogen_mcq             # Class 8 Chemistry source quiz
├── notes/                              # Downloadable study files referenced by quizzes.json
│   └── practice_set/                    # Downloadable practice sets and worksheets
└── assets/
    ├── Santosh_TechWorks_Developer_Icon_512.png
    ├── platform.css
    ├── landing.js
    ├── quiz-session.css
    └── quiz-session.js
```

## Run locally

The browser fetches `quizzes.json` and the Markdown source, so serve the folder over HTTP rather than opening the page as a `file://` URL:

```powershell
cd E:\quiz_session
python -m http.server 8000
```

Open <http://localhost:8000>.

## Add a class, subject, chapter, or quiz

1. Add a class object to `quizzes.json` with a unique `id` and display `name`.
2. Add subjects under that class. Each subject has an `id`, `name`, and `chapters` array.
3. Add a chapter with a unique `id`, `title`, and optional `description`.
4. Put the chapter's multiple-choice Markdown file under `content/` and set `quizFile` to its relative path. The parser supports numbered bold questions with `* A)` options and numbered answer keys, as well as `**N.**`, `N.`, or `### N.` question headings with `A.` options and answer-key tables (including headings such as `# Answer Key – Chapter Name`) or inline `**Answer: B) ...**` answers.
5. To make the quiz available, provide `quizFile`; the landing page reads the source to display its question count. The session parser validates that each question has options and a matching answer-key entry.
6. To add downloadable notes, place the file in the project and set `notesFile` to its relative path. Use `null` when notes are not ready.
7. To add a practice set or worksheet, set `practiceFile` to its relative path. The chapter card shows Quiz, Notes, and Practice as separate actions, with a disabled unavailable state for missing resources. Download controls URL-encode each path segment, so filenames containing spaces or Unicode characters work on GitHub Pages.

The registry currently includes Classes 6–10, all four core subjects, and Chemistry for Class 8. Chapters without quiz, notes, or practice files remain visible as upcoming entries with unavailable actions.

## Available chapter notes

| Class | Subject | Chapter or resource | File |
|---|---|---|---|
| Class 6 | Social Science | India's Cultural Roots | `notes/Class_6_Social_Science_Chapter_7_Indias_Cultural_Roots.pdf` |
| Class 8 | Science | Chapter 5: Exploring Forces | `notes/Class_8_Science_Chapter_5_Exploring_Forces_Notes.pdf` |
| Class 8 | Science | Chapter 8: Nature of Matter | `notes/Class_8_Science_Chapter_8_Nature_of_Matter_Notes.pdf` |
| Class 8 | Science | Chapter 9: Solutes, Solvents and Solutions | `notes/Class_8_Science_Chapter_9_Solutes_Solvents_Solutions_Notes.pdf` |
| Class 8 | Science | Chapter 10: Light, Mirrors and Lenses | `notes/Class_8_Science_Chapter_10_Light_Mirrors_Lenses_Notes.pdf` |
| Class 8 | Science | Light and Spherical Mirrors | `notes/Light_and_Spherical_Mirrors_Class_8_Notes.pdf` |
| Class 8 | Chemistry | Hydrogen | `notes/Class_8_Chemistry_Chapter_Hydrogen_Notes.pdf` |

## Available Class 6 Social Science quizzes

| Chapter | Quiz source |
|---|---|
| India's Cultural Roots | `content/class6_chapter7_IntroductionToIndia'sCulturalRoots.md` |

## Available Class 6 Mathematics quizzes

| Chapter | Quiz source |
|---|---|
| Perimeter and Area | `content/class6_math_perimeter_and_area.md` |
| Data Handling | `content/class6_math_data_handling.md` |

## Available Class 8 Science quizzes

| Chapter | Quiz source |
|---|---|
| Chapter 8: Nature of Matter | `content/nature_of_matter_class8.md` |
| Chapter 9: Solutes, Solvents and Solutions | `content/world_of_solute_solvent_and_mixtures_class8.md` |
| Chapter 10: Light, Mirrors and Lenses | `content/Class8_mirror_and_lenses.md` |
| Refraction of Light | `content/Refraction_quiz.md` |

## Available practice sets and worksheets

| Class | Subject | Practice set | File |
|---|---|---|---|
| Class 6 | Mathematics | Perimeter and Area Test | `notes/practice_set/Class_6_Mathematics_Perimeter_and_Area_Test.pdf` |
| Class 7 | English | Admission Test Practice Set | `notes/practice_set/Class 7 Admission Test English Practice Set.pdf` |
| Class 7 | Mathematics | Admission Test Practice Set | `notes/practice_set/Class 7 Admission Test Maths Practice Set.pdf` |
| Class 8 | Mathematics | Mathematics Practice Set 1 | `notes/practice_set/Class 8 Mathematics – Practice Set 1.pdf` |
| Class 8 | Mathematics | Compound Interest Practice Set 1 | `notes/practice_set/Class_8_Mathematics_Compound_Interest_Practice_Set_1.pdf` |
| Class 8 | Mathematics | Circumference and Area Practice Set 2 | `notes/practice_set/Class_8_Mathematics_Circumference_and_Area_Practice_Set_2.pdf` |
| Class 8 | Mathematics | Quadrilaterals Question Paper | `notes/practice_set/Class_8_Mathematics_Quadrilaterals_Question_Paper.pdf` |
| Class 8 | Mathematics | Ganita Prakash: Chapters 1 to 7 Worksheet | `notes/practice_set/Ganita_Prakash_Class_8_Mathematics_Worksheet.pdf` |

## Available Class 8 Mathematics quizzes

| Chapter | Quiz source |
|---|---|
| Compound Interest | `content/compound_interest_class8.md` |
| Circumference and Area | `content/circumferrence_and_Area_class_8.md` |
| Quadrilaterals | `content/class8_Quadrilaterals.md` |
| Pie Charts | `content/class8_pie_charts.md` |

Example:

```json
{
  "id": "new-chapter",
  "title": "A New Chapter",
  "description": "Short chapter summary.",
  "quizFile": "content/new-chapter.md",
  "notesFile": "notes/new-chapter-notes.pdf",
  "practiceFile": "notes/practice_set/new-chapter-practice.pdf"
}
```

The class and subject selectors are populated from the registry; no UI code changes are needed when adding content that follows this structure.

## Quiz behavior

- Quiz questions are grouped in source order into sets of up to 10, labeled Quiz Set 1, Quiz Set 2, and so on. Learners choose a set before starting.
- Each Science question has 70 seconds; questions in every other subject have 40 seconds. The countdown appears at the top right and runs separately for each question. On timeout, that question is marked unanswered and the next question starts automatically.
- Correct and incorrect answers receive immediate feedback; the source can optionally include `Explanation:` or `Key takeaway:` lines below a question's options. If no explanation is present, the correct answer is shown as the takeaway.
- Submission shows the score, percentage, time taken, performance message, and a complete answer review.
- Questions shuffle within the selected set on each attempt. Retaking repeats that set and resets its timer; learners can return to the set list to choose another.

## Publish with GitHub Pages

1. Push the `main` branch to the GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select **main** and **/(root)**, then click **Save**.

The site will be served at `https://theuniquedawg29-cloud.github.io/Quiz-Session/`.
