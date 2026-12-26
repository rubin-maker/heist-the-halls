#!/usr/bin/env python3
"""Packs src/ and Three.js into one playable index.html."""
from pathlib import Path
R=Path(__file__).parent; S=R/'src'
js='\n'.join(p.read_text() for p in sorted(S.glob('*.js')))
three=(R/'vendor/three.min.js').read_text()
three='!'+three[three.index('/**'):]  # drop the deprecation console.warn
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Heist the Halls</title>
<meta name="claude:search" content="A 3D Christmas heist game. Run around a snowy low-poly suburb at night, steal presents, sell them on a pretend eBay, buy upgrades and automate the operation until you can afford the Iron Dome of Christmas and knock Santa's sleigh out of the sky with a giant snowball. An incremental, idle, clicker-style browser game.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800;900&display=swap">
<style>
{(S/'style.css').read_text()}</style></head><body>
{(S/'body.html').read_text()}
<script>{three}</script>
<script>'use strict';{{
{js}
}}</script></body></html>'''
(R/'index.html').write_text(html); print('index.html',len(html)//1024,'KB')
