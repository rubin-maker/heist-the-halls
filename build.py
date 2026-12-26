#!/usr/bin/env python3
"""Packs src/ and Three.js into one playable index.html."""
from base64 import b64encode
from pathlib import Path
R=Path(__file__).parent; S=R/'src'
js='\n'.join(p.read_text() for p in sorted(S.glob('*.js')))
three=(R/'vendor/three.min.js').read_text()
three='!'+three[three.index('/**'):]  # drop the deprecation console.warn
# Fonts are packed in so the game never needs the internet
font=lambda name,file,w:f'@font-face{{font-family:"{name}";font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64encode((R/"vendor/fonts"/file).read_bytes()).decode()}) format("woff2")}}'
fonts='/* Lilita One and Nunito, SIL Open Font License 1.1, see vendor/fonts */\n'+font('Lilita One','LilitaOne.woff2','400')+font('Nunito','Nunito.woff2','600 900')
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Heist the Halls</title>
<meta name="claude:search" content="A 3D Christmas heist game. Run around a snowy low-poly suburb at night, steal presents, sell them on a pretend marketplace called SwipeSleigh, buy upgrades and automate the operation until you can afford the Snow Dome of Christmas and knock Santa's sleigh out of the sky with a giant snowball. An incremental, idle, clicker-style browser game.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>
{fonts}
{(S/'style.css').read_text()}</style></head><body>
{(S/'body.html').read_text()}
<script>{three}</script>
<script>'use strict';{{
{js}
}}</script></body></html>'''
(R/'index.html').write_text(html); print('index.html',len(html)//1024,'KB')
