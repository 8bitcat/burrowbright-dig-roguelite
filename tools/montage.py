# Lägger bilder sida vid sida: python tools/montage.py ut.png fil1 fil2 …  (från tools/out/omritning, utan .png)
import sys
from PIL import Image
D='tools/out/omritning/'
ims=[Image.open(D+n+'.png').convert('RGB').resize((520,1125),Image.NEAREST) for n in sys.argv[2:]]
W=Image.new('RGB',(530*len(ims),1125),(90,0,90))
for i,m in enumerate(ims): W.paste(m,(530*i,0))
W.save(sys.argv[1])
