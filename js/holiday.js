// Holiday effects for dentwistle.online
// Snow falls through December. On Jan 1 it switches to a New Year theme
// (gold confetti + firework bursts) through Jan 7, then turns off.
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var now = new Date();
  var month = now.getMonth(); // 0 = January
  var day = now.getDate();

  var mode = null;
  if (month === 11) mode = 'snow';                 // December
  else if (month === 0 && day <= 7) mode = 'newyear'; // Jan 1-7
  if (!mode) return;

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var W, H, parts = [];
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function rand(a, b) { return a + Math.random() * (b - a); }

  if (mode === 'snow') {
    for (var i = 0; i < 120; i++) {
      parts.push({
        x: rand(0, window.innerWidth), y: rand(0, window.innerHeight),
        r: rand(1.5, 4.5), s: rand(0.4, 1.4), drift: rand(-0.4, 0.4),
        sway: rand(0, Math.PI * 2), swaySpeed: rand(0.005, 0.02), o: rand(0.5, 1)
      });
    }
  } else {
    var colors = ['#ffd166', '#f4d35e', '#ef8354', '#ffffff', '#e63946'];
    for (var j = 0; j < 90; j++) {
      parts.push({
        x: rand(0, window.innerWidth), y: rand(-window.innerHeight, 0),
        w: rand(5, 9), h: rand(8, 14), s: rand(1, 2.6), drift: rand(-0.6, 0.6),
        rot: rand(0, Math.PI * 2), rotSpeed: rand(-0.05, 0.05),
        color: colors[j % colors.length]
      });
    }
  }

  // Occasional firework bursts for the New Year theme.
  var bursts = [];
  function burst() {
    var x = rand(W * 0.15, W * 0.85), y = rand(H * 0.1, H * 0.4);
    var color = ['#ffd166', '#ef8354', '#ffffff', '#e63946'][Math.floor(Math.random() * 4)];
    for (var k = 0; k < 40; k++) {
      var a = rand(0, Math.PI * 2), sp = rand(0.8, 3.2);
      bursts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color: color });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    if (mode === 'snow') {
      ctx.fillStyle = '#ffffff';
      parts.forEach(function (p) {
        p.sway += p.swaySpeed;
        p.y += p.s;
        p.x += p.drift + Math.sin(p.sway) * 0.4;
        if (p.y > H + 5) { p.y = -5; p.x = rand(0, W); }
        if (p.x > W + 5) p.x = -5;
        if (p.x < -5) p.x = W + 5;
        ctx.globalAlpha = p.o;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    } else {
      parts.forEach(function (p) {
        p.y += p.s;
        p.x += p.drift;
        p.rot += p.rotSpeed;
        if (p.y > H + 20) { p.y = -20; p.x = rand(0, W); }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (Math.random() < 0.02) burst();
      bursts = bursts.filter(function (b) { return b.life > 0; });
      bursts.forEach(function (b) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.03;
        b.life -= 0.015;
        ctx.globalAlpha = Math.max(b.life, 0);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  tick();
})();
