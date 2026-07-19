import re
import sys

def fix_styles(in_file, out_file):
    with open(in_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace style="animation-delay: 0.1s;" with style={{ animationDelay: '0.1s' }}
    content = re.sub(r'style="animation-delay:\s*([^;"]+);?"', r"style={{ animationDelay: '\1' }}", content)
    
    # Optional: if there are other style="..." instances, we can just replace them generally, but there shouldn't be based on our grep.
    
    with open(out_file, 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == '__main__':
    fix_styles(sys.argv[1], sys.argv[2])
