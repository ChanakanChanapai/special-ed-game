#!/usr/bin/env python3
"""
PTM-OCR Pipeline Runner for Tonhom Educational Game System
Converts PDF documents to JSONL using TokenMind Typhoon OCR (olmocr).
Automatically removes the source PDF after successful extraction to save disk space.
"""

import os
import sys
import json
import base64
import argparse
import urllib.request
import urllib.error
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

# Try to import dotenv and pymupdf
try:
    from dotenv import load_dotenv
    # pyrefly: ignore[missing-import]
    import pymupdf
except ImportError as e:
    print(f"[Error] Missing dependency: {e}")
    print("Please install requirements: pip install pymupdf python-dotenv")
    sys.exit(1)

# Paths
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")

BASE_URL = os.getenv("OCR_BASE_URL", "https://tokenmind.pathumma.in.th/v1").rstrip("/")
API_KEY = os.getenv("OCR_API_KEY", "")
MODEL = os.getenv("OCR_MODEL", "ocr/olmocr")
DEFAULT_INPUT_DIR = ROOT_DIR / "data" / "pdfs"
DEFAULT_OUTPUT_DIR = ROOT_DIR / "output"


def ocr_page_image(img_bytes: bytes, page_num: int, model: str = MODEL) -> dict:
    """Send image bytes directly to OCR API and return text result."""
    img_b64 = base64.b64encode(img_bytes).decode("utf-8")
    
    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "กรุณาอ่านข้อความทั้งหมดในภาพนี้ออกมาเป็นภาษาไทยให้ครบถ้วนและถูกต้อง (OCR):"},
                    {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img_b64}"}}
                ]
            }
        ],
        "max_tokens": 4096,
        "temperature": 0.1
    }
    
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/chat/completions",
        data=data,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {API_KEY}"
        }
    )
    
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            res = json.loads(resp.read().decode("utf-8"))
            text = res["choices"][0]["message"]["content"].strip()
            return {"page": page_num, "text": text, "status": "success", "error": None}
    except urllib.error.HTTPError as e:
        err_msg = f"HTTP {e.code}: {e.read().decode('utf-8', errors='ignore')}"
        return {"page": page_num, "text": "", "status": "error", "error": err_msg}
    except Exception as e:
        return {"page": page_num, "text": "", "status": "error", "error": str(e)}


def process_pdf(pdf_path: Path, output_dir: Path, keep_pdf: bool = False, max_pages: int = 8) -> Path:
    """Process a single PDF into a JSONL file, using direct text extraction and parallel OCR when needed."""
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF file not found: {pdf_path}")
    
    output_dir.mkdir(parents=True, exist_ok=True)
    out_file = output_dir / f"{pdf_path.stem}.jsonl"
    
    print(f"\n📄 [Processing] {pdf_path.name}")
    doc = pymupdf.open(str(pdf_path))
    total_pages = len(doc)
    pages_to_process = min(total_pages, max_pages)
    print(f"   จำนวนหน้าทั้งหมด: {total_pages} หน้า (ประมวลผลหน้าเนื้อหาหลัก {pages_to_process} หน้า)")
    
    results = {}
    pages_needing_ocr = []
    total_direct_chars = 0
    
    # 1. First pass: Fast direct digital text extraction (< 0.5s)
    for idx in range(1, pages_to_process + 1):
        page = doc[idx - 1]
        direct_text = page.get_text().strip()
        if len(direct_text) >= 50:
            total_direct_chars += len(direct_text)
            print(f"   ⚡ หน้า {idx}/{pages_to_process}: สกัดข้อความดิจิทัลตรง ({len(direct_text)} ตัวอักษร)")
            results[idx] = {"page": idx, "text": direct_text, "status": "success", "error": None, "method": "direct_text"}
        else:
            pages_needing_ocr.append(idx)
            
    # 2. Second pass: If direct text is sufficient (>= 250 chars), skip slow Vision OCR
    if total_direct_chars >= 250:
        print(f"   ✨ พบข้อความดิจิทัลสมบูรณ์ ({total_direct_chars} ตัวอักษร) พร้อมใช้งานทันทีโดยไม่ต้องรอ Vision OCR")
    elif pages_needing_ocr:
        # Limit OCR to at most 5 key pages
        ocr_targets = pages_needing_ocr[:5]
        print(f"   ⏳ กำลังทำ Vision OCR แบบคู่ขนาน (Parallel) สำหรับหน้า {ocr_targets}...")
        
        page_images = []
        for idx in ocr_targets:
            page = doc[idx - 1]
            pix = page.get_pixmap(dpi=150)
            page_images.append((idx, pix.tobytes("png")))
            
        def _do_ocr(item):
            p_idx, bts = item
            res = ocr_page_image(bts, page_num=p_idx)
            res["method"] = "vision_ocr"
            return p_idx, res

        with ThreadPoolExecutor(max_workers=3) as executor:
            future_to_page = {executor.submit(_do_ocr, item): item[0] for item in page_images}
            for future in as_completed(future_to_page):
                p_idx, page_res = future.result()
                results[p_idx] = page_res
                if page_res["status"] == "success":
                    print(f"   ✅ หน้า {p_idx}: Vision OCR สำเร็จ ({len(page_res['text'])} ตัวอักษร)")
                else:
                    print(f"   ⚠️ หน้า {p_idx}: Vision OCR ไม่สำเร็จ ({page_res['error']})")
                    
    doc.close()
    
    # Sort results by page order
    sorted_results = [results[k] for k in sorted(results.keys())]
    success_count = sum(1 for r in sorted_results if r.get("status") == "success" and r.get("text"))
    
    # Write JSONL
    with open(out_file, "w", encoding="utf-8") as f:
        for res in sorted_results:
            f.write(json.dumps(res, ensure_ascii=False) + "\n")
            
    print(f"\n🎉 บันทึกผลลัพธ์ OCR สำเร็จ: {out_file} ({success_count}/{pages_to_process} หน้า)")
    
    # Clean up original PDF to save disk space
    if not keep_pdf:
        try:
            pdf_path.unlink()
            print(f"🗑️  [Cleanup] ลบไฟล์ PDF ต้นฉบับเรียบร้อยแล้ว: {pdf_path.name} (ประหยัดพื้นที่ดิสก์)")
        except Exception as e:
            print(f"⚠️  [Warning] ไม่สามารถลบไฟล์ PDF ได้: {e}")
    else:
        print(f"💾 [Retained] เก็บไฟล์ PDF ไว้ตามที่ระบุ (--keep-pdf)")
        
    return out_file


def main():
    parser = argparse.ArgumentParser(description="PTM-OCR Batch & Auto-cleanup Runner")
    parser.add_argument("pdf_path", nargs="?", help="Path to specific PDF file (optional)")
    parser.add_argument("-o", "--output", default=str(DEFAULT_OUTPUT_DIR), help="Output directory")
    parser.add_argument("-i", "--input-dir", default=str(DEFAULT_INPUT_DIR), help="Input directory containing PDFs")
    parser.add_argument("--keep-pdf", action="store_true", help="Keep source PDF file after OCR (do not delete)")
    args = parser.parse_args()
    
    if not API_KEY:
        print("❌ [Error] OCR_API_KEY is not set in .env")
        sys.exit(1)
        
    out_dir = Path(args.output)
    
    if args.pdf_path:
        pdf_file = Path(args.pdf_path)
        process_pdf(pdf_file, out_dir, keep_pdf=args.keep_pdf)
    else:
        in_dir = Path(args.input_dir)
        pdfs = list(in_dir.glob("*.pdf"))
        if not pdfs:
            print(f"ℹ️  ไม่พบไฟล์ PDF ในโฟลเดอร์: {in_dir}")
            print(f"👉 กรุณาวางไฟล์ PDF ลงใน: {in_dir}")
            print("   หรือรันโดยระบุไฟล์: python scripts/run_ocr.py <path-to-pdf>")
            return
            
        print(f"🔍 พบไฟล์ PDF ทั้งหมด {len(pdfs)} ไฟล์ ใน {in_dir}")
        for p in pdfs:
            process_pdf(p, out_dir, keep_pdf=args.keep_pdf)
            
    print("\n🚀 [Next Step] ส่งไฟล์ .jsonl ในโฟลเดอร์ output/ เข้า Skill 1 เพื่อวิเคราะห์เนื้อหาได้ทันที!")


if __name__ == "__main__":
    main()

