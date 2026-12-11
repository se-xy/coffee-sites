/* Lassú — front-end behaviour.
   Everything reads from the blocks on the page, so editors can change text, steps and hours
   in the Site Editor and the motion follows. Without JS (or with reduced motion) the page is
   fully readable: html.ls-motion is only added when the animation libraries are present. */
(function () {
	'use strict';
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var toMin = function (s) { var m = /(\d{1,2})[:.](\d{2})/.exec(s); return m ? (+m[1]) * 60 + (+m[2]) : null; };

	/* Opening hours: highlight today and show a live status, read from the hours block. */
	function hours() {
		var rows = $$('.ls-hours p');
		if (rows.length < 7) { return; }
		var now = new Date(), dow = (now.getDay() + 6) % 7, mins = now.getHours() * 60 + now.getMinutes();
		var parse = function (p) { var t = p.textContent.split(/[–-]/); return t.length === 2 ? [toMin(t[0]), toMin(t[1])] : null; };
		rows[dow].classList.add('is-today');
		var status = $('.ls-visit__status');
		if (!status) { return; }
		var today = parse(rows[dow]);
		if (today && mins >= today[0] && mins < today[1]) {
			status.textContent = 'Open now · until ' + rows[dow].textContent.split(/[–-]/)[1].trim();
			status.classList.add('is-open');
			return;
		}
		for (var i = 0; i < 7; i++) {
			var d = (dow + i) % 7, h = parse(rows[d]);
			if (!h) { continue; }
			if (i === 0 && mins >= h[0]) { continue; }
			var name = i === 0 ? 'today' : i === 1 ? 'tomorrow' : rows[d].querySelector('span').textContent;
			status.textContent = 'Closed now · opens ' + name + ' at ' + rows[d].textContent.split(/[–-]/)[0].replace(/^\D+/, '').trim();
			status.classList.add('is-closed');
			return;
		}
	}

	/* Wrap each word (or letter) of an element in spans without losing <em>, <br> or links. */
	function split(el, mode) {
		var out = [];
		(function walk(node) {
			Array.prototype.slice.call(node.childNodes).forEach(function (n) {
				if (n.nodeType === 3) {
					var frag = document.createDocumentFragment();
					var parts = mode === 'chars' ? n.textContent.split('') : n.textContent.split(/(\s+)/);
					parts.forEach(function (p) {
						if (!p) { return; }
						if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
						var s = document.createElement('span');
						if (mode === 'mask') {
							s.className = 'wm';
							var i = document.createElement('span'); i.className = 'wi'; i.textContent = p; s.appendChild(i); out.push(i);
						} else {
							s.className = mode === 'chars' ? 'c' : 'w'; s.textContent = p; out.push(s);
						}
						frag.appendChild(s);
					});
					n.parentNode.replaceChild(frag, n);
				} else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
			});
		})(el);
		return out;
	}

	function init() {
		hours();
		var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || !window.gsap || !window.ScrollTrigger) { return; }
		var gsap = window.gsap, ST = window.ScrollTrigger;
		gsap.registerPlugin(ST);
		document.documentElement.classList.add('ls-motion');

		var lenis = null;
		if (window.Lenis) {
			lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -80 } });
			window.lassuLenis = lenis;
			lenis.on('scroll', ST.update);
			gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
			gsap.ticker.lagSmoothing(0);
		}

		/* Header hides on the way down, returns on the way up. */
		var header = $('.ls-site-header'), lastY = 0;
		ST.create({ start: 0, end: 'max', onUpdate: function (s) {
			var y = s.scroll();
			if (header) { header.classList.toggle('is-hidden', y > 300 && y > lastY && !document.body.classList.contains('ls-pinned-top')); }
			lastY = y;
		} });

		/* Hero: full-bleed photograph settles into a window. */
		var hero = $('.ls-hero');
		if (hero) {
			var media = $('.ls-hero__media', hero), img = $('img', media);
			var win = getComputedStyle(hero).getPropertyValue('--win').trim() || 'inset(31% 17% 12% 17% round 28px)';
			var full = 'inset(0% 0% 0% 0% round 0px)';
			var over = $('.ls-hero__over', hero), overLines = over ? split(over, 'mask') : [];
			var word = $('.ls-hero__word', hero), wordChars = word ? split(word, 'chars') : [];
			gsap.set(media, { clipPath: full, '--shade': 1 });
			gsap.set(wordChars, { yPercent: 40, opacity: 0 });
			gsap.set('.ls-hero__foot > *', { opacity: 0, y: 16 });
			gsap.timeline({ defaults: { ease: 'power3.out' } })
				.from(img, { scale: 1.18, duration: 2.2, ease: 'power2.out' }, 0)
				.from(overLines, { yPercent: 110, stagger: 0.06, duration: 1.1 }, 0.25)
				.from('.ls-header', { y: -90, opacity: 0, duration: 0.9 }, 0.5);
			gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=130%', scrub: 0.6, pin: true } })
				.fromTo(overLines, { yPercent: 0 }, { yPercent: -110, stagger: 0.02, duration: 0.25, ease: 'power2.in', immediateRender: false }, 0)
				.to(media, { '--shade': 0, duration: 0.3 }, 0)
				.fromTo(media, { clipPath: full }, { clipPath: win, duration: 1, ease: 'power2.inOut', immediateRender: false }, 0.05)
				.fromTo(img, { scale: 1 }, { scale: 1.08, duration: 1, ease: 'none', immediateRender: false }, 0.05)
				.to(wordChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.45, ease: 'power3.out' }, 0.45)
				.to('.ls-hero__foot > *', { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }, 0.75)
				.to({}, { duration: 0.2 });
		}

		/* Manifesto: words fill in as you read. */
		$$('.ls-fill').forEach(function (el) {
			var w = split(el, 'words');
			gsap.fromTo(w, { opacity: 0.13 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true } });
		});

		/* Section headings rise word by word. */
		$$('.ls-big').forEach(function (h) {
			if (h.closest('.ls-hero')) { return; }
			h.classList.add('ls-reveal-words');
			var w = split(h, 'mask');
			gsap.from(w, { yPercent: 115, stagger: 0.05, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
		});

		/* Parallax photographs. */
		$$('.ls-parallax img').forEach(function (im) {
			gsap.fromTo(im, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
		});

		/* Brew clock: steps are read from the text "m:ss · N g" in each step. */
		var brew = $('.ls-brew');
		if (brew) {
			var steps = $$('.ls-step', brew).map(function (s) {
				var meta = ($('.ls-step__meta', s) || s).textContent;
				var g = /(\d+(?:[.,]\d+)?)\s*g/.exec(meta);
				return { el: s, t: (function () { var m = /(\d+):(\d{2})/.exec(meta); return m ? (+m[1]) * 60 + (+m[2]) : 0; })(), g: g ? parseFloat(g[1].replace(',', '.')) : 0 };
			});
			var pics = $$('.ls-brew__pics figure', brew);
			var timeEl = $('.ls-scale__time', brew), gramEl = $('.ls-scale__grams', brew), scale = $('.ls-scale', brew);
			var total = steps.length ? steps[steps.length - 1].t : 210;
			var cur = -1, z = 1;
			var fmt = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
			var grams = function (t) {
				var i = 0;
				while (i < steps.length - 1 && t >= steps[i + 1].t) { i++; }
				var prev = i ? steps[i - 1].g : 0, next = steps[i + 1] ? steps[i + 1].t : total + 1;
				var dur = Math.max(1, Math.min(18, next - steps[i].t));
				return prev + (steps[i].g - prev) * Math.min(1, (t - steps[i].t) / dur);
			};
			var show = function (k) {
				if (k === cur) { return; }
				var dir = k > cur ? 1 : -1;
				steps.forEach(function (s, i) { s.el.classList.toggle('is-on', i === k); });
				var pic = pics[Math.min(k, pics.length - 1)], old = pics[Math.min(Math.max(cur, 0), pics.length - 1)];
				if (pic && pic !== old) {
					z += 1; pic.style.zIndex = z;
					gsap.fromTo(pic, { yPercent: 100 * dir, scale: 1.12 }, { yPercent: 0, scale: 1, duration: 1, ease: 'power3.inOut', overwrite: true });
					if (old) { gsap.to(old, { yPercent: -30 * dir, duration: 1, ease: 'power3.inOut', overwrite: true }); }
				}
				cur = k;
			};
			pics.forEach(function (p, i) { p.style.zIndex = i ? 0 : 1; if (i) { gsap.set(p, { yPercent: 104 }); } });
			show(0);
			ST.create({
				trigger: brew, start: 'top top', end: '+=' + Math.max(260, steps.length * 75) + '%', pin: true, scrub: true,
				onUpdate: function (s) {
					var t = Math.min(total, (s.progress / 0.92) * total);
					timeEl.textContent = fmt(t);
					gramEl.textContent = grams(t).toFixed(1) + ' g';
					scale.style.setProperty('--p', (t / total).toFixed(3));
					var k = 0;
					for (var i = 0; i < steps.length; i++) { if (t >= steps[i].t) { k = i; } }
					show(k);
				}
			});
		}

		/* Drift: two rows slide in opposite directions. */
		var drift = $('.ls-drift');
		if (drift) {
			var a = $('.ls-drift__row--a', drift), b = $('.ls-drift__row--b', drift);
			var dist = function (r) { return Math.max(0, r.scrollWidth - window.innerWidth); };
			var dt = { trigger: drift, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true };
			if (a) { gsap.fromTo(a, { x: 0 }, { x: function () { return -dist(a) * 0.8; }, ease: 'none', scrollTrigger: dt }); }
			if (b) { gsap.fromTo(b, { x: function () { return -dist(b) * 0.8; } }, { x: 0, ease: 'none', scrollTrigger: Object.assign({}, dt) }); }
		}

		/* Cards and menu items arrive in a gentle stagger. */
		$$('.ls-journal-grid .wp-block-post-template, .ls-menu__cols').forEach(function (g) {
			gsap.from(g.children, { y: 36, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 85%' } });
		});

		/* Footer word: letters rise as the page ends. */
		$$('.ls-foot-word').forEach(function (f) {
			var c = split(f, 'chars');
			gsap.from(c, { yPercent: 60, opacity: 0, stagger: 0.06, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 96%' } });
		});

		window.addEventListener('load', function () { ST.refresh(); });
		if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { ST.refresh(); }); }
	}

	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
