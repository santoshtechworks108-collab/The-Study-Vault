import os
import re
import time
from pathlib import Path
from google import genai
from google.genai import types

# =====================================================================
# CONFIGURATION
# =====================================================================
LIBRARY_ROOT = Path(r"./library")  # Path to your extracted "library" folder
MODEL_NAME = "gemini-3.5-flash-lite"
DELAY_BETWEEN_CALLS = 5  # seconds between API calls

BRAND_HEADER = "SANTOSH TECHWORKS"

# Set True if you also want it to auto-scan Class 9 Content/ after Class 8 finishes
INCLUDE_CLASS_9_AUTO = True

# 6 distinct sessions of 10 MCQs = 60 MCQs per chapter
SESSIONS = [
    (1, "Core Concepts, Definitions & Key Terms"),
    (2, "Facts, Properties, Laws & Formulas"),
    (3, "Examples, Diagrams & Real-World Applications"),
    (4, "Numerical, Analytical & Step-by-Step Reasoning"),
    (5, "Exam Traps: 'Which is INCORRECT?', Exceptions & Comparisons"),
    (6, "Mixed Rapid-Fire Master Revision & Assertion–Reason"),
]

# Explicit Class 8 targets in your exact order
CLASS_8_TARGETS = [
    {
        "notes_dir": LIBRARY_ROOT / "Class 8 Content/NCERT Maths Class 8/NCERT Maths Class 8 Notes",
        "out_dir": LIBRARY_ROOT / "Class 8 Content/NCERT Maths Class 8/NCERT Maths Class 8 MCQs",
        "grade": "Class 8",
        "subject": "Mathematics (NCERT)",
        "series": "GANITA PRAKASH SERIES",
        "enhanced": False,
    },
    {
        "notes_dir": LIBRARY_ROOT / "Class 8 Content/Curiosity Class 8/Curiosity Class 8 Notes",
        "out_dir": LIBRARY_ROOT / "Class 8 Content/Curiosity Class 8/Curiosity Class 8 MCQs",
        "grade": "Class 8",
        "subject": "Science (Curiosity)",
        "series": "CURIOSITY SERIES",
        "enhanced": False,
    },
    {
        "notes_dir": LIBRARY_ROOT / "Class 8 Content/Selina Class 8/ICSE 8 Biology Note",
        "out_dir": LIBRARY_ROOT / "Class 8 Content/Selina Class 8/ICSE 8 Biology MCQs",
        "grade": "Class 8",
        "subject": "Biology (Selina ICSE)",
        "series": "SELINA ICSE SERIES",
        "enhanced": True,
    },
    {
        "notes_dir": LIBRARY_ROOT / "Class 8 Content/Selina Class 8/ICSE 8 Chemistry Note",
        "out_dir": LIBRARY_ROOT / "Class 8 Content/Selina Class 8/ICSE 8 Chemistry MCQs",
        "grade": "Class 8",
        "subject": "Chemistry (Selina ICSE)",
        "series": "SELINA ICSE SERIES",
        "enhanced": True,
    },
]

# =====================================================================
# API KEY ROTATION MANAGER
# =====================================================================
class KeyRotator:
    def __init__(self, api_keys: list[str]):
        if not api_keys:
            raise RuntimeError("No API keys provided! Set GEMINI_API_KEYS='key1,key2'.")
        self.api_keys = api_keys
        self.index = 0
        self.clients = [genai.Client(api_key=k) for k in api_keys]
        print(f"[INFO] Loaded {len(self.api_keys)} API key(s) for automatic rotation.")

    def current_client(self) -> genai.Client:
        return self.clients[self.index]

    def current_label(self) -> str:
        return f"Key #{self.index + 1}"

    def rotate(self):
        if len(self.api_keys) > 1:
            self.index = (self.index + 1) % len(self.api_keys)
            print(f"    [ROTATE] Switched to {self.current_label()}")

    def generate_with_rotation(self, prompt: str, max_attempts: int = 6) -> str:
        for attempt in range(1, max_attempts + 1):
            client = self.current_client()
            try:
                response = client.models.generate_content(
                    model=MODEL_NAME,
                    contents=prompt,
                    config=types.GenerateContentConfig(temperature=0.3),
                )
                if not response.text:
                    raise ValueError("Empty response received from API.")
                return response.text.strip() + "\n"
            except Exception as e:
                err_msg = str(e)
                print(f"    [!] {self.current_label()} attempt {attempt}/{max_attempts} failed: {err_msg[:180]}")

                is_rate_limit = any(
                    token in err_msg.upper()
                    for token in ["429", "RESOURCE_EXHAUSTED", "QUOTA", "RATE"]
                )

                if is_rate_limit and len(self.api_keys) > 1:
                    self.rotate()
                    time.sleep(2)
                else:
                    if attempt < max_attempts:
                        wait = DELAY_BETWEEN_CALLS * attempt
                        print(f"    [*] Waiting {wait}s before retrying...")
                        time.sleep(wait)
                        if attempt % 2 == 0 and len(self.api_keys) > 1:
                            self.rotate()
                    else:
                        raise
        raise RuntimeError("All attempts failed across all API keys.")


# =====================================================================
# HELPERS
# =====================================================================
def natural_sort_key(path: Path):
    match = re.search(r"Chapter_0*(\d+)", path.name, re.IGNORECASE)
    if match:
        return (0, int(match.group(1)), path.name)
    return (1, 0, path.name)


def parse_chapter_info(filename: str, fallback_idx: int) -> tuple[str, str]:
    """
    Handles both:
      - Chapter_1_Notes.md                -> ('1', 'Chapter 1')
      - Chapter_01_Transport_in_Plants.md -> ('1', 'Chapter 1 — Transport in Plants')
    """
    stem = Path(filename).stem
    match = re.match(r"Chapter_0*(\d+)_?(.*)", stem, re.IGNORECASE)
    if not match:
        return str(fallback_idx), f"Chapter {fallback_idx}"

    chap_num = match.group(1)
    rest = match.group(2).strip("_")
    # Remove trailing generic 'Notes' / 'Note'
    rest = re.sub(r"^(Notes?|Solutions?)$", "", rest, flags=re.IGNORECASE).strip("_")
    if rest:
        title = rest.replace("_", " ").strip()
        return chap_num, f"Chapter {chap_num} — {title}"
    return chap_num, f"Chapter {chap_num}"


def strip_outer_markdown_fence(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return text + "\n"


def extract_question_lines(session_md: str) -> list[str]:
    return [line.strip() for line in session_md.splitlines() if line.strip().startswith("**Q")]


def discover_class_9_targets(library_root: Path) -> list[dict]:
    """Auto-detects any Notes folders inside Class 9 Content/."""
    c9_root = library_root / "Class 9 Content"
    if not c9_root.exists():
        return []

    discovered = []
    for folder in sorted(c9_root.rglob("*")):
        if folder.is_dir() and re.search(r"\bnotes?\b", folder.name, re.IGNORECASE):
            # Build sibling MCQ folder name (e.g., "Curiosity Class 9 Notes" -> "Curiosity Class 9 MCQs")
            out_name = re.sub(r"\bnotes?\b", "MCQs", folder.name, flags=re.IGNORECASE)
            out_dir = folder.parent / out_name
            subject_label = folder.parent.name
            series_label = (
                "EXPLORATION SERIES" if "curiosity" in subject_label.lower() else "GANITA PRAKASH SERIES"
            )
            discovered.append(
                {
                    "notes_dir": folder,
                    "out_dir": out_dir,
                    "grade": "Class 9",
                    "subject": subject_label,
                    "series": series_label,
                    "enhanced": "curiosity" in subject_label.lower(),
                }
            )
    return discovered


def build_session_prompt(
    grade: str,
    subject: str,
    chapter_label: str,
    session_num: int,
    session_focus: str,
    content: str,
    already_asked_preview: str,
    enhanced: bool = False,
) -> str:
    q_start = (session_num - 1) * 10 + 1
    q_end = session_num * 10

    avoid_block = ""
    if already_asked_preview:
        avoid_block = f"""
### ALREADY ASKED IN PREVIOUS SESSIONS (DO NOT REPEAT):
{already_asked_preview}
"""

    enhanced_note = ""
    if enhanced:
        enhanced_note = (
            "\n- **ENHANCED DEPTH:** Include sharper conceptual distinctions, "
            "equations/terms where relevant, and crisp exam-tip explanations in the Answer Key."
        )

    return f"""
You are an expert {grade} curriculum designer for **{BRAND_HEADER}**.
Generate **Session {session_num} of 6** (Questions **Q{q_start} to Q{q_end}**) for **{grade} {subject} — {chapter_label}**.

**Session {session_num} Focus:** {session_focus}

RULES (STRICT):
1. Use **ONLY** facts, definitions, formulas, and concepts from the chapter notes below.
2. Generate **EXACTLY 10 MCQs** numbered **Q{q_start}** through **Q{q_end}**.{enhanced_note}
3. Do **NOT** include the main document header/title table—start directly with:
   `## Session {session_num}: {session_focus} (Q{q_start}–Q{q_end})`
4. Format every question cleanly with 4 options (`A`, `B`, `C`, `D`) and a subtle concept tag:
**Q{q_start}.** [Question text] *(Concept: Short Topic Name)*
- **A)** Option 1
- **B)** Option 2
- **C)** Option 3
- **D)** Option 4
5. After Q{q_end}, add that session's Answer Key table:
### Session {session_num} — Answer Key & Quick Explanations
| Q# | Answer | Quick Concept Revision |
| :--- | :---: | :--- |
| {q_start} | **B** | 1-sentence reason explaining *why* B is correct. |
6. Output **ONLY** the Markdown for Session {session_num}—no preamble or extra commentary.

{avoid_block}
---
### SOURCE CHAPTER NOTES ({chapter_label})
{content}
""".strip()


def process_target(rotator: KeyRotator, target: dict):
    notes_dir: Path = target["notes_dir"]
    out_dir: Path = target["out_dir"]
    grade: str = target["grade"]
    subject: str = target["subject"]
    series: str = target["series"]
    enhanced: bool = target["enhanced"]

    if not notes_dir.exists():
        print(f"[SKIP] Notes folder not found: {notes_dir}")
        return

    out_dir.mkdir(parents=True, exist_ok=True)
    files = sorted(notes_dir.glob("*.md"), key=natural_sort_key)
    tag = " [ENHANCED]" if enhanced else ""
    print(f"\n============================================================")
    print(f" {grade} {subject}{tag} — {len(files)} chapters (60 MCQs each)")
    print(f" Source: {notes_dir}")
    print(f" Output: {out_dir}")
    print(f"============================================================")

    for idx, file_path in enumerate(files, start=1):
        chap_num, chapter_label = parse_chapter_info(file_path.name, idx)
        out_file = out_dir / f"Chapter_{chap_num}_MCQs.md"

        # Resume-friendly: skip if already generated with all 6 sessions (>12 KB)
        if out_file.exists() and out_file.stat().st_size > 12000:
            print(f"[{idx}/{len(files)}] Skipping completed: {out_file.name}")
            continue

        print(f"\n[{idx}/{len(files)}] Building 6 sessions for: {file_path.name} -> {out_file.name}")
        content = file_path.read_text(encoding="utf-8", errors="replace")

        doc_parts = [
            f"# {BRAND_HEADER} — {series}\n"
            f"## {grade} {subject}: {chapter_label} — 6-Session Rapid Revision MCQs\n"
            f"**Curriculum Coverage:** Complete Concept-by-Concept Exam Quiz (6 Sessions × 10 = 60 MCQs)\n\n"
            f"| SUBJECT | GRADE / CLASS | CHAPTER | SESSIONS | TOTAL MCQs |\n"
            f"| :--- | :--- | :--- | :---: | :---: |\n"
            f"| {subject} | {grade} | {chapter_label} | 6 Sessions | 60 MCQs |\n\n---\n"
        ]

        asked_lines: list[str] = []

        for session_num, session_focus in SESSIONS:
            print(f"    -> Session {session_num}/6 ({rotator.current_label()}): {session_focus}...")
            preview = "\n".join(asked_lines[-50:])
            prompt = build_session_prompt(
                grade, subject, chapter_label, session_num, session_focus, content, preview, enhanced
            )

            try:
                session_md = rotator.generate_with_rotation(prompt)
                session_md = strip_outer_markdown_fence(session_md)
                doc_parts.append(session_md + "\n---\n")
                asked_lines.extend(extract_question_lines(session_md))
                print(f"       [OK] ({len(session_md)} chars)")
            except Exception as e:
                print(f"       [ERROR] Session {session_num} failed: {e}")

            time.sleep(DELAY_BETWEEN_CALLS)

        out_file.write_text("\n".join(doc_parts), encoding="utf-8")
        print(f"    [SAVED] {out_file.name} ({out_file.stat().st_size} bytes)")


def main():
    raw_keys = os.environ.get("GEMINI_API_KEYS") or os.environ.get("GEMINI_API_KEY", "")
    api_keys = [k.strip() for k in raw_keys.split(",") if k.strip()]
    rotator = KeyRotator(api_keys)

    targets = list(CLASS_8_TARGETS)
    if INCLUDE_CLASS_9_AUTO:
        c9_targets = discover_class_9_targets(LIBRARY_ROOT)
        if c9_targets:
            print(f"[INFO] Auto-detected {len(c9_targets)} Class 9 Notes folder(s).")
            targets.extend(c9_targets)

    for target in targets:
        process_target(rotator, target)

    print("\nAll done! Class 8 (NCERT Maths, Curiosity Science, Selina Bio & Chem) + Class 9 MCQs are complete.")


if __name__ == "__main__":
    main()
