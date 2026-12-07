#!/usr/bin/env python3
"""
Replace non-ASCII (Cyrillic) identifiers with short ASCII names so
that the 8-bit (CP1251 + \\xNN escapes) Espruino pipeline can process
the file: escapes are only valid inside string literals, not in
identifiers.

Only tokens OUTSIDE string literals and comments are touched.
Template-literal ${...} interpolations are treated as code.
(There are no regex literals in this project's test files.)

Usage: python3 asciiIdentifiers.py input.js output.js
"""

import sys


def main():
    if len(sys.argv) != 3:
        print("Usage: asciiIdentifiers.py input.js output.js")
        sys.exit(1)

    src = open(sys.argv[1], encoding='utf-8').read()
    n = len(src)
    out = []
    names = {}
    counter = 0

    # state: None = code, "'" / '"' / '`' = inside a string,
    # 'lc' = line comment, 'bc' = block comment.
    # interp_depth > 0: inside a template ${...} interpolation.
    state = None
    i = 0
    interp_depth = 0

    def is_ident_char(c):
        return c.isalnum() or c == '_'

    while i < n:
        c = src[i]

        if state is None or state == 'interp':
            if c in ("'", '"', '`'):
                state = c
                out.append(c)
                i += 1
                continue
            if c == '/' and i + 1 < n and src[i + 1] == '/':
                state = 'lc'
                out.append(c)
                i += 1
                continue
            if c == '/' and i + 1 < n and src[i + 1] == '*':
                state = 'bc'
                out.append(c)
                i += 1
                continue
            # Cyrillic identifier run (outside strings/comments).
            if c.isalpha() and ord(c) > 127:
                j = i
                while j < n and is_ident_char(src[j]):
                    j += 1
                word = src[i:j]
                if word not in names:
                    counter += 1
                    names[word] = 'w%d' % counter
                out.append(names[word])
                i = j
                continue
            if state == 'interp':
                if c == '{':
                    interp_depth += 1
                elif c == '}':
                    interp_depth -= 1
                    if interp_depth == 0:
                        state = '`'
            out.append(c)
            i += 1
            continue

        if state in ("'", '"', '`'):
            if c == '\\':
                out.append(src[i:i + 2])
                i += 2
                continue
            if c == '$' and state == '`' and i + 1 < n and src[i + 1] == '{':
                state = 'interp'
                interp_depth = 1
                out.append('${')
                i += 2
                continue
            if c == state:
                state = None
            out.append(c)
            i += 1
            continue

        if state == 'lc':
            out.append(c)
            if c == '\n':
                state = None
            i += 1
            continue

        # block comment
        if c == '*' and i + 1 < n and src[i + 1] == '/':
            out.append('*/')
            state = None
            i += 2
            continue
        out.append(c)
        i += 1

    open(sys.argv[2], 'w', encoding='utf-8').write(''.join(out))
    print('Replaced %d Cyrillic identifiers' % len(names))


if __name__ == '__main__':
    main()
