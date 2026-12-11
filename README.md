# Three coffee shops, three ways

Three concept websites for coffee shops, built from the same brief.

**Live:** https://se-xy.github.io/coffee-sites/

| Site | What it is | Built with |
|---|---|---|
| [Mlima](https://se-xy.github.io/coffee-sites/mlima/) | A Nairobi roastery. The page "roasts" as you scroll: cherry red → green bean → roast → espresso. | Hand-coded HTML/CSS, GSAP + ScrollTrigger, Lenis |
| [Lassú](https://se-xy.github.io/coffee-sites/lassu/) | A slow pour-over bar in the Buda hills. A pinned brew clock counts 0:00 → 3:30 on a dot-matrix scale. | WordPress block theme (theme.json, templates, patterns), GSAP, Lenis |
| [Köd](https://se-xy.github.io/coffee-sites/kod/) | A Budapest specialty coffee shop. A temperature scroll story follows a cherry from 24°C on the farm to 93°C in the cup. | Hand-coded HTML/CSS/JavaScript, self-contained single file |

## Lassú is a real WordPress theme

The `lassu/` folder here is a static snapshot of the theme's home page, because GitHub Pages can't run WordPress. To use the theme itself:

1. Download [`downloads/lassu-wordpress-theme.zip`](downloads/lassu-wordpress-theme.zip).
2. In WordPress: **Appearance → Themes → Add New → Upload Theme**, then **Activate**.
3. **Settings → Reading:** use a static front page and choose a "Journal" page for posts.
4. Optional: **Tools → Import → WordPress** with [`downloads/lassu-demo-content.xml`](downloads/lassu-demo-content.xml) for three sample posts.

Edit everything in **Appearance → Editor**. If you change a brew step's "0:45 · 150 g" line, the scale follows it. If you change the opening hours, the open/closed badge follows them.

## Notes

- Fonts and scripts are self-hosted, so none of the sites sends visitors' data to Google or a CDN.
- All three sites switch their animation off for visitors who prefer reduced motion.
- The names, addresses, menus and prices are sample content.
- Mlima and Lassú photographs are from [Pexels](https://www.pexels.com/license/); Köd uses generated demo imagery. Replace them with your own before selling or redistributing the theme.
- GSAP is under the [GreenSock Standard License](https://gsap.com/standard-license), and Lenis is MIT-licensed.
