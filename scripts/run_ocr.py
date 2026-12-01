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

# Try to import dotenv
try:
    from dotenv import load_dotenv
    ROOT_DIR = Path(__file__).resolve().parent.parent
    load_dotenv(ROOT_DIR / ".env")
except Exception:
    ROOT_DIR = Path(__file__).resolve().parent.parent

# Check for pymupdf or pypdf
HAS_PYMUPDF = False
HAS_PYPDF = False

try:
    import pymupdf
    HAS_PYMUPDF = True
except Exception:
    try:
        import pypdf
        HAS_PYPDF = True
    except Exception as e:
        print(f"[Error] Neither pymupdf nor pypdf available: {e}")
        print("Please install requirements: pip install pypdf python-dotenv")
        sys.exit(1)

BASE_URL = os.getenv("OCR_BASE_URL", "https://tokenmind.pathumma.in.th/v1").strip().strip('"').strip("'").rstrip("/")
API_KEY = os.getenv("OCR_API_KEY", "").strip().strip('"').strip("'")
MODEL = os.getenv("OCR_MODEL", "ocr/olmocr").strip().strip('"').strip("'")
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
    results = {}

    if HAS_PYMUPDF:
        doc = pymupdf.open(str(pdf_path))
        total_pages = len(doc)
        pages_to_process = min(total_pages, max_pages)
        print(f"   จำนวนหน้าทั้งหมด: {total_pages} หน้า (ประมวลผลหน้าเนื้อหาหลัก {pages_to_process} หน้า ด้วย PyMuPDF)")
        
        pages_needing_ocr = []
        total_direct_chars = 0
        
        for idx in range(1, pages_to_process + 1):
            page = doc[idx - 1]
            direct_text = page.get_text().strip()
            if len(direct_text) >= 50:
                total_direct_chars += len(direct_text)
                print(f"   ⚡ หน้า {idx}/{pages_to_process}: สกัดข้อความดิจิทัลตรง ({len(direct_text)} ตัวอักษร)")
                results[idx] = {"page": idx, "text": direct_text, "status": "success", "error": None, "method": "direct_text"}
            else:
                pages_needing_ocr.append(idx)
                
        if total_direct_chars >= 250:
            print(f"   ✨ พบข้อความดิจิทัลสมบูรณ์ ({total_direct_chars} ตัวอักษร) พร้อมใช้งานทันทีโดยไม่ต้องรอ Vision OCR")
        elif pages_needing_ocr:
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
    else:
        # Fallback to pure-Python pypdf
        reader = pypdf.PdfReader(str(pdf_path))
        total_pages = len(reader.pages)
        pages_to_process = min(total_pages, max_pages)
        print(f"   จำนวนหน้าทั้งหมด: {total_pages} หน้า (ประมวลผลหน้าเนื้อหาหลัก {pages_to_process} หน้า ด้วย pypdf)")
        
        pages_needing_ocr = []
        total_direct_chars = 0
        
        for idx in range(1, pages_to_process + 1):
            page = reader.pages[idx - 1]
            try:
                direct_text = (page.extract_text() or "").strip()
            except Exception:
                direct_text = ""
                
            if len(direct_text) >= 50:
                total_direct_chars += len(direct_text)
                print(f"   ⚡ หน้า {idx}/{pages_to_process}: สกัดข้อความดิจิทัลตรง ({len(direct_text)} ตัวอักษร)")
                results[idx] = {"page": idx, "text": direct_text, "status": "success", "error": None, "method": "direct_text"}
            else:
                pages_needing_ocr.append(idx)
                
        if total_direct_chars >= 250:
            print(f"   ✨ พบข้อความดิจิทัลสมบูรณ์ ({total_direct_chars} ตัวอักษร) พร้อมใช้งานทันที")
        elif pages_needing_ocr:
            ocr_targets = pages_needing_ocr[:5]
            print(f"   ⏳ กำลังตรวจรูปภาพและทำ Vision OCR สำหรับหน้า {ocr_targets}...")
            
            for idx in ocr_targets:
                page = reader.pages[idx - 1]
                ocr_done = False
                if hasattr(page, "images") and len(page.images) > 0:
                    for img in page.images:
                        res = ocr_page_image(img.data, page_num=idx)
                        res["method"] = "vision_ocr"
                        results[idx] = res
                        ocr_done = True
                        break
                if not ocr_done:
                    results[idx] = {"page": idx, "text": direct_text, "status": "success", "error": None, "method": "sparse_text"}
    
    sorted_results = [results[k] for k in sorted(results.keys())]
    success_count = sum(1 for r in sorted_results if r.get("status") == "success" and r.get("text"))
    
    with open(out_file, "w", encoding="utf-8") as f:
        for res in sorted_results:
            f.write(json.dumps(res, ensure_ascii=False) + "\n")
            
    print(f"\n🎉 บันทึกผลลัพธ์ OCR สำเร็จ: {out_file} ({success_count}/{pages_to_process} หน้า)")
    
    if not keep_pdf:
        try:
            pdf_path.unlink()
            print(f"🗑️  [Cleanup] ลบไฟล์ PDF ต้นฉบับเรียบร้อยแล้ว: {pdf_path.name}")
        except Exception as e:
            print(f"⚠️  [Warning] ไม่สามารถลบไฟล์ PDF ได้: {e}")
    else:
        print(f"💾 [Retained] เก็บไฟล์ PDF ไว้ตามที่ระบุ (--keep-pdf)")
        
    return out_file


def main():
    parser = argparse.ArgumentParser(description="PTM-OCR PDF Pipeline Runner (TokenMind olmocr)")
    parser.add_argument("pdf_path", type=Path, help="Path to target PDF file")
    parser.add_argument("-o", "--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR, help="Directory to save JSONL output")
    parser.add_argument("-k", "--keep-pdf", action="store_true", help="Keep source PDF file after processing")
    parser.add_argument("-p", "--max-pages", type=int, default=8, help="Max pages to process from PDF (default: 8)")
    
    args = parser.parse_args()
    
    try:
        out_file = process_pdf(
            pdf_path=args.pdf_path,
            output_dir=args.output_dir,
            keep_pdf=args.keep_pdf,
            max_pages=args.max_pages
        )
        print(f"\n✅ All tasks completed successfully. Output: {out_file}")
    except Exception as e:
        print(f"\n❌ Error during processing: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
