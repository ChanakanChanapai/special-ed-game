import sys
import zipfile
import re
import os
import html

def extract_epub(epub_path):
    zf = zipfile.ZipFile(epub_path)
    full_text = []
    
    # Sort files to maintain reading order
    names = sorted(zf.namelist())
    for n in names:
        if n.endswith(('.html', '.xhtml', '.htm')):
            try:
                raw = zf.read(n).decode('utf-8', errors='ignore')
                clean = re.sub(r'<style[\s\S]*?</style>', ' ', raw, flags=re.I)
                clean = re.sub(r'<script[\s\S]*?</script>', ' ', clean, flags=re.I)
                clean = re.sub(r'<[^>]+>', ' ', clean)
                # Decode all HTML entities like &#160;, &nbsp;, &amp;, etc.
                clean = html.unescape(clean)
                clean = re.sub(r'[\xa0\u200b\ufeff]+', ' ', clean)
                clean = re.sub(r'[ \t]+', ' ', clean)
                clean = re.sub(r'\s*\n\s*', '\n', clean)
                clean = clean.strip()
                if len(clean) > 20:
                    full_text.append(clean)
            except Exception:
                continue

    return '\n\n'.join(full_text)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: extract_epub.py <path_to_epub>")
        sys.exit(1)
        
    epub_path = sys.argv[1]
    text = extract_epub(epub_path)
    # Output as utf-8 stdout
    sys.stdout.buffer.write(text.encode('utf-8'))
