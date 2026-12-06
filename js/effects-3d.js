/**
 * iFix Green Solutions — 3D Visual Effects & Interactive Solar Configurator
 * Modular enhancement script paired with js/main.js and css/effects-3d.css.
 * Features optional Three.js WebGL 2x2 bifacial array with seamless CSS 3D fallback.
 */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarsePointer = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;

  function formatLkr(num) {
    return 'Rs. ' + Math.round(num).toLocaleString('en-US');
  }

  function showToast(message) {
    var toast = document.getElementById('ifixToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ifixToast';
      toast.className = 'ifix-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3400);
  }

  /* ── 1. Top Scroll Progress Bar & Scroll-Linked Hero Depth ── */
  function initScrollProgressAndDepth() {
    var bar = document.getElementById('scrollProgressBar');
    var hero = document.getElementById('top');
    var rafId = 0;

    function update() {
      rafId = 0;
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      var ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

      if (bar) {
        bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      if (hero && !reducedMotion) {
        var heroH = hero.offsetHeight || 640;
        var heroP = Math.min(Math.max(scrollTop / heroH, 0), 1);
        hero.style.setProperty('--scroll-p', heroP.toFixed(4));
      }
    }

    function schedule() {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
  }

  /* ── 2A. Optional Three.js 2x2 Bifacial Solar Array + Rising Golden Energy Stream ── */
  function initHeroThreeArray(hero) {
    if (reducedMotion || typeof window.THREE === 'undefined') return false;
    var mount = document.getElementById('heroThreeMount');
    var wrap = mount ? mount.parentElement : null;
    if (!mount || !wrap) return false;

    try {
      var THREE = window.THREE;
      var width = Math.max(wrap.clientWidth || 380, 260);
      var height = Math.max(wrap.clientHeight || 250, 220);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(5.1, 3.9, 6.7);
      camera.lookAt(0, 0.15, 0);

      var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      // Lighting (Solar Gold Sun + Emerald Underglow)
      scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      var sunLight = new THREE.DirectionalLight(0xf59e0b, 1.85);
      sunLight.position.set(6, 10, 5);
      scene.add(sunLight);

      var emeraldLight = new THREE.PointLight(0x10b981, 1.5, 22);
      emeraldLight.position.set(-4, -2, 4);
      scene.add(emeraldLight);

      // 2x2 Bifacial Solar Array Group
      var arrayGroup = new THREE.Group();
      scene.add(arrayGroup);

      var frameMat = new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 85 });
      var cellMat = new THREE.MeshPhongMaterial({
        color: 0x071d36,
        emissive: 0x04182b,
        specular: 0x4edea3,
        shininess: 115
      });
      var busbarMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
      var railMat = new THREE.MeshPhongMaterial({ color: 0x475569, shininess: 60 });

      function createPanel(xOffset, zOffset) {
        var panel = new THREE.Group();
        var pw = 2.08, ph = 0.08, pd = 1.32;
        panel.add(new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), frameMat));
        panel.add(new THREE.Mesh(new THREE.BoxGeometry(pw - 0.1, ph + 0.015, pd - 0.1), cellMat));

        for (var i = -2; i <= 2; i++) {
          var hLine = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.12, ph + 0.022, 0.012), busbarMat);
          hLine.position.z = i * 0.24;
          panel.add(hLine);
        }
        for (var j = -3; j <= 3; j++) {
          var vLine = new THREE.Mesh(new THREE.BoxGeometry(0.012, ph + 0.022, pd - 0.12), busbarMat);
          vLine.position.x = j * 0.28;
          panel.add(vLine);
        }
        panel.position.set(xOffset, 0, zOffset);
        return panel;
      }

      arrayGroup.add(createPanel(-1.1, -0.72));
      arrayGroup.add(createPanel(1.1, -0.72));
      arrayGroup.add(createPanel(-1.1, 0.72));
      arrayGroup.add(createPanel(1.1, 0.72));

      var railGeo = new THREE.BoxGeometry(4.5, 0.07, 0.08);
      var rail1 = new THREE.Mesh(railGeo, railMat);
      rail1.position.set(0, -0.09, -0.72);
      arrayGroup.add(rail1);
      var rail2 = new THREE.Mesh(railGeo, railMat);
      rail2.position.set(0, -0.09, 0.72);
      arrayGroup.add(rail2);

      arrayGroup.rotation.set(0.35, -0.35, 0.08);

      // Rising Golden Energy Stream Particles
      var pCount = 70;
      var pGeo = new THREE.BufferGeometry();
      var pPos = new Float32Array(pCount * 3);
      var pSpeeds = new Float32Array(pCount);
      for (var k = 0; k < pCount; k++) {
        pPos[k * 3] = (Math.random() - 0.5) * 4.4;
        pPos[k * 3 + 1] = Math.random() * 2.9 - 0.5;
        pPos[k * 3 + 2] = (Math.random() - 0.5) * 2.9;
        pSpeeds[k] = 0.012 + Math.random() * 0.018;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      var pMat = new THREE.PointsMaterial({ color: 0xffb95f, size: 0.095, transparent: true, opacity: 0.88 });
      scene.add(new THREE.Points(pGeo, pMat));

      var mouseX = 0, mouseY = 0;
      if (hero && !coarsePointer) {
        hero.addEventListener('pointermove', function (e) {
          var rect = hero.getBoundingClientRect();
          mouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.45;
          mouseY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.35;
        }, { passive: true });
        hero.addEventListener('pointerleave', function () {
          mouseX = 0;
          mouseY = 0;
        });
      }

      var isVisible = true;
      var rafId = 0;
      var t = 0;

      function resizeThree() {
        var nw = Math.max(wrap.clientWidth || 380, 260);
        var nh = Math.max(wrap.clientHeight || 250, 220);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }

      function tick() {
        if (!isVisible || document.hidden) {
          rafId = 0;
          return;
        }
        t += 0.016;
        arrayGroup.position.y = Math.sin(t * 1.4) * 0.13;
        arrayGroup.rotation.y += ((-0.35 + Math.sin(t * 0.6) * 0.06 + mouseX) - arrayGroup.rotation.y) * 0.08;
        arrayGroup.rotation.x += ((0.35 + mouseY * 0.6) - arrayGroup.rotation.x) * 0.08;

        var attr = pGeo.attributes.position;
        for (var m = 0; m < pCount; m++) {
          var py = attr.getY(m) + pSpeeds[m];
          if (py > 2.6) {
            py = -0.55;
            attr.setX(m, (Math.random() - 0.5) * 4.1);
            attr.setZ(m, (Math.random() - 0.5) * 2.7);
          }
          attr.setY(m, py);
        }
        attr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(tick);
      }

      if ('IntersectionObserver' in window && hero) {
        var threeObs = new IntersectionObserver(function (entries) {
          isVisible = entries[0] && entries[0].isIntersecting;
          if (isVisible && !rafId) rafId = window.requestAnimationFrame(tick);
        }, { threshold: 0.05 });
        threeObs.observe(hero);
      }

      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && isVisible && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      });

      window.addEventListener('resize', resizeThree, { passive: true });
      wrap.classList.add('has-threejs');
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
      return true;
    } catch (_err) {
      // Gracefully preserve CSS 3D bifacial fallback if WebGL is unavailable
      return false;
    }
  }

  /* ── 2B. Hero Solar Photon Particle Canvas & Interactive 3D Rig ── */
  function initHeroSolarScene() {
    var hero = document.getElementById('top');
    var canvas = document.getElementById('heroSolarCanvas');
    var rig = document.getElementById('heroSolarRig');
    var outputEl = document.getElementById('rigLiveOutput');

    initHeroThreeArray(hero);

    // Interactive 3D rig pointer tilt
    if (hero && rig && !reducedMotion && !coarsePointer) {
      var targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
      var rigRaf = 0;
      var rigHovered = false;

      function animateRig() {
        curRX += (targetRX - curRX) * 0.1;
        curRY += (targetRY - curRY) * 0.1;
        rig.style.transform = 'rotateX(' + curRX.toFixed(2) + 'deg) rotateY(' + curRY.toFixed(2) + 'deg)';
        if (Math.abs(targetRX - curRX) > 0.03 || Math.abs(targetRY - curRY) > 0.03 || rigHovered) {
          rigRaf = window.requestAnimationFrame(animateRig);
        } else {
          rigRaf = 0;
        }
      }

      hero.addEventListener('pointermove', function (e) {
        var rect = hero.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        var ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetRY = nx * 11;
        targetRX = -ny * 8.5;
        rigHovered = true;
        var rigRect = rig.getBoundingClientRect();
        var mx = ((e.clientX - rigRect.left) / Math.max(rigRect.width, 1)) * 100;
        var my = ((e.clientY - rigRect.top) / Math.max(rigRect.height, 1)) * 100;
        rig.style.setProperty('--rig-mx', mx.toFixed(1) + '%');
        rig.style.setProperty('--rig-my', my.toFixed(1) + '%');
        if (!rigRaf) rigRaf = window.requestAnimationFrame(animateRig);
      }, { passive: true });

      hero.addEventListener('pointerleave', function () {
        rigHovered = false;
        targetRX = 0;
        targetRY = 0;
        if (!rigRaf) rigRaf = window.requestAnimationFrame(animateRig);
      });
    }

    // Subtle simulated live solar telemetry shimmer
    if (outputEl && !reducedMotion) {
      var baseKw = 5.2;
      setInterval(function () {
        if (document.hidden) return;
        var delta = Math.sin(Date.now() / 2400) * 0.14;
        outputEl.textContent = (baseKw + delta).toFixed(2) + ' kW';
      }, 1800);
    }

    // Lightweight HTML5 Canvas solar photon field
    if (!canvas || !hero) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var particles = [];
    var pointer = { x: -999, y: -999, active: false };
    var width = 0, height = 0;
    var isVisible = true;
    var rafId = 0;

    function buildParticles() {
      var count = width < 760 ? 22 : 44;
      particles = [];
      for (var i = 0; i < count; i++) {
        var isGold = i % 3 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.44) * 0.42,
          vy: -(0.18 + Math.random() * 0.36),
          r: isGold ? 1.8 + Math.random() * 2.1 : 1.3 + Math.random() * 1.8,
          alpha: 0.24 + Math.random() * 0.52,
          color: isGold ? '255, 185, 95' : '78, 222, 163'
        });
      }
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 360);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reducedMotion) drawFrame(false);
    }

    function drawFrame(step) {
      ctx.clearRect(0, 0, width, height);
      var connectDist = width < 760 ? 86 : 114;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (step) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            var dx = pointer.x - p.x;
            var dy = pointer.y - p.y;
            var d2 = dx * dx + dy * dy;
            if (d2 > 25 && d2 < 24000) {
              p.x += dx * 0.0018;
              p.y += dy * 0.0018;
            }
          }

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ', ' + p.alpha + ')';
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var lx = p.x - q.x;
          var ly = p.y - q.y;
          var dist = Math.sqrt(lx * lx + ly * ly);
          if (dist < connectDist) {
            var lineAlpha = (1 - dist / connectDist) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(78, 222, 163, ' + lineAlpha.toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      if (!isVisible || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    if (!coarsePointer) {
      hero.addEventListener('pointermove', function (e) {
        var rect = hero.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        pointer.active = false;
      });
    }

    if ('IntersectionObserver' in window) {
      var heroObs = new IntersectionObserver(function (entries) {
        isVisible = entries[0] && entries[0].isIntersecting;
        if (isVisible && !rafId && !reducedMotion) {
          rafId = window.requestAnimationFrame(loop);
        }
      }, { threshold: 0.05 });
      heroObs.observe(hero);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && isVisible && !rafId && !reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  /* ── 3. 3D Perspective Tilt & Dynamic Glare Cards ── */
  function initTiltCards() {
    if (reducedMotion || coarsePointer) return;

    var selectors = [
      '#offers .card',
      '#services .card',
      '#products .card',
      '#projects .card',
      '#why-us .card'
    ];
    var cards = document.querySelectorAll(selectors.join(', '));
    var maxTilt = 7.5;

    cards.forEach(function (card) {
      card.classList.add('tilt-enabled');
      if (!card.querySelector('.tilt-glare')) {
        var glare = document.createElement('div');
        glare.className = 'tilt-glare';
        glare.setAttribute('aria-hidden', 'true');
        card.appendChild(glare);
      }

      var rafId = 0;
      var rx = 0, ry = 0, mx = 50, my = 50, px = 0, py = 0;

      function applyTilt() {
        rafId = 0;
        card.style.transform =
          'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-5px)';
        card.style.setProperty('--mx', mx.toFixed(1) + '%');
        card.style.setProperty('--my', my.toFixed(1) + '%');
        card.style.setProperty('--px', px.toFixed(1) + 'px');
        card.style.setProperty('--py', py.toFixed(1) + 'px');
      }

      card.addEventListener('pointerenter', function () {
        card.classList.add('is-tilting');
      });

      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / Math.max(rect.width, 1);
        var y = (e.clientY - rect.top) / Math.max(rect.height, 1);
        ry = (x - 0.5) * maxTilt * 2;
        rx = (0.5 - y) * maxTilt * 2;
        mx = x * 100;
        my = y * 100;
        px = (x - 0.5) * 8;
        py = (y - 0.5) * 8;
        if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
      }, { passive: true });

      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        card.style.transform = '';
        card.style.setProperty('--px', '0px');
        card.style.setProperty('--py', '0px');
      });
    });
  }

  /* ── 4. Interactive Solar Configurator & Live 24-Slot 3D Rooftop Grid ── */
  function initSolarConfigurator() {
    var slider = document.getElementById('billSlider');
    if (!slider) return;

    var billValueEl = document.getElementById('calcBillValue');
    var kwEl = document.getElementById('calcKw');
    var panelsSubEl = document.getElementById('calcPanelsSub');
    var savingsEl = document.getElementById('calcSavings');
    var savingsSubEl = document.getElementById('calcSavingsSub');
    var paybackEl = document.getElementById('calcPayback');
    var co2El = document.getElementById('calcCo2');
    var treesSubEl = document.getElementById('calcTreesSub');
    var hardwareEl = document.getElementById('calcHardwareNote');
    var roofGrid = document.getElementById('roofPanelGrid');
    var roofCountPill = document.getElementById('roofCountPill');
    var roofAreaText = document.getElementById('roofAreaText');
    var roofStage = document.getElementById('roof3dStage');
    var energyFlow = document.getElementById('energyFlow');
    var applyBtn = document.getElementById('calcApplyQuote');
    var waBtn = document.getElementById('calcWhatsAppQuote');

    var presets = document.querySelectorAll('.calc-preset');
    var sysBtns = document.querySelectorAll('.sys-btn');
    var viewBtns = document.querySelectorAll('.roof-view-btn');

    var MAX_SLOTS = 24;
    if (roofGrid && roofGrid.children.length !== MAX_SLOTS) {
      roofGrid.innerHTML = '';
      for (var s = 0; s < MAX_SLOTS; s++) {
        var slot = document.createElement('div');
        slot.className = 'roof-slot';
        slot.style.transitionDelay = ((s % 6) * 24) + 'ms';
        roofGrid.appendChild(slot);
      }
    }

    var state = {
      bill: parseInt(slider.value, 10) || 35000,
      type: 'hybrid',
      lastSummary: ''
    };

    var SYSTEM_SIZES = [3, 5, 6, 8, 10, 12, 15, 20];
    var SYSTEM_PROFILES = {
      'on-grid': {
        label: 'On-Grid',
        offset: 0.88,
        costPerKw: 225000,
        batteryNote: function () { return 'Grid-tied CEB/LECO Net Metering (no battery required)'; },
        flowActive: ['solar', 'inverter', 'home']
      },
      'hybrid': {
        label: 'Hybrid (Solar + Battery)',
        offset: 0.92,
        costPerKw: 315000,
        batteryNote: function (kw) {
          var kwh = kw <= 3 ? 5 : kw <= 6 ? 10 : kw <= 10 ? 16 : kw <= 15 ? 20 : 30;
          return 'Sunways ' + kw + ' kW Hybrid Inverter + ' + kwh + ' kWh LiFePO4 Battery';
        },
        flowActive: ['solar', 'inverter', 'battery', 'home']
      },
      'off-grid': {
        label: 'Off-Grid Standalone',
        offset: 0.96,
        costPerKw: 355000,
        batteryNote: function (kw) {
          var kwh = kw <= 3 ? 10 : kw <= 6 ? 15 : kw <= 10 ? 20 : 30;
          return 'Standalone Inverter + ' + kwh + ' kWh Heavy-Duty LiFePO4 Bank';
        },
        flowActive: ['solar', 'inverter', 'battery', 'home']
      }
    };

    function computeSizing(bill, type) {
      var effectiveRate = bill <= 20000 ? 48 : bill <= 50000 ? 60 : bill <= 90000 ? 68 : 74;
      var monthlyUnits = bill / effectiveRate;
      var rawKw = monthlyUnits / 125;
      var kw = SYSTEM_SIZES[SYSTEM_SIZES.length - 1];
      for (var i = 0; i < SYSTEM_SIZES.length; i++) {
        if (SYSTEM_SIZES[i] >= rawKw) {
          kw = SYSTEM_SIZES[i];
          break;
        }
      }
      var panelWatts = 650;
      var panels = Math.max(4, Math.ceil((kw * 1000) / panelWatts));
      var profile = SYSTEM_PROFILES[type] || SYSTEM_PROFILES.hybrid;
      var monthlySavings = Math.round((bill * profile.offset) / 100) * 100;
      var estCost = kw * profile.costPerKw;
      var paybackYears = Math.max(2.6, Math.min(7.5, estCost / (monthlySavings * 12)));
      var annualUnits = kw * 125 * 12;
      var co2Tons = annualUnits * 0.00071;
      var trees = Math.round(co2Tons * 45);
      var roofSqFt = Math.round(panels * 30.5);

      return {
        kw: kw,
        panels: panels,
        monthlySavings: monthlySavings,
        offsetPct: Math.round(profile.offset * 100),
        paybackYears: paybackYears,
        co2Tons: co2Tons,
        trees: trees,
        roofSqFt: roofSqFt,
        profile: profile
      };
    }

    function syncRoofPanels(panelCount) {
      if (!roofGrid) return;
      var activeCount = Math.min(panelCount, MAX_SLOTS);
      var slots = roofGrid.children;
      for (var i = 0; i < slots.length; i++) {
        slots[i].classList.toggle('active', i < activeCount);
      }
      if (roofCountPill) {
        roofCountPill.textContent = panelCount + ' × 650W Panels' + (panelCount > MAX_SLOTS ? ' (scaled 24-slot view)' : '');
      }
    }

    function updateEnergyFlow(activeList) {
      if (!energyFlow) return;
      energyFlow.querySelectorAll('.flow-node').forEach(function (node) {
        var key = node.getAttribute('data-node');
        var isOn = activeList.indexOf(key) !== -1;
        node.classList.toggle('active', isOn);
        node.classList.toggle('inactive', !isOn);
      });
    }

    function render() {
      var min = parseInt(slider.min, 10) || 10000;
      var max = parseInt(slider.max, 10) || 150000;
      var pct = ((state.bill - min) / (max - min)) * 100;
      slider.style.setProperty('--slider-pct', pct.toFixed(1) + '%');

      var res = computeSizing(state.bill, state.type);

      if (billValueEl) {
        billValueEl.innerHTML = formatLkr(state.bill) + ' <small>/ month</small>';
      }
      if (kwEl) kwEl.textContent = res.kw.toFixed(1) + ' kW';
      if (panelsSubEl) panelsSubEl.textContent = res.panels + ' × 650W N-Type Bifacial Panels';
      if (savingsEl) savingsEl.textContent = formatLkr(res.monthlySavings);
      if (savingsSubEl) savingsSubEl.textContent = '~' + res.offsetPct + '% estimated monthly offset';
      if (paybackEl) paybackEl.textContent = res.paybackYears.toFixed(1) + ' yrs';
      if (co2El) co2El.textContent = res.co2Tons.toFixed(1) + ' t/yr';
      if (treesSubEl) treesSubEl.textContent = '≈ ' + res.trees + ' trees planted / year';
      if (hardwareEl) {
        hardwareEl.innerHTML = '<span>⚡</span><span><strong>Recommended Kit:</strong> ' + res.profile.batteryNote(res.kw) + '</span>';
      }
      if (roofAreaText) {
        roofAreaText.innerHTML = 'Est. roof footprint: <strong>~' + res.roofSqFt + ' sq.ft</strong> · <strong>' + res.profile.label + '</strong>';
      }

      syncRoofPanels(res.panels);
      updateEnergyFlow(res.profile.flowActive);

      presets.forEach(function (btn) {
        btn.classList.toggle('active', parseInt(btn.dataset.bill, 10) === state.bill);
      });
      sysBtns.forEach(function (btn) {
        var active = btn.dataset.sys === state.type;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });

      state.lastSummary =
        'Solar Configurator Estimate: Monthly CEB/LECO bill ' + formatLkr(state.bill) +
        ' | System: ' + res.kw + ' kW ' + res.profile.label +
        ' (' + res.panels + ' × 650W Bifacial Panels, ~' + res.roofSqFt + ' sq.ft)' +
        ' | Est. Monthly Savings: ' + formatLkr(res.monthlySavings) +
        '. Please arrange a free site survey.';

      if (waBtn) {
        waBtn.href = 'https://wa.me/94706511656?text=' + encodeURIComponent('Hello iFix Green Solutions!\n\n' + state.lastSummary);
      }
    }

    slider.addEventListener('input', function () {
      state.bill = parseInt(slider.value, 10) || 35000;
      render();
    });

    presets.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = parseInt(btn.dataset.bill, 10);
        if (!isNaN(val)) {
          state.bill = val;
          slider.value = String(val);
          render();
        }
      });
    });

    sysBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.type = btn.dataset.sys || 'hybrid';
        render();
      });
    });

    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.dataset.view;
        viewBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (roofStage) {
          roofStage.classList.toggle('top-view', mode === 'top');
        }
      });
    });

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var msgField = document.getElementById('f-msg');
        var contactSec = document.getElementById('contact');
        if (msgField) {
          msgField.value = state.lastSummary;
        }
        if (contactSec) {
          contactSec.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        showToast('System estimate added to your inquiry form!');
        setTimeout(function () {
          var nameField = document.getElementById('f-name');
          if (nameField) nameField.focus({ preventScroll: true });
        }, 450);
      });
    }

    render();
  }

  /* ── 5. Staggered Grid Reveals & Interactive Growth Chart Tooltips ── */
  function initStaggerAndChart() {
    if (!reducedMotion) {
      document.querySelectorAll('.grid, .timeline').forEach(function (container) {
        var items = container.querySelectorAll(':scope > .reveal');
        items.forEach(function (el, idx) {
          var delay = Math.min((idx % 4) * 65, 220);
          el.style.transitionDelay = delay + 'ms';
        });
      });
    }

    var chartNotes = {
      '2020': '2020 · Early Islandwide Rollout',
      '2021': '2021 · 45+ Projects Delivered',
      '2022': '2022 · 92 Projects · 1.5 MW Grid',
      '2023': '2023 · Commercial Expansion',
      '2024': '2024 · Multi-Branch Network',
      '2025': '2025 · Record Hybrid Adoption',
      '2026': '2026 · 366+ Projects · 4.9+ MW'
    };
    document.querySelectorAll('#growthChart .bar').forEach(function (bar) {
      var year = bar.getAttribute('data-year');
      if (!year || bar.querySelector('.bar-tip')) return;
      var tip = document.createElement('span');
      tip.className = 'bar-tip';
      tip.textContent = chartNotes[year] || year;
      bar.appendChild(tip);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScrollProgressAndDepth();
    initHeroSolarScene();
    initTiltCards();
    initSolarConfigurator();
    initStaggerAndChart();
  });
})();
