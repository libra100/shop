import re
import sys

def html_to_jsx(html_content, component_name):
    # Change class= to className=
    jsx = re.sub(r'\bclass=', 'className=', html_content)
    # Change for= to htmlFor=
    jsx = re.sub(r'\bfor=', 'htmlFor=', jsx)
    
    # Fix self closing img and input tags
    jsx = re.sub(r'(<img[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<input[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<hr[^>]*?[^\/])>', r'\1 />', jsx)
    jsx = re.sub(r'(<br[^>]*?[^\/])>', r'\1 />', jsx)
    
    # Replace <!-- comments --> with {/* comments */}
    jsx = re.sub(r'<!--(.*?)-->', r'{/* \1 */}', jsx)
    
    # Simple React Component wrapping
    jsx = f"import React from 'react';\n\nexport default function {component_name}() {{\n  return (\n    <>\n{jsx}\n    </>\n  );\n}}"
    return jsx

if __name__ == '__main__':
    in_file = sys.argv[1]
    out_file = sys.argv[2]
    component_name = sys.argv[3]
    with open(in_file, 'r', encoding='utf-8') as f:
        html = f.read()
    jsx = html_to_jsx(html, component_name)
    with open(out_file, 'w', encoding='utf-8') as f:
        f.write(jsx)
