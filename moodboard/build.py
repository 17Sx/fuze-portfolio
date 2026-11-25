"""Génère moodboard/index.html à partir de moodboard/sources.json."""
import json, sys, html

R = sys.argv[1]
src = json.load(open(f"{R}/moodboard/sources.json"))
e = html.escape
shop = {p["file"].split("shop_")[1].rsplit(".", 1)[0]: p for p in src["shop"]}
S = lambda h: shop[h]["file"]


def fig(f, cap="", cls=""):
    return f'<figure class="{cls}"><img src="{f}" alt="{e(cap)}" loading="lazy"><figcaption>{e(cap)}</figcaption></figure>'


def thumbs(items, cap=lambda v: f"{v['views']//1000:,} k vues".replace(",", " ")):
    return "".join(f'<figure><img src="{v["file"]}" alt="{e(v["title"])}" loading="lazy"><figcaption>{e(cap(v))}</figcaption></figure>' for v in items)


real_face = [v for v in src["recent"] if v["channel"] in ("Fuze III", "Fuzay²")][:8]
cosmo_ids = {"Jy8C4YRgGRI"}
top = src["top"]

years = "".join(
    f'<figure><img src="{v["file"]}" alt="{e(v["title"])}" loading="lazy"><figcaption><b>{v["year"]}</b> {e(v["title"][:48])}</figcaption></figure>'
    for v in src["byYear"]
)

palette = [
    ("Rouge étiquette", "#F60204", "Les cartouches de texte des miniatures"),
    ("Rouge chibi", "#EE1F29", "Le t-shirt du personnage"),
    ("Rouge logo", "#C41102", "Fond de l'avatar Fuze III"),
    ("Noir Didier", "#0A0E14", "Le Blockling, le merch 2025"),
    ("Orange Didier", "#FF6A2C", "Les yeux de Didier"),
    ("Blond", "#FECD96", "Cheveux du chibi"),
    ("Peau", "#FCD6C9", "Peau du chibi"),
    ("Vert yeux", "#68DE69", "Yeux du chibi"),
    ("Magenta épisode", "#FE00F2", "Coin « ÉPISODE » des séries"),
    ("Bleu Fiouze", "#2694E1", "Fond de la chaîne Fiouze"),
    ("Blanc", "#FFFFFF", "Logo F, contour sticker"),
]
swatches = "".join(
    f'<div class="sw"><div class="chip" style="background:{h}"></div><p><b>{n}</b><br><code>{h}</code><br><span>{d}</span></p></div>'
    for n, h, d in palette
)

codes = [
    ("Le cartouche rouge", "img/" + [v for v in src["top"] if "Gagnant" in v["title"] or "maison" in v["title"].lower()][0]["file"].split("img/")[1] if any("Gagnant" in v["title"] for v in src["top"]) else src["top"][1]["file"],
     "Un mot, en police Minecraft blanche sur un rectangle rouge, souvent avec une flèche rouge. C'est la signature n°1 des miniatures depuis 2020."),
    ("Le cosmonaute", src["top"][0]["file"], "Son skin Minecraft : combinaison blanche, visière noire. Présent de 2019 à aujourd'hui, reconnaissable sans voir son visage."),
    ("Le visage choqué", real_face[0]["file"], "Lunettes rondes, cheveux mi-longs, moustache, regard inquiet ou surpris. Le format « IRL » depuis 2024."),
    ("Le chibi", "img/chibi_manette.png", "Trait épais prune, aplats, contour sticker blanc. Il incarne Fiouze et les versions doublées."),
    ("Didier", S("peluche-didier-blockling-1"), "Cube noir, deux yeux orange, petits bras. Mascotte, héros de BD, peluche."),
    ("Le logo F", src["channels"][10]["avatarFile"], "F blanc en vague, sur fond de rayons colorés. Une couleur par chaîne : rouge, bleu, vert, orange."),
    ("Le monogramme f", S("precommande-casquette-fuze"), "Nouveau merch 2025-26 : un petit « f » manuscrit rouge brodé sur noir, gris ou bordeaux. La direction la plus adulte."),
    ("Le coin ÉPISODE", src["recent"][1]["file"], "Triangle magenta en haut à droite pour les séries (EarthNG, etc.)."),
]
codes_html = "".join(f'<article class="code"><div class="ci"><img src="{f}" alt="" loading="lazy"></div><h4>{e(t)}</h4><p>{e(d)}</p></article>' for t, f, d in codes)

HTML = f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fuze III — Moodboard & DA</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;700;900&family=Geist+Mono:wght@400&family=Pixelify+Sans:wght@400;700&family=Lilita+One&family=Anton&family=Caveat:wght@600&family=Instrument+Serif:ital@0;1&family=Silkscreen&display=swap" rel="stylesheet">
<style>
:root{{--bg:#f2f0eb;--ink:#141414;--soft:#6b6964;--line:#d9d6cf;--red:#F60204}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:var(--bg);color:var(--ink);font:400 15px/1.5 Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}}
.wrap{{max-width:1360px;margin:0 auto;padding:0 32px}}
header.top{{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:22px 32px;border-bottom:1px solid var(--line);font:400 11px/1.4 'Geist Mono',monospace;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);position:sticky;top:0;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);z-index:5}}
header.top b{{color:var(--ink);font-weight:400}}
nav a{{color:inherit;text-decoration:none;margin-right:14px}} nav a:hover{{color:var(--ink)}}
.cover{{padding:90px 0 70px;display:grid;grid-template-columns:1.3fr 1fr;gap:40px;align-items:end;border-bottom:1px solid var(--line)}}
.cover h1{{font:900 clamp(64px,11vw,170px)/.82 Geist;letter-spacing:-.06em}}
.cover h1 span{{color:var(--red)}}
.cover p{{font-size:19px;line-height:1.45;max-width:460px}}
.cover .chibi{{height:360px;justify-self:end;filter:drop-shadow(0 20px 30px rgba(0,0,0,.18))}}
section{{padding:80px 0;border-bottom:1px solid var(--line)}}
.sh{{display:grid;grid-template-columns:120px 1fr 1fr;gap:24px;margin-bottom:36px;align-items:baseline}}
.sh .n{{font:400 12px 'Geist Mono';color:var(--soft)}}
.sh h2{{font:700 44px/1 Geist;letter-spacing:-.04em}}
.sh p{{color:var(--soft);max-width:460px}}
h3{{font:500 12px 'Geist Mono';text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin:44px 0 14px;display:flex;gap:10px;align-items:center}}
h3::before{{content:"";width:8px;height:8px;background:var(--red)}}
figure{{break-inside:avoid;margin:0 0 14px}}
figure img{{width:100%;display:block;border-radius:6px;background:#e6e3dc}}
figcaption{{font:400 11px/1.3 'Geist Mono';color:var(--soft);margin-top:6px}}
figcaption b{{color:var(--ink);font-weight:400;margin-right:6px}}
.masonry{{columns:4 260px;column-gap:14px}}
.grid4{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}}
.grid5{{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}}
.grid3{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.timeline{{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}}
.cut img{{background:transparent;object-fit:contain;height:260px}}
.dark{{background:#111;border-radius:10px;padding:22px}} .dark img{{background:transparent}}
.codes{{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}}
.code .ci{{aspect-ratio:16/10;border-radius:6px;overflow:hidden;background:#e6e3dc}} .code .ci img{{width:100%;height:100%;object-fit:cover}}
.code h4{{font:600 17px Geist;margin:12px 0 4px;letter-spacing:-.01em}} .code p{{color:var(--soft);font-size:14px}}
.pal{{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px}}
.sw .chip{{height:120px;border-radius:6px;border:1px solid rgba(0,0,0,.08)}} .sw p{{font-size:13px;margin-top:8px}} .sw code{{font:12px 'Geist Mono'}} .sw span{{color:var(--soft)}}
.types{{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}}
.type{{border:1px solid var(--line);border-radius:8px;padding:26px;min-height:190px;display:flex;flex-direction:column;justify-content:space-between;background:#fff}}
.type .s{{font-size:58px;line-height:1}} .type p{{color:var(--soft);font-size:13px}}
.lbl{{display:inline-block;background:#F60204;color:#fff;font:400 44px/1 Silkscreen;padding:6px 14px 10px;-webkit-text-stroke:1px #000;text-shadow:3px 3px 0 #000}}
.voice{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.voice blockquote{{background:#fff;border:1px solid var(--line);border-radius:8px;padding:26px;font:400 26px/1.15 'Instrument Serif';}}
.voice blockquote small{{display:block;font:400 11px 'Geist Mono';color:var(--soft);margin-top:14px;text-transform:uppercase;letter-spacing:.06em}}
/* Pistes DA */
.dir{{display:grid;grid-template-columns:1fr 1.35fr;gap:36px;padding:56px 0;border-top:1px solid var(--line)}}
.dir:first-of-type{{border-top:0}}
.dir h3{{margin-top:0}} .dir h2{{font:700 56px/.95 Geist;letter-spacing:-.05em;margin-bottom:16px}}
.dir .kw{{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}} .dir .kw span{{border:1px solid var(--line);border-radius:99px;padding:3px 10px;font:12px 'Geist Mono'}}
.dir ul{{list-style:none;margin-top:14px}} .dir li{{padding:8px 0;border-top:1px solid var(--line);font-size:14px}} .dir li b{{display:inline-block;width:110px;font-weight:500}}
.minis{{display:flex;gap:6px;margin-top:16px}} .minis i{{flex:1;height:36px;border-radius:4px;border:1px solid rgba(0,0,0,.08)}}
.mock{{border-radius:10px;overflow:hidden;position:relative;aspect-ratio:16/10;box-shadow:0 30px 60px -30px rgba(0,0,0,.4)}}
.refs{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}} .refs img{{width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px;background:#e6e3dc}}
/* Mock A */
.mA{{background:#2694E1;font-family:'Lilita One'}}
.mA .rays{{position:absolute;inset:-40%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.13) 0 10deg,transparent 10deg 20deg)}}
.mA h5{{position:absolute;left:6%;top:9%;font:400 clamp(36px,5.6vw,86px)/.85 'Lilita One';color:#fff;-webkit-text-stroke:3px #2a1838;paint-order:stroke;text-shadow:0 6px 0 #2a1838}}
.mA .c{{position:absolute;right:-3%;bottom:-4%;height:78%}}
.mA .d{{position:absolute;left:8%;bottom:8%;height:28%;transform:rotate(-8deg)}}
.mA .tag{{position:absolute;left:6%;top:47%;background:#F60204;color:#fff;font:400 20px Silkscreen;padding:4px 10px;text-shadow:2px 2px 0 #000;transform:rotate(-3deg)}}
/* Mock B */
.mB{{background:#0b0b0b;color:#f2f0eb}}
.mB .nav{{position:absolute;inset:4% 5% auto;display:flex;justify-content:space-between;font:400 10px 'Geist Mono';letter-spacing:.1em;text-transform:uppercase;opacity:.7}}
.mB h5{{position:absolute;left:5%;right:5%;top:13%;font:900 clamp(56px,10.5vw,150px)/.8 Geist;letter-spacing:-.06em;text-transform:uppercase;text-align:center}}
.mB .c{{position:absolute;left:50%;bottom:0;height:72%;transform:translateX(-50%)}}
.mB .f{{position:absolute;left:5%;bottom:7%;font:600 46px Caveat;color:#F60204}}
.mB .t{{position:absolute;right:5%;bottom:8%;width:22%;font-size:11px;line-height:1.35;opacity:.75}}
.mB .lab{{position:absolute;right:5%;top:54%;background:#F60204;color:#fff;font:400 15px Silkscreen;padding:3px 8px}}
/* Mock C */
.mC{{background:#1d2e29;color:#eef3e6}}
.mC .g{{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:32px 32px}}
.mC h5{{position:absolute;left:5%;top:10%;font:700 clamp(40px,7vw,100px)/.9 'Pixelify Sans';}}
.mC img.k{{position:absolute;right:5%;top:34%;width:44%;border:3px solid #000;box-shadow:8px 8px 0 #000;image-rendering:auto}}
.mC .d{{position:absolute;left:6%;bottom:6%;height:32%}}
.mC .hud{{position:absolute;left:5%;top:40%;font:400 13px Silkscreen;line-height:1.6;color:#fff;text-shadow:2px 2px 0 #000}}
.reco{{background:#141414;color:#f2f0eb;border-radius:12px;padding:44px;display:grid;grid-template-columns:1fr 1fr;gap:40px}}
.reco h2{{font:700 40px/1 Geist;letter-spacing:-.04em}} .reco p{{color:#bdbab3}} .reco ol{{margin-left:18px;color:#bdbab3}} .reco li{{margin:6px 0}} .reco b{{color:#fff}}
footer{{padding:40px 0 80px;font:11px 'Geist Mono';color:var(--soft)}}
@media (max-width:900px){{.grid4,.grid5,.timeline,.codes,.grid3,.voice,.types{{grid-template-columns:1fr 1fr}}.cover,.dir,.reco,.sh{{grid-template-columns:1fr}}header.top{{grid-template-columns:1fr 1fr}}}}
</style></head><body>
<header class="top"><span><b>Fuze III</b> — Moodboard & DA</span><span>v1 · 25 nov. 2026</span><nav><a href="#photo">Photo</a><a href="#codes">Codes</a><a href="#palette">Palette</a><a href="#pistes">Pistes DA</a></nav><span style="text-align:right">Document de travail</span></header>
<div class="wrap">

<div class="cover">
  <div><h1>Fuze<span> III</span></h1></div>
  <div><p>Tout ce qui fait l'identité visuelle de Fuze aujourd'hui : son visage, son personnage, son skin, Didier, ses miniatures, son merch. Puis trois pistes de direction artistique pour le portfolio.</p></div>
</div>

<section id="photo">
  <div class="sh"><span class="n">01</span><h2>Moodboard photo</h2><p>Les quatre « visages » de Fuze, utilisés selon le contexte : la vraie personne, le chibi, le cosmonaute Minecraft, et Didier.</p></div>

  <h3>Le vrai Fuze — miniatures 2025-2026</h3>
  <div class="grid4">{thumbs(real_face, lambda v: v['title'][:52])}</div>

  <h3>Le chibi</h3>
  <div class="grid4">
    {fig("img/chibi_avatar.png", "Avatar Fiouze")}
    {fig("img/chibi_youtuberslife.jpg", "En overlay de vidéo")}
    <figure class="cut"><img src="img/chibi_manette.png" alt=""><figcaption>Détouré — version sticker</figcaption></figure>
    <figure class="cut"><img src="img/chibi_bras.png" alt=""><figcaption>Détouré — bras croisés</figcaption></figure>
  </div>

  <h3>Le cosmonaute, Didier, la figurine</h3>
  <div class="grid4">
    {thumbs([v for v in top if v['id'] in ('Ac9uHO6HNhE',)] or top[:1], lambda v: 'Le skin cosmonaute en clip')}
    {fig(S("peluche-didier-blockling-1"), "Didier, peluche officielle")}
    {fig(S("napolidier"), "Napolidier")}
    {fig("img/figurine_cut.png", "Figurine CreatorZ #02", "cut")}
  </div>

  <h3>L'univers BD — Fuze & Didier (Soleil)</h3>
  <div class="grid5">
    {fig(S("fuze-didier-tome-2"), "Tome 1")}{fig(S("fuze-didier-tome-3"), "Tome 2")}{fig(S("copie-de-fuze-didier-tome-2"), "Tome 3")}{fig(S("fuze-didier-tome-4"), "Tome 4")}{fig(S("fuze-didier-tome-7"), "Tome 7")}
  </div>

  <h3>Merch 2025-2026 — la direction la plus récente</h3>
  <div class="dark grid5">
    {fig(S("t-shirt-objectivement"), "T-shirt « f »")}{fig(S("precommande-casquette-fuze"), "Casquette")}{fig(S("precommande-hoodie-fuze"), "Hoodie")}{fig(S("t-shirt-passe-ts"), "Passe TS")}{fig(S("precommande-t-shirt-passe-reboot"), "PLDM")}
  </div>

  <h3>Les projets</h3>
  <div class="grid4">
    {fig("img/paladium_cover.png", "Paladium")}{fig("img/pokeisland.jpg", "PokeIsland")}{fig("img/sandblock.webp", "SandBlock Studios")}{fig("img/blockmedia.png", "BlockMedia")}
  </div>
</section>

<section id="evolution">
  <div class="sh"><span class="n">02</span><h2>Les miniatures, 2012 → 2026</h2><p>La vidéo la plus vue de chaque année sur la chaîne principale. On passe du let's play Minecraft au format « défi + visage », puis à l'IRL en 2025.</p></div>
  <div class="timeline">{years}</div>
</section>

<section id="codes">
  <div class="sh"><span class="n">03</span><h2>Codes visuels</h2><p>Les éléments qui reviennent partout et qu'on peut réutiliser tels quels dans le site.</p></div>
  <div class="codes">{codes_html}</div>
</section>

<section id="palette">
  <div class="sh"><span class="n">04</span><h2>Palette extraite</h2><p>Couleurs mesurées sur les visuels réels (avatars, miniatures récentes, chibi, peluche).</p></div>
  <div class="pal">{swatches}</div>
</section>

<section id="typo">
  <div class="sh"><span class="n">05</span><h2>Typographies observées</h2><p>Ce qu'il utilise déjà (ou des équivalents gratuits).</p></div>
  <div class="types">
    <div class="type"><div><span class="lbl">Gagnant</span></div><p><b>Police Minecraft</b> dans un cartouche rouge — miniatures 2020-2026. Équivalent web : Silkscreen / Pixelify Sans.</p></div>
    <div class="type"><div class="s" style="font-family:Anton;text-transform:uppercase;letter-spacing:-.01em">Bunker incroyable</div><p><b>Linéale condensée en capitales</b>, contour noir — miniatures 2015-2019. Équivalent : Anton / Bebas.</p></div>
    <div class="type"><div class="s" style="font-family:'Lilita One';color:#F60204">FUZE</div><p><b>Lettres rondes et grasses</b> — avatar Fuze Shorts, t-shirts « Donuts ». Équivalent : Lilita One.</p></div>
    <div class="type"><div class="s" style="font-family:Caveat;color:#F60204;font-size:90px">f</div><p><b>Monogramme manuscrit</b> — merch 2025-2026. À redessiner proprement pour le site si on le retient.</p></div>
  </div>
</section>

<section id="ton">
  <div class="sh"><span class="n">06</span><h2>Ton</h2><p>Auto-dérision, première personne, suspense. Le site doit parler comme ça, pas comme une plaquette.</p></div>
  <div class="voice">
    <blockquote>« J'ai des idées débiles, et je les documente ici. »<small>Bio de la chaîne</small></blockquote>
    <blockquote>« J'ai risqué le bannissement pour détruire leur drapeau… »<small>Titre type : « J'ai » + action + « … »</small></blockquote>
    <blockquote>« Bon… Je suis ruiné à cause de la Bourse »<small>Fuzay² — ton confidence</small></blockquote>
  </div>
</section>

<section id="pistes">
  <div class="sh"><span class="n">07</span><h2>Pistes de DA</h2><p>Trois directions possibles pour le portfolio. Chacune est montrée avec une maquette de hero (pas le site final).</p></div>

  <div class="dir">
    <div>
      <h3>Piste A</h3><h2>Sticker Club</h2>
      <p>Le portfolio ressemble à sa chaîne : couleurs vives, rayons, le chibi et Didier collés comme des stickers, cartouches rouges en police Minecraft. Fun, immédiatement reconnaissable par ses abonnés.</p>
      <div class="kw"><span>pop</span><span>stickers</span><span>rayons</span><span>contour épais</span><span>rebonds</span></div>
      <ul><li><b>Typo</b>Lilita One + Silkscreen</li><li><b>Couleurs</b>bleu Fiouze, rouge, blanc, prune</li><li><b>Interactions</b>stickers qu'on décolle, rebonds, bulles</li><li><b>Risque</b>ressembler à une page fan / trop enfantin pour des marques</li></ul>
      <div class="minis"><i style="background:#2694E1"></i><i style="background:#F60204"></i><i style="background:#FECD96"></i><i style="background:#2a1838"></i><i style="background:#fff"></i></div>
    </div>
    <div>
      <div class="mock mA"><div class="rays"></div><h5>Salut,<br>c'est Fuze !</h5><span class="tag">5,5 M d'abonnés</span><img class="d" src="{S('peluche-didier-blockling-1')}" alt=""><img class="c" src="img/chibi_manette.png" alt=""></div>
      <div class="refs"><img src="{src['channels'][11]['avatarFile']}"><img src="img/chibi_youtuberslife.jpg"><img src="{S('t-shirt-fuze-donuts-1')}"><img src="{src['top'][10]['file'] if len(src['top'])>10 else src['top'][0]['file']}"></div>
    </div>
  </div>

  <div class="dir">
    <div>
      <h3>Piste B</h3><h2>Studio Noir</h2>
      <p>Dans la lignée du merch 2025 : noir, blanc, un seul rouge. Grande typo, beaucoup d'air, photos du vrai Fuze. Le chibi et les cartouches rouges arrivent comme des clins d'œil, pas comme le décor. Parle aux marques autant qu'aux fans.</p>
      <div class="kw"><span>éditorial</span><span>noir & rouge</span><span>monogramme f</span><span>photo</span><span>sobre</span></div>
      <ul><li><b>Typo</b>Geist (900 / 300) + accent Silkscreen</li><li><b>Couleurs</b>noir, blanc cassé, rouge étiquette</li><li><b>Interactions</b>chibi qui réagit, cartouches qui apparaissent au scroll</li><li><b>Risque</b>trop « agence » si on oublie l'humour</li></ul>
      <div class="minis"><i style="background:#0b0b0b"></i><i style="background:#f2f0eb"></i><i style="background:#F60204"></i><i style="background:#4a1b1b"></i><i style="background:#6b6964"></i></div>
    </div>
    <div>
      <div class="mock mB"><div class="nav"><span>Fuze III</span><span>Projets · Vidéos · Contact</span></div><h5>Fuze III</h5><img class="c" src="img/chibi_manette.png" alt=""><span class="f">f</span><span class="lab">Nouvelle vidéo</span><p class="t">J'ai des idées débiles, et je les documente ici. Vidéaste, créateur de Paladium.</p></div>
      <div class="refs"><img src="{S('t-shirt-objectivement')}"><img src="{S('precommande-casquette-fuze')}"><img src="{real_face[2]['file']}"><img src="{S('t-shirt-passe-ts')}"></div>
    </div>
  </div>

  <div class="dir">
    <div>
      <h3>Piste C</h3><h2>Bloc par bloc</h2>
      <p>Minecraft assumé : grille de blocs, typo pixel, HUD du jeu (barre de vie, F3, coordonnées), le cosmonaute et Didier en rendu 3D. Fort pour Paladium et la communauté, moins pour l'IRL et le business.</p>
      <div class="kw"><span>pixel</span><span>voxel</span><span>HUD</span><span>grille</span><span>Paladium</span></div>
      <ul><li><b>Typo</b>Pixelify Sans + Geist</li><li><b>Couleurs</b>vert sombre, terre, blanc, rouge TNT</li><li><b>Interactions</b>blocs qu'on casse, écran F3, inventaire</li><li><b>Risque</b>cliché « site de serveur Minecraft »</li></ul>
      <div class="minis"><i style="background:#1d2e29"></i><i style="background:#32613d"></i><i style="background:#63c3f9"></i><i style="background:#F60204"></i><i style="background:#eef3e6"></i></div>
    </div>
    <div>
      <div class="mock mC"><div class="g"></div><h5>FUZE III</h5><p class="hud">XYZ: 2012 / 64 / 5522760<br>Biome: idées débiles<br>♥♥♥♥♥♥♥♥♥♥</p><img class="k" src="{src['top'][0]['file']}" alt=""><img class="d" src="{S('peluche-didier-blockling-1')}" alt=""></div>
      <div class="refs"><img src="img/paladium_cover.png"><img src="{src['byYear'][7]['file']}"><img src="{S('fuze-didier-tome-7')}"><img src="{S('precommande-t-shirt-passe-reboot')}"></div>
    </div>
  </div>
</section>

<section>
  <div class="reco">
    <div><h3 style="color:#bdbab3">Ma recommandation</h3><h2>B comme base, A en accents.</h2></div>
    <div>
      <p>Le site doit servir à la fois les fans et les marques (contact pro via BlockMedia). La piste B donne le sérieux et colle au merch actuel ; on garde de A le chibi, Didier et le cartouche rouge en police Minecraft comme éléments vivants. C n'apporte que des clins d'œil (F3, grille).</p>
      <ol style="margin-top:18px"><li><b>Choisir la piste</b> (ou un mix).</li><li>Je fais la planche DA complète : typo, couleurs, composants, règles d'usage du chibi et de Didier.</li><li>Ensuite seulement : le site.</li></ol>
    </div>
  </div>
</section>

<footer>Sources : chaînes YouTube de Fuze (API, 25/11/2026), FuzeShop, sites Paladium, PokeIsland, SandBlock, BlockMedia. Visuels utilisés à titre de travail interne.</footer>
</div></body></html>"""

open(f"{R}/moodboard/index.html", "w").write(HTML)
print("ok", len(HTML))
