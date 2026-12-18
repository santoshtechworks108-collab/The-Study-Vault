import os
import sys
import re
import base64
import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import markdown

# Setup Paths
ROOT_DIR = Path(__file__).parent.resolve()
LIB_DIR = ROOT_DIR / "library"
OUTPUT_DIR = ROOT_DIR / "notes" / "pdf"
LOGO_PATH = ROOT_DIR / "assets" / "Santosh_TechWorks_Developer_Icon_512.png"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# Encode Logo to Base64
with open(LOGO_PATH, "rb") as image_file:
    LOGO_BASE64 = base64.b64encode(image_file.read()).decode('utf-8')

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{doc_title}</title>
    <style>
        @page {{
            size: A4;
            margin: 20mm 15mm 20mm 15mm;
            @top-center {{
                content: "SANTOSH TECHWORKS • SCHOOL EXAMINATION & STUDY SERIES";
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                font-size: 8pt;
                color: #64748b;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 4px;
            }}
            @bottom-right {{
                content: "Page " counter(page) " of " counter(pages);
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                font-size: 8pt;
                color: #64748b;
            }}
            @bottom-left {{
                content: "© Santosh TechWorks • StudySpace";
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                font-size: 8pt;
                color: #64748b;
            }}
        }}

        * {{
            box-sizing: border-box;
        }}

        body {{
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            font-size: 10pt;
            line-height: 1.6;
            color: #1e293b;
            background-color: #ffffff;
            margin: 0;
            padding: 0;
        }}

        /* Header Brand Bar */
        .brand-header {{
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 12px;
            margin-bottom: 20px;
        }}

        .brand-logo-title {{
            display: flex;
            align-items: center;
            gap: 12px;
        }}

        .brand-logo-title img {{
            width: 42px;
            height: 42px;
            object-fit: contain;
        }}

        .brand-name {{
            font-size: 14pt;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: -0.02em;
        }}

        .brand-name span {{
            color: #2563eb;
        }}

        .brand-tagline {{
            font-size: 8pt;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.08em;
        }}

        .series-pill {{
            background: #eff6ff;
            color: #1d4ed8;
            font-size: 8pt;
            font-weight: 700;
            padding: 4px 10px;
            border-radius: 9999px;
            border: 1px solid #bfdbfe;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }}

        /* Document Header & Metadata Card */
        .doc-header {{
            margin-bottom: 24px;
        }}

        h1 {{
            font-size: 18pt;
            font-weight: 800;
            color: #0f172a;
            line-height: 1.25;
            margin: 0 0 14px 0;
            letter-spacing: -0.02em;
        }}

        .meta-card {{
            display: table;
            width: 100%;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin-bottom: 20px;
            border-collapse: collapse;
        }}

        .meta-row {{
            display: table-row;
        }}

        .meta-cell {{
            display: table-cell;
            padding: 8px 12px;
            border-right: 1px solid #e2e8f0;
            vertical-align: top;
            width: 25%;
        }}

        .meta-cell:last-child {{
            border-right: none;
        }}

        .meta-label {{
            font-size: 7pt;
            font-weight: 700;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            margin-bottom: 2px;
        }}

        .meta-value {{
            font-size: 9.5pt;
            font-weight: 700;
            color: #0f172a;
        }}

        /* Typography & Content Formatting */
        h2 {{
            font-size: 13pt;
            font-weight: 700;
            color: #1e293b;
            border-bottom: 1.5px solid #cbd5e1;
            padding-bottom: 4px;
            margin-top: 22px;
            margin-bottom: 10px;
            page-break-after: avoid;
        }}

        h3 {{
            font-size: 11pt;
            font-weight: 700;
            color: #2563eb;
            margin-top: 16px;
            margin-bottom: 8px;
            page-break-after: avoid;
        }}

        p {{
            margin-top: 0;
            margin-bottom: 10px;
        }}

        ul, ol {{
            margin-top: 0;
            margin-bottom: 12px;
            padding-left: 20px;
        }}

        li {{
            margin-bottom: 4px;
        }}

        strong {{
            color: #0f172a;
        }}

        /* Tables */
        table {{
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            margin-bottom: 16px;
            font-size: 9pt;
            page-break-inside: avoid;
        }}

        th, td {{
            border: 1px solid #cbd5e1;
            padding: 6px 10px;
            text-align: left;
        }}

        th {{
            background-color: #0f172a;
            color: #ffffff;
            font-weight: 700;
            font-size: 8.5pt;
            text-transform: uppercase;
            letter-spacing: 0.03em;
        }}

        tr:nth-child(even) {{
            background-color: #f8fafc;
        }}

        /* Blockquotes / Callout boxes */
        blockquote {{
            margin: 12px 0;
            padding: 10px 14px;
            background-color: #eff6ff;
            border-left: 4px solid #2563eb;
            border-radius: 0 6px 6px 0;
            color: #1e3a8a;
            font-size: 9.5pt;
        }}

        blockquote p {{
            margin: 0;
        }}

        /* Code & Formulas */
        code {{
            font-family: 'JetBrains Mono', Consolas, Monaco, monospace;
            font-size: 8.5pt;
            background: #f1f5f9;
            color: #0f172a;
            padding: 2px 5px;
            border-radius: 4px;
            border: 1px solid #e2e8f0;
        }}

        pre {{
            background: #0f172a;
            color: #f8fafc;
            padding: 12px;
            border-radius: 6px;
            overflow-x: auto;
            font-size: 8.5pt;
            margin: 12px 0;
        }}

        pre code {{
            background: transparent;
            color: inherit;
            padding: 0;
            border: none;
        }}

        .qa-block {{
            page-break-inside: avoid;
            margin-bottom: 12px;
        }}
    </style>
</head>
<body>
    <div class="brand-header">
        <div class="brand-logo-title">
            <img src="data:image/png;base64,{logo_base64}" alt="Santosh TechWorks Logo">
            <div>
                <div class="brand-name">Santosh <span>TechWorks</span></div>
                <div class="brand-tagline">StudySpace • Excellence in Learning</div>
            </div>
        </div>
        <div class="series-pill">{series_name}</div>
    </div>

    <div class="doc-header">
        <h1>{title}</h1>
        <div class="meta-card">
            <div class="meta-row">
                <div class="meta-cell">
                    <div class="meta-label">Subject</div>
                    <div class="meta-value">{subject}</div>
                </div>
                <div class="meta-cell">
                    <div class="meta-label">Class / Grade</div>
                    <div class="meta-value">{grade}</div>
                </div>
                <div class="meta-cell">
                    <div class="meta-label">Resource Type</div>
                    <div class="meta-value">{resource_type}</div>
                </div>
                <div class="meta-cell">
                    <div class="meta-label">Publisher / Series</div>
                    <div class="meta-value">{board_series}</div>
                </div>
            </div>
        </div>
    </div>

    <div class="content">
        {content_body}
    </div>
</body>
</html>
"""

def extract_metadata(filepath: Path, rel_path: Path):
    """Extract grade, subject, title, resource_type, series from file path and content."""
    parts = rel_path.parts
    sub_dir = parts[1] if len(parts) > 1 else ""
    
    # Grade
    grade_match = re.search(r'Class\s*(\d+)', str(rel_path), re.I)
    grade = f"Class {grade_match.group(1)}" if grade_match else "School Grade"
    
    # Subject & Series
    board_series = "NCERT Curriculum"
    if "Selina" in str(rel_path) or "ICSE" in str(rel_path):
        board_series = "ICSE (Selina)"
    elif "Curiosity" in str(rel_path):
        board_series = "NCERT (Curiosity Series)"
    elif "Ganita" in str(rel_path):
        board_series = "NCERT (Ganita Prakash)"
        
    if "Biology" in str(rel_path):
        subject = "Biology"
    elif "Chemistry" in str(rel_path):
        subject = "Chemistry"
    elif "Science" in str(rel_path) or "Curiosity" in str(rel_path):
        subject = "Science"
    elif "Math" in str(rel_path) or "Ganita" in str(rel_path):
        subject = "Mathematics"
    elif "Social" in str(rel_path):
        subject = "Social Science"
    else:
        subject = sub_dir.replace("Content", "").strip() or "General Science"

    # Resource Type
    if "Note" in filepath.name or "Notes" in str(filepath):
        resource_type = "Chapter Study Notes"
    elif "Solution" in filepath.name or "Solution" in str(filepath):
        resource_type = "NCERT Textbook Solutions"
    else:
        resource_type = "Study Guide"
        
    # Title
    title = ""
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            first_lines = [f.readline() for _ in range(10)]
        for line in first_lines:
            line_s = line.strip()
            if line_s.startswith("# "):
                title = line_s.lstrip("# ").strip()
                break
    except Exception:
        pass
            
    if not title:
        clean_name = filepath.stem.replace("_", " ").replace("Notes", "").replace("Solutions", "").strip()
        title = f"{grade} {subject}: {clean_name}"

    return {
        "grade": grade,
        "subject": subject,
        "resource_type": resource_type,
        "board_series": board_series,
        "series_name": f"{board_series.upper()} • {resource_type.upper()}",
        "title": title
    }

def convert_md_to_pdf(filepath: Path, rel_path: Path):
    """Converts a single markdown file to a styled PDF using Headless Chrome."""
    with open(filepath, "r", encoding="utf-8") as f:
        md_text = f.read()

    meta = extract_metadata(filepath, rel_path)

    # Convert Markdown to HTML
    md_parser = markdown.Markdown(extensions=['tables', 'fenced_code', 'nl2br', 'sane_lists', 'toc'])
    html_content = md_parser.convert(md_text)

    full_html = HTML_TEMPLATE.format(
        doc_title=meta['title'],
        logo_base64=LOGO_BASE64,
        series_name=meta['series_name'],
        title=meta['title'],
        subject=meta['subject'],
        grade=meta['grade'],
        resource_type=meta['resource_type'],
        board_series=meta['board_series'],
        content_body=html_content
    )

    out_pdf_path = OUTPUT_DIR / rel_path.with_suffix(".pdf")
    out_pdf_path.parent.mkdir(parents=True, exist_ok=True)

    temp_html_path = out_pdf_path.with_suffix(".html")
    with open(temp_html_path, "w", encoding="utf-8") as f:
        f.write(full_html)

    cmd = [
        CHROME_PATH,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={str(out_pdf_path)}",
        str(temp_html_path)
    ]

    result = subprocess.run(cmd, capture_output=True, text=True)

    if temp_html_path.exists():
        temp_html_path.unlink()

    if result.returncode == 0 and out_pdf_path.exists():
        return out_pdf_path
    else:
        raise RuntimeError(f"Failed to generate PDF for {filepath}: {result.stderr}")

def main():
    target_files = []
    for root, dirs, files in os.walk(LIB_DIR):
        for f in files:
            if f.endswith(".md") and not ("MCQ" in f or "MCQs" in root or "mcq" in f):
                full_path = Path(root) / f
                rel_path = full_path.relative_to(LIB_DIR)
                out_pdf_path = OUTPUT_DIR / rel_path.with_suffix(".pdf")
                if not out_pdf_path.exists():
                    target_files.append((full_path, rel_path))

    print(f"Starting batch PDF conversion for {len(target_files)} remaining Markdown files...")
    
    completed = 0
    errors = []

    with ThreadPoolExecutor(max_workers=8) as executor:
        future_to_file = {executor.submit(convert_md_to_pdf, full_path, rel_path): rel_path for full_path, rel_path in target_files}
        for future in as_completed(future_to_file):
            rel_path = future_to_file[future]
            try:
                pdf_path = future.result()
                completed += 1
                if completed % 15 == 0 or completed == len(target_files):
                    print(f"[{completed}/{len(target_files)}] Converted: {rel_path.name}")
            except Exception as exc:
                print(f"[ERROR] Failed {rel_path}: {exc}")
                errors.append((rel_path, str(exc)))

    print("\n--- BATCH CONVERSION SUMMARY ---")
    print(f"Successfully converted: {completed} / {len(target_files)} PDFs")
    if errors:
        print(f"Encountered {len(errors)} errors.")
    else:
        print("All remaining PDFs generated cleanly matching Santosh TechWorks visual identity!")

if __name__ == "__main__":
    main()
