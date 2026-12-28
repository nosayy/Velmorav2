"""Static inventory for a revision. Counts describe source sites, never rendered objects."""
from pathlib import Path
import re
src=sorted(Path('src').rglob('*.js'))
links={}
for p in src:
    s=p.read_text()
    rel=re.findall(r"""(?:from\s*|import\s*\(?\s*)['"](\.[^?'"]+\.js)""",s)
    links[p]=[(p.parent/x).resolve().relative_to(Path.cwd()) for x in rel]
    for q in links[p]:
        assert q.exists(), (p,q)
seen=set()
def visit(p):
    if p not in seen:
        seen.add(p)
        for q in links[p]: visit(q)
visit(Path('src/core/bootstrap.js'))
print('modules',len(src),'bootstrap graph',len(seen),'other', sorted(map(str,set(src)-seen)))
for term in ['BoxGeometry','makeScaledBox','addStaticBox','MeshBasicMaterial','MeshStandardMaterial','onBeforeCompile','SphereGeometry','IcosahedronGeometry','MeshLambertMaterial','makeTiledBox']:
    hits={str(p):p.read_text().count(term) for p in src if term in p.read_text()}
    print(term,sum(hits.values()),hits)
