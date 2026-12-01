// =====================================================================
// VaultWorld — 「한밤의 금고」(decor: vault) 테마의 3D 공간 (허니팟 콘셉트)
//
//   공간 : 체크 대리석 바닥, 짙은 녹색 나무 판벽과 황동 레일, 격자 천장, 대여금고 벽
//   단서 : 메모(원탁 위 구겨진 종이) · 장부(뱅커 램프 책상) · 공문(황동 게시대)
//          · 단말기 기록(작은 모니터) · 정책 카드(금고 상자)
//   퍼즐 : 은행 보안 단말기 키오스크 / 미니게임: 카드 단말기 배선함 · 다이얼 금고 · 열쇠함
//   허니팟 디테일 : 천장 CCTV 가 플레이어를 따라 고개를 돌린다 (빨간 녹화 불빛).
//                   가끔 짧은 경보와 함께 모든 카메라가 동시에 이쪽을 본다.
// 모든 함수는 엔진(EscapeEngine)의 scene·colliders·_mat 을 그대로 쓴다.
// =====================================================================
import * as THREE from 'three';

const HALF = 5;
const WALL_IN = HALF - 0.11;
const WALL_H = 4;

// ------------------------------------------------------------------ 텍스처 (이미지 파일 없음)
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 흑백 체크 대리석 (256 = 바닥 1m × 1m 두 칸) */
export function marbleFloor(seed = 3) {
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d');
  const R = rng(seed);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      const dark = (x + y) % 2 === 1;
      g.fillStyle = dark ? '#1c1a17' : '#d9d2c2';
      g.fillRect(x * 128, y * 128, 128, 128);
      // 대리석 결
      g.strokeStyle = dark ? 'rgba(200,190,170,0.12)' : 'rgba(90,80,65,0.18)';
      for (let k = 0; k < 4; k++) {
        g.lineWidth = 0.6 + R() * 1.4;
        g.beginPath();
        let px = x * 128 + R() * 128;
        let py = y * 128;
        g.moveTo(px, py);
        for (let s = 0; s < 6; s++) {
          px += (R() - 0.5) * 40;
          py += 22;
          g.lineTo(Math.max(x * 128, Math.min(x * 128 + 128, px)), py);
        }
        g.stroke();
      }
    }
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.lineWidth = 2;
  g.strokeRect(0, 0, S, S);
  g.beginPath();
  g.moveTo(128, 0);
  g.lineTo(128, S);
  g.moveTo(0, 128);
  g.lineTo(S, 128);
  g.stroke();
  return c;
}

/** 은행 벽 4m × 4m: 위는 짙은 녹색 회벽 + 기둥 줄눈, 가운데 황동 레일, 아래는 나무 판벽 */
export function bankWall(seed = 5) {
  const W = 512;
  const c = canvas(W, W);
  const g = c.getContext('2d');
  const R = rng(seed);
  const split = Math.round(W * 0.68);
  g.fillStyle = '#1b2a22';
  g.fillRect(0, 0, W, split);
  for (let x = 0; x < W; x += 128) {
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x + 2, 0, 4, split);
    g.fillStyle = 'rgba(217,178,90,0.08)';
    g.fillRect(x + 6, 0, 1, split);
  }
  for (let i = 0; i < 26; i++) {
    const x = R() * W;
    const y = R() * split;
    const r = 20 + R() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(0,0,0,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 왕관 몰딩
  g.fillStyle = '#2a1c0e';
  g.fillRect(0, 0, W, 10);
  // 황동 레일
  const rail = g.createLinearGradient(0, split, 0, split + 14);
  rail.addColorStop(0, '#f0d38a');
  rail.addColorStop(0.5, '#a8812e');
  rail.addColorStop(1, '#5a4214');
  g.fillStyle = rail;
  g.fillRect(0, split, W, 14);
  // 나무 판벽
  g.fillStyle = '#2b1a10';
  g.fillRect(0, split + 14, W, W - split - 14);
  for (let x = 0; x < W; x += 64) {
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.lineWidth = 3;
    g.strokeRect(x + 8, split + 28, 48, W - split - 46);
    g.strokeStyle = 'rgba(217,178,90,0.18)';
    g.lineWidth = 1;
    g.strokeRect(x + 11, split + 31, 42, W - split - 52);
  }
  return c;
}

/** 격자 천장 */
export function coffered() {
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#16130f';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      g.fillStyle = '#0e0c09';
      g.fillRect(x * 128 + 14, y * 128 + 14, 100, 100);
      g.strokeStyle = 'rgba(217,178,90,0.2)';
      g.strokeRect(x * 128 + 14, y * 128 + 14, 100, 100);
    }
  return c;
}

/** 강철 문 (황동 띠·리벳) */
export function steelDoor(exit = false) {
  const c = canvas(128, 256);
  const g = c.getContext('2d');
  const R = rng(exit ? 9 : 7);
  const base = g.createLinearGradient(0, 0, 128, 0);
  base.addColorStop(0, '#5a5e60');
  base.addColorStop(0.5, '#868a8c');
  base.addColorStop(1, '#55595b');
  g.fillStyle = base;
  g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + R() * 0.05})`;
    g.fillRect(0, R() * 256, 128, 1);
  }
  g.fillStyle = exit ? '#c99a3a' : '#a8812e';
  for (const y of [40, 210]) g.fillRect(0, y, 128, 8);
  g.fillStyle = '#2a2c2d';
  for (let y = 18; y < 256; y += 30)
    for (const x of [10, 118]) {
      g.beginPath();
      g.arc(x, y, 3, 0, Math.PI * 2);
      g.fill();
    }
  return c;
}

/** 대여금고 벽 (번호 붙은 작은 문 격자). cols × rows 칸 */
export function depositWall(cols = 8, rows = 6, start = 101) {
  const W = 512;
  const H = Math.round((W / cols) * rows);
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const cw = W / cols;
  const ch = H / rows;
  g.fillStyle = '#4a4436';
  g.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const x = k * cw;
      const y = r * ch;
      const gr = g.createLinearGradient(x, y, x + cw, y + ch);
      gr.addColorStop(0, '#b89a5a');
      gr.addColorStop(1, '#7a6230');
      g.fillStyle = gr;
      g.fillRect(x + 3, y + 3, cw - 6, ch - 6);
      g.strokeStyle = 'rgba(0,0,0,0.5)';
      g.strokeRect(x + 3, y + 3, cw - 6, ch - 6);
      g.fillStyle = '#2a2010';
      g.font = `bold ${Math.round(ch * 0.2)}px serif`;
      g.textAlign = 'center';
      g.fillText(String(start + r * cols + k).padStart(4, '0'), x + cw / 2, y + ch * 0.35);
      g.beginPath();
      g.arc(x + cw / 2, y + ch * 0.66, ch * 0.08, 0, Math.PI * 2);
      g.fill();
    }
  return c;
}

/** 은행 단말기 화면 */
function drawTerminal(ctx, w, h, mode, t) {
  ctx.fillStyle = '#04140f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#d9b25a';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('VAULT OS 7.2', 14, 30);
  ctx.fillStyle = 'rgba(217,178,90,0.4)';
  ctx.fillRect(14, 40, w - 28, 2);
  const ok = mode === 'granted';
  ctx.fillStyle = ok ? '#5dff9a' : '#ff5a4a';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(ok ? 'ACCESS OK' : 'LOCKED', 14, 88);
  ctx.fillStyle = '#7fbfa0';
  ctx.font = '15px monospace';
  ctx.fillText(ok ? '다음 구역 해제됨' : '인증 코드를 입력하시오', 14, 120);
  if (!ok && Math.sin(t * 4) > 0) ctx.fillRect(14, 132, 12, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
}

// ------------------------------------------------------------------ VaultWorld
export class VaultWorld {
  constructor(engine) {
    this.E = engine;
    this.cams = [];       // { pivot, head, led, slot, base }
    this.beacons = [];    // { mat, spin }
    this.screens = [];    // { ctx, tex, w, h, slot, mode }
    this.statics = [];    // { ctx, tex }
    this.alarmUntil = 0;
    this._screenT = 0;
    this._v = new THREE.Vector3();
    this.mat = {
      brass: new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 0.85, roughness: 0.3 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x8a8e90, metalness: 0.8, roughness: 0.35 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.6 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.55 }),
      marble: new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.25 }),
      velvet: new THREE.MeshStandardMaterial({ color: 0x7a0d12, roughness: 0.8 }),
      paper: new THREE.MeshStandardMaterial({ color: 0xece4cf, roughness: 0.9 }),
      green: new THREE.MeshStandardMaterial({ color: 0x0f5a32, emissive: 0x1aa05a, emissiveIntensity: 0.9, roughness: 0.3, transparent: true, opacity: 0.92 }),
    };
  }

  // ---------------------------------------------------------- 재질
  wallMat(width) {
    return this.E._mat('vt-wall', () => bankWall(5), [Math.max(0.25, width / 4), 1], { bump: 0.02, rough: 0.7 });
  }
  floorMat(total) {
    return this.E._mat('vt-floor', () => marbleFloor(3), [total / 2, 10 / 2], { rough: 0.22, metal: 0.05 });
  }
  ceilMat(total) {
    return this.E._mat('vt-ceil', () => coffered(), [total / 2, 10 / 2], { rough: 0.9 });
  }
  doorMat(exit) {
    return this.E._mat(exit ? 'vt-door-x' : 'vt-door', () => steelDoor(exit), [1, 1], { bump: 0.03, rough: 0.35, metal: 0.75 });
  }

  // ---------------------------------------------------------- 배치 도우미
  free(room, lx, lz, r = 1.3, { wall = false } = {}) {
    const taken = (room.clues || []).map((c) => c.pos || [0, 2]);
    if (!wall) taken.push([0, -3.7]);
    if (room.minigame && !wall) taken.push([-1.6, -1.8]);
    if (Math.abs(lz) < 1.6 && Math.abs(lx) > 3.3) return false;
    return taken.every(([x, z]) => Math.hypot(x - lx, z - lz) >= r);
  }

  _add(g, x, z, rotY = 0, y = 0) {
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    this.E.scene.add(g);
    return g;
  }

  _box(parent, w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  _cyl(parent, rt, rb, h, mat, x, y, z, seg = 16) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  /** 조준하기 쉽게: 보이지 않는 상자 (붉은 서재와 같은 방식) */
  addHitBox(group, { minTop = 1.1, pad = 0.12 } = {}) {
    const pos = group.position.clone();
    const rot = group.rotation.clone();
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    group.position.copy(pos);
    group.rotation.copy(rot);
    group.updateMatrixWorld(true);
    if (box.isEmpty()) return;
    const maxY = Math.max(box.max.y + pad, minTop);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(box.max.x - box.min.x + pad * 2, maxY, Math.max(0.3, box.max.z - box.min.z + pad * 2)),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.set((box.min.x + box.max.x) / 2, maxY / 2, (box.min.z + box.max.z) / 2);
    hit.userData.noShadow = true;
    group.add(hit);
  }

  _canvasMat(w, h, draw, emissive = false) {
    const c = canvas(w, h);
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return emissive
      ? new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.4 })
      : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  }

  // ---------------------------------------------------------- 조명
  buildRoomLighting(i, x) {
    const E = this.E;
    // 황동 펜던트 + 우윳빛 유리 구
    const g = new THREE.Group();
    this._cyl(g, 0.012, 0.012, 0.7, this.mat.brass, 0, WALL_H - 0.35, 0, 6);
    const globeMat = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffd6a0, emissiveIntensity: 1.4, roughness: 0.3 });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), globeMat);
    globe.position.y = WALL_H - 0.85;
    g.add(globe);
    this._add(g, x, 0);
    const light = new THREE.PointLight(0xffd6a0, 15, 14, 1.6);
    light.position.set(x, WALL_H - 0.9, 0);
    E.scene.add(light);
    E.roomLights.push({ light, tubes: [globeMat], base: 15, pattern: 'steady', flick: { until: 0, next: 999 } });
    // 경보등 (평소에는 꺼져 있음 — 조명 수를 늘리지 않으려고 발광 재질만)
    const bMat = new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff1a10, emissiveIntensity: 0 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), bMat);
    beacon.rotation.x = Math.PI;
    beacon.position.set(x + 3.6, WALL_H - 0.02, -3.6);
    beacon.userData.noShadow = true;
    E.scene.add(beacon);
    this.beacons.push({ mat: bMat });
  }

  // ---------------------------------------------------------- 퍼즐: 보안 단말기 키오스크
  buildPuzzle(slot, x) {
    const g = new THREE.Group();
    this._box(g, 0.7, 1.0, 0.5, this.mat.dark, 0, 0.5, 0);
    this._box(g, 0.74, 0.04, 0.54, this.mat.brass, 0, 1.02, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.3, -0.05);
    head.rotation.x = -0.35;
    this._box(head, 0.7, 0.5, 0.06, this.mat.dark, 0, 0, 0);
    const c = canvas(256, 180);
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = 0.032;
    head.add(screen);
    g.add(head);
    // 카드 투입구 + 상태 램프
    this._box(g, 0.3, 0.04, 0.08, this.mat.brass, 0, 0.92, 0.26);
    const lamp = new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2a10, emissiveIntensity: 1.8 });
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), lamp);
    l.position.set(0.25, 0.95, 0.26);
    g.add(l);
    this._add(g, x, -3.7);
    this.E._addCollider(x, -3.7, 0.4, 0.3);
    const entry = { ctx, tex, w: 256, h: 180, slot, mode: 'locked' };
    this.screens.push(entry);
    return { group: g, indicator: lamp, screen: entry };
  }

  // ---------------------------------------------------------- 단서
  buildClue(slot, x, clue, lx, lz) {
    const wx = x + lx;
    const rotY = Math.atan2(-lx, -lz);
    let g;
    let topY = 1.15;
    switch (clue.object) {
      case 'book': // 장부: 뱅커 램프가 놓인 책상
        g = this._ledgerDesk(rotY);
        topY = 1.35;
        break;
      case 'board': // 공문: 황동 게시대
        g = this._noticeStand(clue.label, rotY);
        topY = 2.0;
        break;
      case 'tablet': // 단말기 기록: 받침대 위 작은 모니터
        g = this._logMonitor(rotY);
        topY = 1.55;
        break;
      case 'box': // 정책 카드 · 설치 기록: 열린 금고 상자
        g = this._depositBox(rotY);
        topY = 1.25;
        break;
      default: // note: 대리석 원탁 위 구겨진 메모
        g = this._memoTable();
        topY = 1.0;
    }
    this._add(g, wx, lz, g.rotation.y);
    this.E._addCollider(wx, lz, 0.35, 0.35);
    return { group: g, topY, glint: [wx, lz] };
  }

  _memoTable() {
    const g = new THREE.Group();
    this._cyl(g, 0.32, 0.32, 0.04, this.mat.marble, 0, 0.72, 0, 28);
    this._cyl(g, 0.04, 0.06, 0.7, this.mat.brass, 0, 0.36, 0, 10);
    this._cyl(g, 0.2, 0.22, 0.03, this.mat.brass, 0, 0.015, 0, 20);
    const paper = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), this.mat.paper);
    paper.scale.set(1.3, 0.45, 1);
    paper.position.set(0.05, 0.77, 0.02);
    g.add(paper);
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), this._canvasMat(128, 166, (c, w, h) => {
      c.fillStyle = '#ece4cf';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a2a3a';
      c.font = '18px "Nanum Pen Script", cursive';
      ['카메라도 안 보고', '경비도 안 지나가는', '5분…'].forEach((l, i) => c.fillText(l, 10, 34 + i * 26));
    }));
    flat.rotation.x = -Math.PI / 2;
    flat.rotation.z = 0.5;
    flat.position.set(-0.08, 0.745, -0.04);
    g.add(flat);
    return g;
  }

  _ledgerDesk(rotY) {
    const g = new THREE.Group();
    this._box(g, 1.1, 0.06, 0.6, this.mat.wood, 0, 0.76, 0);
    for (const [px, pz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) this._box(g, 0.05, 0.74, 0.05, this.mat.wood, px, 0.37, pz);
    // 펼친 장부
    const pages = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), this._canvasMat(256, 174, (c, w, h) => {
      c.fillStyle = '#efe7d2';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(60,90,140,0.35)';
      for (let y = 22; y < h; y += 14) {
        c.beginPath();
        c.moveTo(6, y);
        c.lineTo(w - 6, y);
        c.stroke();
      }
      c.strokeStyle = 'rgba(160,30,30,0.5)';
      c.beginPath();
      c.moveTo(w / 2, 0);
      c.lineTo(w / 2, h);
      c.moveTo(48, 0);
      c.lineTo(48, h);
      c.stroke();
      c.fillStyle = '#2a2018';
      c.font = '11px monospace';
      ['0102', '0455', '0717', '0930'].forEach((n, i) => c.fillText(n, 10, 34 + i * 28));
    }));
    pages.rotation.x = -Math.PI / 2;
    pages.position.set(-0.1, 0.795, 0.03);
    g.add(pages);
    // 초록 뱅커 램프
    this._box(g, 0.14, 0.03, 0.1, this.mat.brass, 0.38, 0.805, -0.16);
    this._cyl(g, 0.01, 0.01, 0.25, this.mat.brass, 0.38, 0.93, -0.16, 6);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.08, 16, 1, true, 0, Math.PI), this.mat.green);
    shade.rotation.z = Math.PI / 2;
    shade.rotation.y = Math.PI / 2;
    shade.position.set(0.38, 1.06, -0.12);
    g.add(shade);
    g.rotation.y = rotY;
    return g;
  }

  _noticeStand(label, rotY) {
    const g = new THREE.Group();
    for (const sx of [-0.45, 0.45]) this._cyl(g, 0.02, 0.025, 1.7, this.mat.brass, sx, 0.85, 0, 8);
    this._cyl(g, 0.25, 0.28, 0.03, this.mat.brass, 0, 0.015, 0, 20);
    this._box(g, 0.96, 0.03, 0.05, this.mat.brass, 0, 0.62, 0);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.98), this._canvasMat(256, 292, (c, w, h) => {
      c.fillStyle = '#f2ecdc';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#0f3a28';
      c.fillRect(0, 0, w, 46);
      c.fillStyle = '#d9b25a';
      c.font = 'bold 18px serif';
      c.textAlign = 'center';
      c.fillText('中央銀行 · 안내', w / 2, 30);
      c.fillStyle = '#1b2a22';
      c.font = 'bold 20px sans-serif';
      c.fillText(String(label).slice(0, 10), w / 2, 92);
      c.fillStyle = 'rgba(40,40,40,0.55)';
      for (let y = 120; y < h - 40; y += 18) c.fillRect(24, y, w - 48 - ((y * 7) % 40), 3);
      c.strokeStyle = '#b02020';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(w - 46, h - 40, 22, 0, Math.PI * 2);
      c.stroke();
    }));
    board.position.set(0, 1.18, 0.03);
    g.add(board);
    this._box(g, 0.9, 1.02, 0.03, this.mat.dark, 0, 1.18, 0);
    g.rotation.y = rotY;
    return g;
  }

  _logMonitor(rotY) {
    const g = new THREE.Group();
    this._cyl(g, 0.05, 0.08, 1.0, this.mat.steel, 0, 0.5, 0, 10);
    this._box(g, 0.42, 0.03, 0.3, this.mat.dark, 0, 1.0, 0);
    const head = new THREE.Group();
    head.position.set(0, 1.25, 0);
    head.rotation.x = -0.2;
    this._box(head, 0.46, 0.34, 0.05, this.mat.dark, 0, 0, 0);
    const c = canvas(192, 140);
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.29), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = 0.027;
    head.add(screen);
    g.add(head);
    const R = rng(Math.round(Math.random() * 1000));
    ctx.fillStyle = '#03120c';
    ctx.fillRect(0, 0, 192, 140);
    ctx.fillStyle = '#d9b25a';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('LOG ▸', 8, 18);
    ctx.fillStyle = '#7fd6a8';
    ctx.font = '11px monospace';
    for (let i = 0; i < 7; i++) ctx.fillText(`02:${String(10 + i * 2).padStart(2, '0')}  ${['OK', 'FAIL', 'FAIL', 'OK', '????', 'OK', 'FAIL'][i]}  ${Math.round(R() * 9000 + 1000)}`, 8, 38 + i * 14);
    tex.needsUpdate = true;
    g.rotation.y = rotY;
    return g;
  }

  _depositBox(rotY) {
    const g = new THREE.Group();
    this._box(g, 0.5, 0.8, 0.4, this.mat.marble, 0, 0.4, 0);
    this._box(g, 0.52, 0.03, 0.42, this.mat.brass, 0, 0.815, 0);
    this._box(g, 0.44, 0.16, 0.3, this.mat.steel, 0, 0.91, 0);
    const lid = new THREE.Group();
    lid.position.set(0, 0.99, -0.15);
    lid.rotation.x = -0.9;
    this._box(lid, 0.44, 0.02, 0.3, this.mat.steel, 0, 0, 0.15);
    g.add(lid);
    const plate = this._box(g, 0.14, 0.05, 0.01, this.mat.brass, 0, 0.91, 0.156);
    plate.userData.noShadow = true;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), this.mat.paper);
    card.rotation.x = -Math.PI / 2 + 0.3;
    card.position.set(0.02, 1.0, 0.02);
    g.add(card);
    g.rotation.y = rotY;
    return g;
  }

  // ---------------------------------------------------------- 미니게임 오브젝트
  buildMinigame(slot, x, minigame) {
    const g = new THREE.Group();
    const glow = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffaa00, emissiveIntensity: 1.6 });
    let topY = 1.5;
    if (minigame.type === 'wires') {
      // 카드 단말기 배선함
      this._box(g, 0.8, 1.4, 0.36, this.mat.steel, 0, 0.7, 0);
      const door = this._box(g, 0.78, 1.3, 0.02, this.mat.steel, -0.42, 0.72, 0.3);
      door.rotation.y = -1.1;
      [0xb02020, 0x2050b0, 0x20a040, 0xd0b020].forEach((c, k) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
        w.position.set(-0.24 + k * 0.16, 0.55, 0.19);
        w.rotation.z = (k - 1.5) * 0.2;
        g.add(w);
      });
      this._box(g, 0.2, 0.12, 0.03, glow, 0.2, 1.2, 0.19);
      topY = 1.75;
    } else if (minigame.type === 'timing') {
      // 비상구 열쇠함
      this._box(g, 0.7, 0.9, 0.22, this.mat.wood, 0, 1.25, 0);
      this._box(g, 0.08, 0.8, 0.08, this.mat.brass, 0, 0.4, 0);
      for (let k = 0; k < 4; k++) {
        this._cyl(g, 0.012, 0.012, 0.05, this.mat.brass, -0.24 + k * 0.16, 1.45, 0.13, 6).rotation.x = Math.PI / 2;
        this._box(g, 0.03, 0.12, 0.01, this.mat.brass, -0.24 + k * 0.16, 1.36, 0.15);
      }
      this._box(g, 0.14, 0.06, 0.02, glow, 0, 1.05, 0.12);
      topY = 1.95;
    } else {
      // 다이얼 금고
      this._box(g, 0.9, 1.0, 0.75, new THREE.MeshStandardMaterial({ color: 0x23302a, metalness: 0.6, roughness: 0.4 }), 0, 0.5, 0);
      const dial = this._cyl(g, 0.15, 0.15, 0.06, this.mat.brass, -0.1, 0.62, 0.39, 28);
      dial.rotation.x = Math.PI / 2;
      for (let k = 0; k < 3; k++) {
        const spoke = this._cyl(g, 0.012, 0.012, 0.34, this.mat.steel, 0.28, 0.6, 0.4, 6);
        spoke.rotation.z = (k * Math.PI) / 3;
      }
      this._box(g, 0.1, 0.04, 0.02, glow, -0.1, 0.85, 0.38);
      topY = 1.4;
    }
    this._add(g, x - 1.6, -1.8);
    this.E._addCollider(x - 1.6, -1.8, 0.5, 0.42);
    return { group: g, glowMat: glow, topY };
  }

  // ---------------------------------------------------------- 장식
  decorate(i, x, room) {
    const name = room.name || '';
    const at = (lx, lz, r) => this.free(room, lx, lz, r);
    const atWall = (lx, lz, r) => this.free(room, lx, lz, r, { wall: true });
    // 대여금고 벽 (대여금고실은 양쪽 벽 가득, 그 밖의 방은 한쪽에만)
    const vaultRoom = /대여금고/.test(name);
    const walls = vaultRoom ? [[-2.4, 1], [2.4, 1], [-2.4, -1], [2.4, -1]] : [[i % 2 ? 2.4 : -2.4, 1]];
    walls.forEach(([lx, side], k) => {
      if (!atWall(lx, side * 4.6, 1.4)) return;
      const tex = this.E._texture(`vt-dep-${(i * 4 + k) % 6}`, () => depositWall(8, 6, 101 + ((i * 4 + k) % 6) * 48));
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.55), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.4 }));
      m.position.set(x + lx, 1.6, side * (WALL_IN - 0.01));
      m.rotation.y = side > 0 ? Math.PI : 0;
      m.userData.noShadow = true;
      this.E.scene.add(m);
    });
    // 천장 CCTV 2대 (허니팟: 플레이어를 따라본다)
    for (const [cx, cz] of [[-4.5, 4.5], [4.5, -4.5]]) this._camera(i, x + cx, cz);
    // 차단봉 (붉은 벨벳 줄)
    for (const [ax, az, bx, bz] of [[-1.2, 3.2, 1.2, 3.2]]) {
      if (at(ax, az, 1.0) && at(bx, bz, 1.0) && at((ax + bx) / 2, az, 1.0)) this._stanchions(x + ax, az, x + bx, bz);
    }
    if (/금고/.test(name) && !vaultRoom) {
      // 금괴 더미
      if (at(3.6, 2.8, 1.3)) this._goldStack(x + 3.6, 2.8);
    }
    if (/관제/.test(name)) this._monitorWall(x, i);
    if (/경비/.test(name) && at(3.4, 2.6, 1.4)) {
      const d = this._ledgerDesk(-Math.PI / 2);
      this._add(d, x + 3.4, 2.6, d.rotation.y);
      this.E._addCollider(x + 3.4, 2.6, 0.35, 0.6);
    }
  }

  _camera(slot, x, z) {
    const g = new THREE.Group();
    g.position.set(x, WALL_H - 0.08, z);
    this._cyl(g, 0.03, 0.03, 0.16, this.mat.dark, 0, -0.08, 0, 8);
    const head = new THREE.Group();
    head.position.y = -0.18;
    g.add(head);
    const body = this._box(head, 0.12, 0.11, 0.32, new THREE.MeshStandardMaterial({ color: 0xd8d8d2, roughness: 0.5 }), 0, 0, 0.08);
    body.userData.noShadow = true;
    const lens = this._cyl(head, 0.045, 0.045, 0.04, this.mat.dark, 0, 0, 0.26, 14);
    lens.rotation.x = Math.PI / 2;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xff2010 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ledMat);
    led.position.set(0.04, 0.04, 0.24);
    head.add(led);
    this.E.scene.add(g);
    this.cams.push({ g, head, led, slot, sweep: Math.random() * 6, yaw: 0, pitch: 0 });
  }

  _stanchions(ax, az, bx, bz) {
    for (const [px, pz] of [[ax, az], [bx, bz]]) {
      const p = new THREE.Group();
      this._cyl(p, 0.025, 0.03, 0.95, this.mat.brass, 0, 0.475, 0, 10);
      this._cyl(p, 0.16, 0.18, 0.03, this.mat.brass, 0, 0.015, 0, 18);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), this.mat.brass);
      ball.position.y = 0.97;
      p.add(ball);
      this._add(p, px, pz);
      this.E._addCollider(px, pz, 0.18, 0.18);
    }
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax, 0.9, az), new THREE.Vector3((ax + bx) / 2, 0.68, (az + bz) / 2), new THREE.Vector3(bx, 0.9, bz));
    this.E.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.025, 8, false), this.mat.velvet));
  }

  _goldStack(x, z) {
    const g = new THREE.Group();
    this._box(g, 0.9, 0.06, 0.6, this.mat.steel, 0, 0.55, 0);
    for (const [px, pz] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) this._cyl(g, 0.03, 0.03, 0.5, this.mat.steel, px, 0.27, pz, 8);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcc55, metalness: 1, roughness: 0.22 });
    const bar = new THREE.BoxGeometry(0.22, 0.07, 0.1);
    const inst = new THREE.InstancedMesh(bar, goldMat, 20);
    const m4 = new THREE.Matrix4();
    let n = 0;
    for (let layer = 0; layer < 3; layer++)
      for (let r = 0; r < 3 - layer; r++)
        for (let c = 0; c < 3 - layer && n < 20; c++) {
          m4.makeTranslation(-0.25 + c * 0.24 + layer * 0.12, 0.62 + layer * 0.07, -0.12 + r * 0.12 + layer * 0.06);
          inst.setMatrixAt(n++, m4);
        }
    inst.count = n;
    g.add(inst);
    this._add(g, x, z);
    this.E._addCollider(x, z, 0.5, 0.35);
  }

  _monitorWall(x, slot) {
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 3; k++) {
        const c = canvas(96, 72);
        const ctx = c.getContext('2d');
        const tex = new THREE.CanvasTexture(c);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xcfd8d0 }));
        m.position.set(x + 1.6 + k * 0.72, 1.6 + r * 0.54, WALL_IN - 0.02);
        m.rotation.y = Math.PI;
        m.userData.noShadow = true;
        this.E.scene.add(m);
        this._box(this.E.scene, 0.7, 0.52, 0.04, this.mat.dark, x + 1.6 + k * 0.72, 1.6 + r * 0.54, WALL_IN);
        this.statics.push({ ctx, tex, slot, track: r === 1 && k === 1 });
      }
  }

  // ---------------------------------------------------------- 상태 · 매 프레임
  setPuzzleState(slot, solved) {
    for (const s of this.screens) if (s.slot === slot) s.mode = solved ? 'granted' : 'locked';
  }

  /** 경보: 경보등이 돌고 모든 카메라가 플레이어를 본다 */
  alarm(t, sec = 2.6) {
    this.alarmUntil = t + sec;
  }

  get alarmLevel() {
    return this._alarmLevel || 0;
  }

  update(dt, t, slot, playerPos) {
    const alarm = this.alarmUntil > t;
    this._alarmLevel = alarm ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) : 0;
    for (const b of this.beacons) b.mat.emissiveIntensity = alarm ? 3 * this._alarmLevel : 0;
    // CCTV: 같은 방(또는 경보 중이면 모두)은 플레이어를 따라보고, 나머지는 천천히 좌우로
    for (const c of this.cams) {
      const near = c.slot === slot || alarm;
      let ty;
      let tp;
      if (near) {
        c.g.getWorldPosition(this._v);
        const dx = playerPos.x - this._v.x;
        const dz = playerPos.z - this._v.z;
        ty = Math.atan2(dx, dz);
        tp = Math.atan2(this._v.y - 0.18 - playerPos.y, Math.hypot(dx, dz));
      } else {
        ty = Math.sin(t * 0.4 + c.sweep) * 1.1 + (c.g.position.z > 0 ? Math.PI : 0);
        tp = 0.5;
      }
      let d = ty - c.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = Math.min(1, dt * (alarm ? 8 : near ? 2.2 : 0.8));
      c.yaw += d * k;
      c.pitch += (tp - c.pitch) * k;
      c.head.rotation.set(0, 0, 0);
      c.head.rotation.y = c.yaw;
      c.head.rotateX(c.pitch);
      c.led.visible = alarm || Math.sin(t * 3 + c.sweep) > -0.4;
    }
    this._screenT += dt;
    if (this._screenT > 0.15) {
      this._screenT = 0;
      for (const s of this.screens) {
        if (Math.abs(s.slot - slot) > 1) continue;
        drawTerminal(s.ctx, s.w, s.h, s.mode, t);
        s.tex.needsUpdate = true;
      }
      for (const s of this.statics) {
        if (Math.abs(s.slot - slot) > 1) continue;
        const g = s.ctx;
        const img = g.createImageData(96, 72);
        for (let p = 0; p < img.data.length; p += 4) {
          const v = 20 + Math.random() * 60;
          img.data[p] = v * 0.6;
          img.data[p + 1] = v;
          img.data[p + 2] = v * 0.7;
          img.data[p + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        if (s.track) {
          // 한 화면은 처음부터 한 사람만 따라간다 (붉은 테두리 + 'REC 1')
          g.strokeStyle = '#ff3020';
          g.lineWidth = 2;
          g.strokeRect(36, 20, 22, 34);
          g.fillStyle = '#ff3020';
          g.font = 'bold 9px monospace';
          g.fillText('● REC 1', 4, 10);
        }
        s.tex.needsUpdate = true;
      }
    }
  }
}
