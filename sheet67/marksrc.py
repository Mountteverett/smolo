# Writes claude/smolo-mark-source.md: the vector source of the mark as drawn on Dec 11, for the Logo chat to refine.
import peb67 as P
from kit67 import *
B=cand(2); d=B['d']; (e1,e2)=B['eyes']
X='xmlns="http://www.w3.org/2000/svg"'
def eyes(col,r=1.5): return ''.join('<circle cx="%.1f" cy="%.1f" r="%s" fill="%s" stroke="none"/>'%(x,y,r,col) for x,y in B['eyes'])
line='<svg %s viewBox="0 0 24 24"><path d="%s" fill="none" stroke="#15171C" stroke-width="3" stroke-linejoin="miter"/>%s</svg>'%(X,d,eyes('#15171C'))
solid='<svg %s viewBox="0 0 24 24"><defs><mask id="eyes"><rect width="24" height="24" fill="#fff"/>%s</mask></defs><path d="%s" fill="#15171C" stroke="#15171C" stroke-width="3" stroke-linejoin="miter" mask="url(#eyes)"/></svg>'%(X,eyes('#000',1.65),d)
yellow='<svg %s viewBox="0 0 24 24"><path d="%s" fill="#FFD60A" stroke="#15171C" stroke-width="3" stroke-linejoin="miter"/>%s</svg>'%(X,d,eyes('#15171C'))
body='<path d="%s" fill="none" stroke="#15171C" stroke-width="3" stroke-linejoin="miter"/>'%d
blink='<svg %s viewBox="-4 -4 32 32">%s%s</svg>'%(X,body,''.join('<path d="M%.1f %.1fh3.2" stroke="#15171C" stroke-width="1.6" stroke-linecap="round"/>'%(x-1.6,y) for x,y in B['eyes']))
squash='<svg %s viewBox="-4 -4 32 32"><g transform="translate(12 24) scale(1.09 .84) translate(-12 -24)">%s%s</g></svg>'%(X,body,eyes('#15171C'))
tilt='<svg %s viewBox="-4 -4 32 32"><g transform="rotate(-9 12 22)">%s%s</g></svg>'%(X,body,eyes('#15171C'))
arms='<svg %s viewBox="-4 -4 32 32"><path d="M1.5 16l-4.6 -3.4M22.5 15l4.6 -4.2" fill="none" stroke="#15171C" stroke-width="3" stroke-linecap="round"/>%s%s</svg>'%(X,body,eyes('#15171C'))
def ico(field,fill,linec,eyec,mask=False):
    art='<path d="%s" fill="%s" stroke="%s" stroke-width="3" stroke-linejoin="miter"/>%s'%(d,fill,linec,eyes(eyec))
    return '<svg %s viewBox="0 0 100 100"><rect width="100" height="100" fill="%s"/><g transform="translate(20 14) scale(2.5)">%s</g></svg>'%(X,field,art)
def wordsvg(first=False,last=False):
    x=0;g=''
    if first: g+='<g>%s%s</g>'%(body,eyes('#15171C')); x=24+9
    for i,ch in enumerate('SMOLO'):
        if last and i==4: g+='<g transform="translate(%d 0)">%s%s</g>'%(x,body,eyes('#15171C'))
        else: g+='<path transform="translate(%d 0)" d="%s"/>'%(x,GLYPH[ch])
        x+=27
    x-=3
    return '<svg %s viewBox="0 0 %d 24" fill="none" stroke="#15171C" stroke-width="3">%s</svg>'%(X,x,g)
md='''# Smolo mark: vector source

Written 2026-12-11, 2:45 PM Pacific, by Claude in the Builder chat, for the Logo chat to refine. Everett picked pebble 2 "as drawn" at 2:36 PM and asked for this page. The app (release 0.26.0) is being built with these drawings meanwhile; the Logo chat's final drawing swaps in later. Nothing here is published.

Every SVG below is complete and can be saved as a file as it stands.

## The grid

- One square cell of 24 units, the same cell the lettering uses. Stroke 3, miter joins, butt caps. The centerline sits 1.5 inside the cell, so the outer edge touches the cell.
- Flat base: the bottom centerline is at y = 22.5, the outer bottom at y = 24.
- Pebble 2 is a "loaf", 5:4: 24 wide and 19.2 tall on the outside. Centerline corners: top left (1.5, 9.9), top right (22.5, 6.3), so the right shoulder is 3.6 higher. Top corners are rounded at radius 4 and bottom corners at 2.5, both measured on the centerline.
- Eyes: two dots of radius 1.5 (as wide as the line), centers at (%(e1x).1f, %(e1y).1f) and (%(e2x).1f, %(e2y).1f). They sit toward the higher side. No mouth, brows, cheeks or shine.
- The outline path, used by everything below:

```
%(d)s
```

## Pebble 2

Line:

```svg
%(line)s
```

Solid, one color, eyes knocked out (true holes, by mask):

```svg
%(solid)s
```

Today's pebble (yellow fill, ink line). In the app this is the only yellow pebble, and it is tappable:

```svg
%(yellow)s
```

## Stills

Feeling shows as squash, tilt and blink. Arms appear only when it acts. These use a 32-unit view (4 units of margin) so nothing clips.

Blink (each eye becomes a 3.2-unit line, stroke 1.6, round caps):

```svg
%(blink)s
```

Squash, on landing (scaled 1.09 wide and 0.84 tall about the middle of the base):

```svg
%(squash)s
```

Tilt (9 degrees about a point near the base):

```svg
%(tilt)s
```

Arms, when it acts (two short lines drawn behind the body, stroke 3, round caps):

```svg
%(arms)s
```

## Icons

Each is a 100-unit square field with the pebble scaled 2.5 times (60 percent of the field's width) and centered on its own box. The fields are drawn square: the phone rounds the corners itself, so do not bake corners into an export.

Everett's decisions on Dec 11 at 2:36 PM: lead with the yellow field; Smolo is always filled solid, never white inside an outline. He asked to see two yellow-field versions at 60, 29 and 16 px: 2a and 2b below.

1. Yellow pebble, ink line, on concrete. The build order's first default; now second.

```svg
%(i1)s
```

2a. Chalk pebble, ink line, on yellow. As shown on brand sheet 1.

```svg
%(i2a)s
```

2b. Solid ink pebble, eyes knocked out to the field, on yellow. Added after the sheet.

```svg
%(i2b)s
```

1, dark variant (yellow pebble with no ink line, ink eyes, on a dark field):

```svg
%(i1d)s
```

2, dark variant (yellow line and yellow eyes on a dark field):

```svg
%(i2d)s
```

## Lettering

The app's own glyphs, each in a 24-unit cell, stroke 3, no fill, butt caps, miter joins:

| Letter | Path |
|---|---|
| S | `%(gS)s` |
| M | `%(gM)s` |
| O | `%(gO)s` |
| L | `%(gL)s` |

Spacing: 3 units, one stroke, between cells, so each letter advances 27. This is new. RUNG's cells touched, and its four colors kept the letters apart; in one color, touching cells fuse (the M's leg and the O's side become one slab). Everett approved one stroke of space for every drawn word on Dec 11. No gray rungs inside the letters. One color.

Lockup 1, the pebble stands in for the last O (132 units wide):

```svg
%(w1)s
```

Lockup 2, the pebble to the left of the full word, 9 units from it (165 units wide):

```svg
%(w2)s
```

The plain word:

```svg
%(w0)s
```

Under the wordmark: "Small counts." in Barlow 600.

## Color tokens

| Token | Light | Dark | Job |
|---|---|---|---|
| `--bg` | #ECEDEA | #0E1013 | the page (concrete) |
| `--sheet` | #F4F5F2 | #15181C | sheets |
| `--surface` | #FFFFFF | #1A1D22 | raised surfaces (chalk), and a dropped pebble's fill |
| `--sunk` | #E1E2DE | #272B32 | pressed-in areas and quiet buttons |
| `--ink` | #15171C | #F2F2EE | text, the line, the lettering |
| `--mute` | #5C6068 | #A1A6AF | quiet text |
| `--rail` | #B7B9B3 | #3D424B | tracks, empty slots, the huge quiet numeral behind a screen |
| `--accent` | #FFD60A | #FFD60A | yellow: the main action and today's pebble, nothing else |
| `--on-accent` | #15171C | #15171C | text on yellow |
| `--go` | #1B7F54 | #3CCB8C | success |
| `--warn` | #C93A25 | #FF6B55 | real errors |

Violet (`--lg3`) has left the brand. The light theme leads.

## What the app relies on, and what is open

Keep these, or tell the Builder if one has to change:

- The 24-unit cell, the stroke of 3, and the flat base at 22.5. The pebble shares the lettering's line, and the move figure is being redrawn in the same line.
- A full cell wide. It stands in for a letter in lockup 1, and ten of them pile in rows of 4, 3, 2 and 1.
- Two dot eyes and nothing else.

Open for refinement:

- 2a or 2b on the yellow field. Everett's "always filled solid" points to 2b.
- The corner sizes, the size and place of the eyes, and how far the top slopes.
- The reading "a loaf of bread", which the brand sheet noted for this shape.
- How it holds at 16 px. The line version does not; the solid one does.
- The shelf test so far is seven apps from four searches, four of them ads.

The drawings come from `sheet67/peb67.py` in the Builder's workspace (candidate 2 of twelve); the other eleven are on "Smolo brand sheet 1 pebbles.png".
''' % dict(d=d,e1x=e1[0],e1y=e1[1],e2x=e2[0],e2y=e2[1],line=line,solid=solid,yellow=yellow,blink=blink,squash=squash,tilt=tilt,arms=arms,
  i1=ico('#ECEDEA','#FFD60A','#15171C','#15171C'),i2a=ico('#FFD60A','#FFFFFF','#15171C','#15171C'),i2b=ico('#FFD60A','#15171C','#15171C','#FFD60A'),
  i1d=ico('#1A1D22','#FFD60A','#FFD60A','#15171C'),i2d=ico('#1A1D22','#1A1D22','#FFD60A','#FFD60A'),
  gS=GLYPH['S'],gM=GLYPH['M'],gO=GLYPH['O'],gL=GLYPH['L'],w1=wordsvg(last=True),w2=wordsvg(first=True),w0=wordsvg())
open('/home/claude/docs/smolo-mark-source.md','w',encoding='utf-8').write(md); print(len(md))
# check: every svg in the doc parses and draws
import re,xml.etree.ElementTree as ET
blocks=re.findall(r'```svg\n(.*?)\n```',md,re.S); print(len(blocks),'svg blocks')
for b in blocks: ET.fromstring(b)
html='<html><body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:16px;padding:16px">'+''.join('<div style="width:%dpx">%s</div>'%(330 if 'viewBox="0 0 1' in b and '100 100' not in b else 120,b) for b in blocks)+'</body></html>'
open('marksrc.html','w').write(html)
