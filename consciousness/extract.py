import zipfile, xml.etree.ElementTree as E, re, posixpath, collections, json
from pathlib import Path
import sys
z=zipfile.ZipFile(sys.argv[1])
here=Path(__file__).parent
out=here.parent/'public/blogs/consciousness/replay'
read=lambda path:E.fromstring(z.read(path))
def rel(path):
 p,n=posixpath.split(path)
 return {a.get('Id'):posixpath.normpath(posixpath.join(p,a.get('Target'))) if not a.get('TargetMode') else a.get('Target') for a in read(p+'/_rels/'+n+'.rels')}
pres='ppt/presentation.xml'
slides=[rel(pres)[next(v for k,v in s.items() if k.endswith('}id'))] for s in read(pres).find('{*}sldIdLst')]
def lines(s):
 return [''.join(t.text or '' for t in p.findall('.//{*}t')).strip() for p in s.findall('.//{*}p') if any(t.text for t in p.findall('.//{*}t'))]
def notes(f):
 return [p for p in rel(f).values() if p.startswith('ppt/notesSlides/')]
ct=collections.Counter
deck=[]
for i,f in enumerate(slides,1):
 s=read(f);objs={o.find('.//{*}cNvPr').get('id'):o for o in list(s.find('.//{*}spTree'))[2:]}
 items=[]
 for id,o in objs.items():
  x=o.find('.//{*}xfrm');off=ext={} if x==None else x
  if x!=None:off=x.find('{*}off');ext=x.find('{*}ext')
  rect=[round(int(n or 0)/d,5) for n,d in zip([off.get('x'),off.get('y'),ext.get('cx'),ext.get('cy')],[6858000,12192000]*2)]
  items.append(dict(id=int(id),rect=rect,text='\n'.join(l for l in lines(o) if l)))
 effects=[];step=0
 for a in s.findall('.//{*}cTn'):
  if not a.get('presetClass'):continue
  id=int(a.find('.//{*}spTgt').get('spid'));node=a.get('nodeType').replace('Effect','')
  if node=='click':step+=1
  rg=a.find('.//{*}pRg');delay=max([int(d.get('delay','0')) for d in a.findall('.//{*}cond') if d.get('delay','').isdigit()] or [0])
  duration=max([int(d.get('dur','0')) for d in a.findall('.//{*}cTn') if d.get('dur','').isdigit()] or [0])
  effects.append(dict(id=id,step=step,kind=a.get('presetClass'),fx=int(a.get('presetID')),sub=int(a.get('presetSubtype')),ms=duration,delay=delay,trigger=node,paragraph=int(rg.get('st'))+1 if rg!=None else 0))
 deck.append(dict(n=i,items=items,effects=effects,steps=step))
(here/'slides.json').write_text(json.dumps(deck,ensure_ascii=False,indent=1),encoding='utf8')
for n in [1,2,4]:
 f=next(f for f in z.namelist() if f.startswith('ppt/media/image'+str(n)+'.'));(out/f.split('/')[-1]).write_bytes(z.read(f))
print(len(deck),sum(len(d["effects"]) for d in deck),sum(d["steps"]+1 for d in deck))
