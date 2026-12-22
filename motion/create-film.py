from pathlib import Path
for name,w,h in [('ontology',1080,1350),('wide',1920,1080)]:
 code=Path('motion.js').read_text()
 Path(name+'/index.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
 @font-face{{font-family:Instrument;src:url(sans.woff2);font-weight:100 900}}
 @font-face{{font-family:Plex;src:url(mono.woff2)}}
 body{{margin:0;background:#090909;font-family:Instrument}}
 main{{width:{w}px;height:{h}px;overflow:hidden}}
 canvas{{display:block}}
 </style><script src="gsap.min.js"></script></head><body>
 <main data-composition-id="atlas" id="atlas" data-start="0" data-width="{w}" data-height="{h}" data-duration="34.733333333" data-fps="30"><canvas id="film" width="{w}" height="{h}"></canvas></main>
 <script>{code}</script></body></html>''')
