// Axis-separated AABB collision helpers.

export function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pointIn(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function circleRect(cx, cy, cr, r) {
  const nx = Math.max(r.x, Math.min(cx, r.x + r.w));
  const ny = Math.max(r.y, Math.min(cy, r.y + r.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= cr * cr;
}

export function resolveX(p, dx, platforms) {
  if (dx === 0) return;
  for (const plat of platforms) {
    if (p.x < plat.x + plat.w && p.x + p.w > plat.x && p.y < plat.y + plat.h && p.y + p.h > plat.y) {
      if (dx > 0) p.x = plat.x - p.w;
      else p.x = plat.x + plat.w;
      p.vx = 0;
    }
  }
}

// Moves the player along Y and resolves against platforms.
// Returns { landed, bonked, landedOn, fallSpeed }.
export function resolveY(p, dy, platforms) {
  let landed = false;
  let bonked = false;
  let landedOn = null;
  const fallSpeed = p.vy;
  if (dy === 0) return { landed, bonked, landedOn, fallSpeed };
  if (dy > 0) {
    let bestY = Infinity;
    for (const plat of platforms) {
      if (p.x < plat.x + plat.w && p.x + p.w > plat.x && p.y < plat.y + plat.h && p.y + p.h > plat.y) {
        if (plat.y < bestY) { bestY = plat.y; landedOn = plat; }
      }
    }
    if (landedOn) {
      p.y = landedOn.y - p.h;
      p.vy = 0;
      p.onGround = true;
      p.groundId = landedOn.id;
      landed = true;
    }
  } else {
    let bestBottom = -Infinity;
    for (const plat of platforms) {
      if (p.x < plat.x + plat.w && p.x + p.w > plat.x && p.y < plat.y + plat.h && p.y + p.h > plat.y) {
        if (plat.y + plat.h > bestBottom) { bestBottom = plat.y + plat.h; bonked = true; }
      }
    }
    if (bonked) {
      p.y = bestBottom;
      p.vy = 0;
    }
  }
  return { landed, bonked, landedOn, fallSpeed };
}
