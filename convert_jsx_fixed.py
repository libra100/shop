import re
import sys

def extract_body_and_convert_to_jsx(html_content, component_name):
    # Extract body content
    body_match = re.search(r'<body[^>]*>(.*?)</body>', html_content, re.IGNORECASE | re.DOTALL)
    if body_match:
        jsx = body_match.group(1)
    else:
        # Fallback if no body tag found
        jsx = html_content
        # Remove DOCTYPE, html, head
        jsx = re.sub(r'<!DOCTYPE[^>]*>', '', jsx, flags=re.IGNORECASE)
        jsx = re.sub(r'<html[^>]*>|</html>', '', jsx, flags=re.IGNORECASE)
        jsx = re.sub(r'<head>.*?</head>', '', jsx, flags=re.IGNORECASE | re.DOTALL)
        
    # Change class= to className=
    jsx = re.sub(r'\bclass=', 'className=', jsx)
    # Change for= to htmlFor=
    jsx = re.sub(r'\bfor=', 'htmlFor=', jsx)
    
    # Fix self closing tags (img, input, hr, br)
    jsx = re.sub(r'(<img[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<input[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<hr[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<br[^>]*?[^\/])>', r'\1 />', jsx)
    
    # Replace html comments with jsx comments
    jsx = re.sub(r'<!--(.*?)-->', r'{/* \1 */}', jsx, flags=re.DOTALL)
    
    # SVG might have stroke-width which needs to be strokeWidth, stroke-linecap, stroke-linejoin, fill-rule, clip-rule
    jsx = re.sub(r'\bstroke-width=', 'strokeWidth=', jsx)
    jsx = re.sub(r'\bstroke-linecap=', 'strokeLinecap=', jsx)
    jsx = re.sub(r'\bstroke-linejoin=', 'strokeLinejoin=', jsx)
    jsx = re.sub(r'\bfill-rule=', 'fillRule=', jsx)
    jsx = re.sub(r'\bclip-rule=', 'clipRule=', jsx)
    jsx = re.sub(r'\bxmlns:xlink=', 'xmlnsXlink=', jsx)
    jsx = re.sub(r'\bxmllns=', 'xmlns=', jsx)
    
    # Avoid style="..." inline CSS issues (Stitch usually uses Tailwind so this might be rare, but just in case)
    # Note: parsing all inline styles to objects is complex in regex, hoping there are few or none.
    
    # Simple React Component wrapping
    output = f"import React from 'react';\n\nexport default function {component_name}() {{\n  return (\n    <div className=\"min-h-screen w-full relative\">\n{jsx}\n    </div>\n  );\n}}"
    return output

if __name__ == '__main__':
    in_file = sys.argv[1]
    out_file = sys.argv[2]
    component_name = sys.argv[3]
    with open(in_file, 'r', encoding='utf-8') as f:
        html = f.read()
    jsx = extract_body_and_convert_to_jsx(html, component_name)
    with open(out_file, 'w', encoding='utf-8') as f:
        f.write(jsx)
