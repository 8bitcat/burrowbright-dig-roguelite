# Tornsidan med före och efter: python tools/tornsida.py <version>
import os, sys, html
from PIL import Image
V=sys.argv[1]; IN='tools/out/omritning/'; UT='D:/GamesProjects/kontrolltorn/app/rapporter/burrowbright-dig-roguelite-omritning/'
os.makedirs(UT+'b',exist_ok=True)
VAKT=['Gamle Masken','Rotgnagaren','Mylla-Mor','Glitterspindeln','Prismaänkan','Drottning Skärva','Puffhatt den store','Gamle Mossaskägg','Sporkungen','Glödbaggen','Askherren','Kärnhjärtat']
G=['Rotgångarna']*3+['Kristallgrottorna']*3+['Lyssvampsgrottan']*3+['Den glödande kärnan']*3
S=[('byn','Byn',[('byn-vana','Byn i genomskärning'),('byn-tomter','Obyggda tomter'),('byn-ny','Första starten med guiden')]),
('grottor','Grottorna',[(f'dyk-lager{l}',f'Lager {l}: {G[l-1]}, kryp och elit') for l in (1,4,7,10)]),
('vakter','De tolv vakterna',[(f'vakt-lager{l}',f'Lager {l}: {VAKT[l-1]}') for l in range(1,13)]),
('stugor','Stugornas rutor',[('ruta-stuga-kok','Mormors kök'),('ruta-stuga-bod','Svampboden'),('ruta-stuga-smedja','Smedjan'),('ruta-stuga-stall','Skalbaggsstallet'),('ruta-forbered','Gör dig redo'),('ruta-val','Välj kort')]),
('menyer','Menyerna',[('ruta-karta','Lagerkartan'),('ruta-bok','Krypboken'),('ruta-butik','Butiken'),('ruta-erbjudande-gravarlada','Erbjudandet Grävarlådan'),('ruta-erbjudande-allt','Erbjudandet Hela grytet'),('ruta-erbjudande-kristallborr','Erbjudandet Kristallborren'),('ruta-gava','Dagens gåva'),('ruta-dagens','Dagens dykning'),('ruta-topp','Topplistan'),('ruta-vanner','Kompisar'),('ruta-kod','Kompiskod'),('ruta-reliker','Relikhyllan'),('ruta-install','Inställningar'),('ruta-sprak','Språk'),('ruta-fler','Fler spel'),('ruta-notis','Notiser'),('ruta-paus','Paus')])]
css=open('D:/GamesProjects/kontrolltorn/app/rapporter/pixelcity-omritning/index.html',encoding='utf8').read().split('<style>')[1].split('</style>')[0]
n=0; kropp=''; nav=''
for id_,rub,l in S:
    nav+=f'<a href="#{id_}">{rub}</a> '; kropp+=f'<section id="{id_}"><h2>{rub} <span>{len(l)} vyer</span></h2><div class="galler">'
    for f,t in l:
        for s in ('fore','efter'): Image.open(f'{IN}{f}-{s}.png').convert('RGB').save(f'{UT}b/{f}-{s}.jpg',quality=88,subsampling=0)
        kropp+=f'<div class="par"><figure><img loading="lazy" src="b/{f}-fore.jpg" alt=""><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{f}-efter.jpg" alt="{html.escape(t)}"><figcaption class="e">Efter</figcaption></figure><p class="bas">{html.escape(t)}</p></div>'; n+=1
    kropp+='</div></section>'
kartor=''
for d,t in (('figur','Pim, skalbaggarna, krypen och eliterna'),('vakt','Vakterna'),('sak','Dekor, plock, ikoner och köpbilder'),('hus','Stugorna och marken')):
    im=Image.open(f'tools/out/ark-{d}.png').convert('RGB'); px=im.load(); b=im.height
    while b>50 and all(px[x,b-1]==px[im.width-1,im.height-1] for x in range(0,im.width,3)): b-=1
    im.crop((0,0,im.width,min(im.height,b+8))).save(f'{UT}b/ark-{d}.png'); kartor+=f'<figure style="margin-bottom:14px"><img loading="lazy" src="b/ark-{d}.png" alt=""><figcaption class="e">{t}</figcaption></figure>'
open(UT+'index.html','w',encoding='utf8').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Burrowbright – omritningen, före och efter</title><style>{css}
.galler{{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}} .galler .par{{grid-template-columns:1fr 1fr!important;margin:0;align-content:start}} .bas{{font-size:14px!important;color:#e6dcc4!important}}
</style></head><body><header><h1>Burrowbright – omritningen</h1><p>{n} vyer, före till vänster och efter till höger. Allt är ritat i kod av Opus 5.6 i Drömgården-stilen. Ute som självuppdatering {V}.</p></header>
<nav>{nav}<a href="#ark">Alla figurer</a></nav><main>{kropp}<section id="ark"><h2>Alla figurer och saker <span>fyra gånger förstorade</span></h2>{kartor}</section></main></body></html>''')
print(n,'vyer')
