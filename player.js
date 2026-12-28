// Runner state + movement. Pure logic: no rendering or DOM here.

import { PHYS, clamp, approach } from './config.js';
import { resolveX, resolveY } from './physics.js';

export function createPlayer() {
  return {
    x: 0, y: 0, w: PHYS.playerW, h: PHYS.playerH,
    vx: 0, vy: 0,
    facing: 1,
    onGround: false, coyote: 0, jumpBuffer: 0, jumpCutDone: true,
    groundId: null,
    climbing: false, climbId: null, climbPhase: 0,
    dead: false, respawnTimer: 0,
    runPhase: 0, squash: 0, landTimer: 0, stepTimer: 0,
    action: null, actionTimer: 0,
    revealPose: 0,
    stepEventId: 0,
  };
}

// feet coordinates -> top-left AABB
export function placePlayer(p, feetX, feetY) {
  p.x = feetX - p.w / 2;
  p.y = feetY - p.h;
  p.vx = 0;
  p.vy = 0;
  p.onGround = false;
  p.groundId = null;
  p.coyote = 0;
  p.jumpBuffer = 0;
  p.jumpCutDone = true;
  p.climbing = false;
  p.climbId = null;
  p.dead = false;
  p.respawnTimer = 0;
  p.action = null;
  p.actionTimer = 0;
  p.revealPose = 0;
  p.landTimer = 0;
  p.squash = 0;
  p.stepTimer = 0;
}

export function playerCenter(p) {
  return { x: p.x + p.w / 2, y: p.y + p.h / 2 };
}

function ladderOverlap(p, l) {
  return p.x + p.w > l.x - 6 && p.x < l.x + l.w + 6 && p.y + p.h > l.y - 2 && p.y < l.y + l.h + 4;
}

function findLadder(p, ladders) {
  for (const l of ladders) if (ladderOverlap(p, l)) return l;
  return null;
}

// ctx: { platforms, ladders, minX, maxX, events }
// events: { jump(), land(speed), step(), climbStart(ladder) }
export function stepPlayer(p, input, ctx, dt) {
  const { platforms, ladders = [], events = {} } = ctx;
  p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  p.coyote = Math.max(0, p.coyote - dt);
  p.landTimer = Math.max(0, p.landTimer - dt);
  p.squash = Math.max(0, p.squash - dt * 5.5);
  if (p.revealPose > 0) p.revealPose = Math.max(0, p.revealPose - dt);
  if (p.actionTimer > 0) {
    p.actionTimer -= dt;
    if (p.actionTimer <= 0) {
      p.action = null;
      p.actionTimer = 0;
    }
  }
  if (p.dead) return;

  const locked = !!p.action && p.action !== 'collect';
  // Consume jump edges even while locked so they don't fire later.
  const jumpPressed = input.consume('jump');
  if (!locked) {
    if (jumpPressed) p.jumpBuffer = PHYS.jumpBuffer;
    p.coyote = Math.max(p.coyote, 0);
  } else {
    p.jumpBuffer = 0;
  }
  const left = !locked && input.isDown('left');
  const right = !locked && input.isDown('right');
  const up = !locked && input.isDown('up');
  const down = !locked && input.isDown('down');
  const jumpHeld = !locked && input.isDown('jump');
  const dir = (right ? 1 : 0) - (left ? 1 : 0);

  // ---------------------------------------------------------------- ladders
  const ladderHere = findLadder(p, ladders);
  if (!p.climbing) {
    if (ladderHere && !locked && !p.action && (up || down)) {
      p.climbing = true;
      p.climbId = ladderHere.id;
      p.vx = 0;
      p.vy = 0;
      p.jumpBuffer = 0;
      p.onGround = false;
      p.groundId = null;
      p.coyote = 0;
      events.climbStart && events.climbStart(ladderHere);
    }
  } else {
    const l = ladders.find((x) => x.id === p.climbId) || ladderHere;
    if (!l) {
      p.climbing = false;
      p.climbId = null;
    } else if (locked) {
      p.climbing = false;
      p.climbId = null;
    } else if (jumpPressed) {
      // leap off the ladder
      p.climbing = false;
      p.climbId = null;
      p.jumpBuffer = 0;
      p.vy = PHYS.jumpVel * 0.86;
      p.vx = dir ? dir * PHYS.runSpeed * 0.9 : -p.facing * 90;
      if (dir) p.facing = dir;
      p.jumpCutDone = false;
      p.coyote = 0;
      events.jump && events.jump();
    }
  }

  if (p.climbing) {
    const l = ladders.find((x) => x.id === p.climbId);
    if (!l) {
      p.climbing = false;
    } else {
      const tx = l.x + l.w / 2 - p.w / 2;
      p.x += (tx - p.x) * Math.min(1, dt * 14);
      const vdir = (down ? 1 : 0) - (up ? 1 : 0);
      p.vy = vdir * PHYS.climbSpeed;
      p.vx = 0;
      p.y += p.vy * dt;
      const minY = l.y + 6 - p.h;
      const maxY = l.y + l.h - p.h;
      if (p.y < minY) p.y = minY;
      if (p.y > maxY) p.y = maxY;
      p.onGround = false;
      p.groundId = null;
      if (p.vy !== 0) p.climbPhase += Math.abs(p.vy) * dt * 0.075;
      const atTop = p.y <= minY + 1;
      const atBottom = p.y >= maxY - 1;
      if ((atTop && (up || left || right)) || (atBottom && (down || left || right))) {
        // Dismount: at the top, hop up and over toward the ledge (default right);
        // at the bottom, simply step off onto the floor.
        const exitDir = dir !== 0 ? dir : (l.exitDir || 1);
        p.climbing = false;
        p.climbId = null;
        p.facing = exitDir;
        p.coyote = 0;
        p.jumpCutDone = true;
        if (atTop) {
          p.vy = -470;
          p.vx = exitDir * 265;
        } else {
          p.vx = exitDir * 130;
        }
        // fall through into normal movement below
      } else if (!ladderOverlap(p, l)) {
        p.climbing = false;
        p.climbId = null;
      } else {
        return;
      }
    }
  }

  // ---------------------------------------------------------- normal motion
  const accel = p.onGround
    ? (dir !== 0 ? PHYS.groundAccel : PHYS.groundDecel)
    : (dir !== 0 ? PHYS.airAccel : PHYS.airDecel);
  p.vx = approach(p.vx, dir * PHYS.runSpeed, accel * dt);
  if (dir !== 0 && !locked) p.facing = dir;

  // Gravity (always, so ground contact is re-tested every step).
  const gScale = (Math.abs(p.vy) < PHYS.apexBand && jumpHeld && !p.onGround) ? PHYS.apexGravity : 1;
  p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.gravity * gScale * dt);

  // Jump
  if (p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)) {
    p.vy = PHYS.jumpVel;
    p.onGround = false;
    p.groundId = null;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.jumpCutDone = false;
    p.squash = -0.5;
    events.jump && events.jump();
  }
  // Variable jump height
  if (!jumpHeld && p.vy < PHYS.jumpCut && !p.jumpCutDone) {
    p.vy = PHYS.jumpCut;
    p.jumpCutDone = true;
  }

  const wasGround = p.onGround;

  // Horizontal move
  const dx = p.vx * dt;
  p.x += dx;
  if (dx !== 0) resolveX(p, dx, platforms);
  if (ctx.minX != null) p.x = Math.max(ctx.minX, p.x);
  if (ctx.maxX != null) p.x = Math.min(ctx.maxX - p.w, p.x);

  // Vertical move
  p.onGround = false;
  const fallVy = p.vy;
  const dy = p.vy * dt;
  p.y += dy;
  const res = resolveY(p, dy, platforms);
  if (res.bonked) p.jumpCutDone = true;

  let groundId = p.groundId;
  if (groundId) {
    // Confirm we are actually resting on top of groundId (not just touching a wall).
    const g = platforms.find((pl) => pl.id === groundId);
    if (g) {
      const onTop = Math.abs((p.y + p.h) - g.y) < 1.5 && p.x + p.w > g.x && p.x < g.x + g.w;
      if (!onTop) { p.onGround = false; groundId = null; p.groundId = null; }
    }
  }

  if (p.onGround) {
    p.coyote = PHYS.coyoteTime;
    if (!wasGround) {
      // landed from the air
      if (fallVy > 170) {
        p.squash = clamp(fallVy / 1000, 0.25, 1);
        p.landTimer = 0.16;
        events.land && events.land(fallVy);
      }
    }
  } else if (wasGround) {
    // walked off a ledge: keep the remaining coyote window
  }

  // Run cycle + footsteps
  if (p.onGround && Math.abs(p.vx) > 30) {
    p.runPhase += Math.abs(p.vx) * dt * 0.05;
    if (Math.abs(p.vx) > 140) {
      p.stepTimer -= dt;
      if (p.stepTimer <= 0) {
        p.stepTimer = 0.3 - 0.08 * (Math.abs(p.vx) / PHYS.runSpeed);
        events.step && events.step();
      }
    }
  } else {
    p.stepTimer = Math.min(p.stepTimer, 0.08);
  }
}
