// A scripted visit with a moving cursor, for screen recordings. Runs on the render clock.
const ease = (t) => t * t * (3 - 2 * t), $ = (s) => document.querySelector(s);

export function playDemo(app, done) {
  const { dir, tags } = app, cur = $('#cursor'), at = { x: innerWidth * 0.62, y: innerHeight * 0.86 }; let ping = 0, i = 0, t = 0, on = false, S;
  const show = () => { cur.style.transform = `translate(${at.x}px,${at.y}px)`; cur.style.setProperty('--ping', ping.toFixed(3)); };
  const mid = (s, fx = 0.5, fy = 0.5) => () => { const r = $(s).getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
  const move = (d, to, tick) => ({ d, start() { this.a = [at.x, at.y]; this.b = to(); }, tick(k) { const e = ease(k); at.x = this.a[0] + (this.b[0] - this.a[0]) * e; at.y = this.a[1] + (this.b[1] - this.a[1]) * e; tick?.(e); } });
  const wait = (d) => ({ d }), hit = (fn) => ({ d: 0.12, start() { ping = 1; fn(); } }), fly = () => ({ d: 9, until: () => !dir.flight });
  const tower = (y) => () => { const v = app.stage.camera.position.clone().set(0, y, 0).project(app.stage.camera); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; };
  // hold and turn the view inside the card
  const pan = (d, dx, dy = 0) => ({ ...move(d, () => [at.x + dx * innerWidth, at.y + dy * innerHeight]), start() { this.a = [at.x, at.y]; this.b = [at.x + dx * innerWidth, at.y + dy * innerHeight]; this.p = [...this.a]; if (dir.pano) dir.pano.held = true; }, tick(k) { const e = ease(k); at.x = this.a[0] + (this.b[0] - this.a[0]) * e; at.y = this.a[1] + (this.b[1] - this.a[1]) * e; dir.drag((at.x - this.p[0]) * 1.5, at.y - this.p[1]); this.p = [at.x, at.y]; if (k >= 1 && dir.pano) dir.pano.held = false; } });
  const room = (n, ...pans) => [move(0.55, () => [tags[n].x, tags[n].y]), { d: 0.5, start() { app.peek(n); } }, hit(() => app.openRoom(n)), move(0.5, mid('#frame', pans[0][1] < 0 ? 0.7 : 0.3, 0.6)), ...pans.map((p) => pan(...p)), wait(0.25), { ...move(0.45, mid('#shut')) }, hit(() => app.closeRoom()), wait(0.65)];
  const slide = (d, from, to) => ({ d, tick(k) { app.setHour(from + (to - from) * ease(k)); const r = app.hour.getBoundingClientRect(), f = (Number(app.hour.value) - 12) / 9; at.x = r.left + 9 + (r.width - 18) * f; at.y = r.top + r.height / 2; } });
  const h0 = 18.65, onto = move(0.5, () => { const r = app.hour.getBoundingClientRect(); return [r.left + 9 + (r.width - 18) * ((Number(app.hour.value) - 12) / 9), r.top + r.height / 2]; });
  S = [{ d: 9, start() { app.setHour(h0); if (app.isOpen()) app.closeRoom(); dir.go('exterior'); }, until: () => !dir.flight && !app.isOpen() }, wait(0.3), move(1.1, tower(-26), () => app.hover(at.x, at.y)), move(0.7, tower(3.5), () => app.hover(at.x, at.y)), wait(0.7), hit(app.enter), move(1.2, () => [innerWidth * 0.3, innerHeight * 0.7]), fly(), wait(0.35),
    ...room(0, [1.9, -0.30]), onto, slide(1.5, h0, 14.6), wait(0.45), slide(1.3, 14.6, h0), ...room(3, [1.8, 0.26]), ...room(4, [1.7, -0.22]), ...room(2, [1.6, 0.2]), move(0.55, mid('#tabs button')), hit(() => dir.go('exterior')), fly(), wait(0.9)];
  show();
  return (dt) => {
    ping = Math.max(0, ping - dt * 2.6); t += dt; const s = S[i]; if (!s) return done(); if (!on) { on = true; s.start?.(); } const k = Math.min(1, t / s.d); s.tick?.(k); show(); if (k >= 1 || (s.until && t > 0.1 && s.until())) { i++; t = 0; on = false; }
  };
}
