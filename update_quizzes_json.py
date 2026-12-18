import json
import os
import re
from pathlib import Path

ROOT_DIR = Path(__file__).parent.resolve()
LIB_DIR = ROOT_DIR / "library"
PDF_DIR = ROOT_DIR / "notes" / "pdf"
QUIZZES_JSON_PATH = ROOT_DIR / "quizzes.json"

with open(QUIZZES_JSON_PATH, "r", encoding="utf-8") as f:
    registry = json.load(f)

# Helper function to find matching PDF path for a given MD path or relative info
def get_pdf_path(md_path_str):
    if not md_path_str:
        return None
    # If already a pdf, verify it exists
    if md_path_str.endswith(".pdf"):
        return md_path_str
    
    # Convert library/Path/To/File.md to notes/pdf/Path/To/File.pdf
    p = Path(md_path_str)
    if md_path_str.startswith("library/"):
        rel = p.relative_to("library")
        pdf_rel = Path("notes") / "pdf" / rel.with_suffix(".pdf")
        pdf_sys = ROOT_DIR / pdf_rel
        if pdf_sys.exists():
            return pdf_rel.as_posix()
    
    # Check if a pdf exists in notes/pdf matching filename
    stem = p.stem
    for root, dirs, files in os.walk(PDF_DIR):
        for f in files:
            if f == f"{stem}.pdf":
                found = Path(root) / f
                return found.relative_to(ROOT_DIR).as_posix()
    return md_path_str

# Helper function to extract title/description from MD file
def extract_info_from_md(md_file_path):
    title = ""
    description = ""
    if not md_file_path.exists():
        return title, description
    try:
        with open(md_file_path, "r", encoding="utf-8") as f:
            lines = [f.readline().strip() for _ in range(15)]
        for l in lines:
            if l.startswith("# "):
                title = l.lstrip("# ").strip()
                # Clean title
                title = re.sub(r"^SANTOSH TECHWORKS\s*[-—:]\s*", "", title, flags=re.I)
                title = re.sub(r"^Class \d+ (?:Science|Maths|Mathematics|Biology|Chemistry)[^:]*:\s*", "", title, flags=re.I)
                break
        for l in lines:
            if l.startswith("**Curriculum Coverage:**") or l.startswith("Curriculum Coverage:"):
                description = l.replace("**Curriculum Coverage:**", "").replace("Curriculum Coverage:", "").strip()
                break
    except Exception:
        pass
    return title, description

# 1. Update existing entries in quizzes.json
print("Updating existing entries in quizzes.json...")
for cls in registry["classes"]:
    for sub in cls["subjects"]:
        for ch in sub["chapters"]:
            if ch.get("notesFile"):
                ch["notesFile"] = get_pdf_path(ch["notesFile"])
            if ch.get("solutionsFile"):
                ch["solutionsFile"] = get_pdf_path(ch["solutionsFile"])

# 2. Map library folders to class & subject
LIBRARY_MAP = [
    # (Class ID, Subject ID, Relative Library Path)
    ("class-7", "science", "Class 7 Content/Curiosity Class 7"),
    ("class-7", "mathematics", "Class 7 Content/NCERT Maths Class 7"),
    ("class-8", "science", "Class 8 Content/Curiosity Class 8"),
    ("class-8", "mathematics", "Class 8 Content/NCERT Maths Class 8"),
    ("class-8-icse", "biology", "Class 8 Content/Selina Class 8/ICSE 8 Biology Note"),
    ("class-8-icse", "chemistry", "Class 8 Content/Selina Class 8/ICSE 8 Chemistry Note"),
    ("class-9", "science", "Class 9 Content/Curiosity Class 9"),
    ("class-9", "mathematics", "Class 9 Content/NCERT Maths Class 9"),
    ("class-10", "science", "Class 10 Content/Curiosity Class 10"),
    ("class-10", "mathematics", "Class 10 Content/NCERT Maths Class 10"),
    ("class-11", "mathematics", "Class 11 Content/NCERT Maths Class 11"),
    ("class-12", "mathematics", "Class 12 Content/NCERT Maths Class 12"),
]

def find_or_create_class_subject(cls_id, sub_id):
    cls_obj = next((c for c in registry["classes"] if c["id"] == cls_id), None)
    if not cls_obj:
        return None, None
    sub_obj = next((s for s in cls_obj["subjects"] if s["id"] == sub_id), None)
    if not sub_obj:
        # Create subject if missing
        sub_name = sub_id.replace("-", " ").title()
        sub_obj = {"id": sub_id, "name": sub_name, "chapters": []}
        cls_obj["subjects"].append(sub_obj)
    return cls_obj, sub_obj

for cls_id, sub_id, lib_rel_path in LIBRARY_MAP:
    target_dir = LIB_DIR / lib_rel_path
    if not target_dir.exists():
        continue
    
    cls_obj, sub_obj = find_or_create_class_subject(cls_id, sub_id)
    if not sub_obj:
        continue

    # Find all chapters (Chapter_1, Chapter_2, etc.) in target_dir
    # Discover all Notes, Solutions, MCQs files inside target_dir
    files_by_ch_num = {}

    for root, dirs, files in os.walk(target_dir):
        for f in files:
            if not f.endswith(".md"):
                continue
            full_path = Path(root) / f
            rel_sys = full_path.relative_to(ROOT_DIR).as_posix()
            
            # Extract chapter number
            ch_num_match = re.search(r"Chapter[_\s]*0*(\d+)", f, re.I)
            if not ch_num_match:
                # Selina ICSE filenames like 'atomic_structure.md', 'reproduction_in_human3.md'
                if "Transport" in f or "Transportation" in f: ch_num = 1
                elif "Reproduction" in f and "Plant" in f: ch_num = 2
                elif "Reproduction" in f and "Human" in f: ch_num = 3
                elif "Ecosystem" in f or "ecosystem" in f: ch_num = 4
                elif "Endocrine" in f: ch_num = 5
                elif "Circulatory" in f or "circulatory" in f: ch_num = 6
                elif "Nervous" in f or "nervous" in f: ch_num = 7
                elif "Disease" in f or "desease" in f: ch_num = 8
                elif "Food" in f or "food" in f: ch_num = 9
                elif "Matter" in f or "matter" in f: ch_num = 1
                elif "Physical" in f or "physical" in f: ch_num = 2
                elif "Element" in f or "element" in f: ch_num = 3
                elif "Atomic" in f or "atomic" in f: ch_num = 4
                elif "Language" in f or "lang_" in f: ch_num = 5
                elif "Chemical" in f or "chemical" in f: ch_num = 6
                elif "Hydrogen" in f or "hydrogen" in f: ch_num = 7
                elif "Water" in f or "water" in f: ch_num = 8
                elif "Carbon" in f or "carbon" in f: ch_num = 9
                else: ch_num = 1
            else:
                ch_num = int(ch_num_match.group(1))

            if ch_num not in files_by_ch_num:
                files_by_ch_num[ch_num] = {"notes": None, "solutions": None, "mcq": None, "sample_path": full_path}

            if "MCQ" in f or "mcq" in f:
                files_by_ch_num[ch_num]["mcq"] = rel_sys
            elif "Solution" in f or "solution" in f:
                files_by_ch_num[ch_num]["solutions"] = get_pdf_path(rel_sys)
            else:
                files_by_ch_num[ch_num]["notes"] = get_pdf_path(rel_sys)
                files_by_ch_num[ch_num]["sample_path"] = full_path

    for ch_num in sorted(files_by_ch_num.keys()):
        ch_data = files_by_ch_num[ch_num]
        ch_id_prefix = f"ncert-{cls_id.replace('class-', '')}-{sub_id[:5]}-ch{ch_num}"
        if cls_id == "class-8-icse":
            ch_id_prefix = f"icse-8-{sub_id[:4]}-ch{ch_num}"
        elif "curiosity" in lib_rel_path.lower():
            ch_id_prefix = f"curiosity-{cls_id.replace('class-', '')}-{sub_id[:5]}-ch{ch_num}"

        # Find if existing chapter in sub_obj['chapters']
        existing_ch = None
        for ch in sub_obj["chapters"]:
            if ch["id"] == ch_id_prefix or f"ch{ch_num}" in ch["id"] or ch["title"] == f"Chapter {ch_num}":
                existing_ch = ch
                break
        
        # Determine title and description
        title_extracted, desc_extracted = extract_info_from_md(ch_data["sample_path"])
        ch_title = title_extracted or f"Chapter {ch_num}"
        ch_desc = desc_extracted or f"{cls_obj['name']} {sub_obj['name']} Chapter {ch_num} notes, solutions, and chapter quiz."

        if existing_ch:
            if ch_data["mcq"] and not existing_ch.get("quizFile"):
                existing_ch["quizFile"] = ch_data["mcq"]
            if ch_data["notes"]:
                existing_ch["notesFile"] = ch_data["notes"]
            if ch_data["solutions"]:
                existing_ch["solutionsFile"] = ch_data["solutions"]
        else:
            new_ch = {
                "id": ch_id_prefix,
                "title": ch_title,
                "description": ch_desc,
                "quizFile": ch_data["mcq"],
                "notesFile": ch_data["notes"],
                "solutionsFile": ch_data["solutions"],
                "practiceFile": None,
                "textbookFile": None
            }
            sub_obj["chapters"].append(new_ch)

# Write updated quizzes.json back cleanly formatted
with open(QUIZZES_JSON_PATH, "w", encoding="utf-8") as f:
    json.dump(registry, f, indent=2, ensure_ascii=False)

print("quizzes.json successfully updated with all PDF paths and MCQ links!")
