// Circuit diagrams for the Joukowsky workbench: the miniature prototype (power distribution, flight-controller
// connections, ESC power stage and motor winding) and the full-size car's high-voltage system. Every value shown in
// amber is taken from the same models as the tabs' checks, so the sheets follow the configurator.
import { sheet } from '../schematic.js';

const fmt = (v, d = 1) => Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
// ArduPilot Quad X: output 1 front-right, 2 rear-left, 3 front-left, 4 rear-right; the model lists front, front, rear, rear
const QUAD = [['FR', 'front-right', 0], ['RL', 'rear-left', 2], ['FL', 'front-left', 1], ['RR', 'rear-right', 3]];

function miniPower(c, M) {
  const S = sheet(1000, 580, 'Miniature prototype power distribution: battery packs, arming plug, power module, distribution board, four ESCs and fan motors, servo BEC and four servos', 'JDM · SHEET 1 / 3 · POWER');
  const YP = 70, YN = 110, np = c.packs, px = (k) => 50 + k * 52;
  for (let k = 0; k < np; k++) {
    S.wire('pw', [px(k), YP], [px(k), 230]).wire('ng', [px(k), 270], [px(k), 310]);
    S.batt(px(k), 250, 'd', `BT${k + 1}`);
    if (k) S.dot(px(k), YP, 'pw').dot(px(k), 310, 'ng');
  }
  S.wire('pw', [50, YP], [230, YP]).wire('ng', [50, 310], [200, 310], [200, YN], [955, YN]);
  S.sw(250, YP, 'r', 'XT90-S', 'arming plug');
  S.wire('pw', [270, YP], [330, YP]).wire('pw', [410, YP], [955, YP]);
  S.box(330, 45, 80, 50, 'Power module', ['Hall, 200 A']);
  S.wire('ng', [370, 95], [370, YN]).dot(370, YN, 'ng');
  S.wire('lv', [342, 45], [342, 30]).wire('sg', [370, 45], [370, 30]).wire('sg', [398, 45], [398, 30]);
  S.text(342, 24, '5.3 V', { a: 'middle' }); S.text(370, 24, 'V', { a: 'middle' }); S.text(398, 24, 'I', { a: 'middle' });
  S.text(414, 24, '→ flight controller POWER1 (sheet 2)', { c: 'net' });
  S.frame(430, 50, 535, 76, 'PDB · POWER DISTRIBUTION BOARD');
  S.text(50, 42, `${np > 1 ? `${np} packs on a parallel lead` : 'one pack'} · 10 AWG`);
  // servo BEC
  S.wire('pw', [455, YP], [455, 190]).dot(455, YP, 'pw').wire('ng', [485, YN], [485, 190]).dot(485, YN, 'ng');
  S.box(435, 190, 70, 56, 'BEC', ['7.4 V · 8 A']);
  S.wire('lv', [455, 246], [455, 430], [945, 430]).wire('ng', [485, 246], [485, 470], [945, 470]);
  S.ecap(510, 450, 'd', 'C5'); S.dot(510, 430, 'lv').dot(510, 470, 'ng');
  S.text(951, 433.5, '7.4 V', { c: 'net' }); S.text(951, 473.5, '0 V');
  QUAD.forEach(([tag, , mi], i) => {
    const x = 580 + i * 110, hv = M.hv.per[mi], fl = M.full.per[mi];
    S.wire('pw', [x - 20, YP], [x - 20, 190]).dot(x - 20, YP, 'pw').wire('ng', [x + 20, YN], [x + 20, 190]).dot(x + 20, YN, 'ng');
    S.ecap(x, 150, 'r', `C${i + 1}`); S.dot(x - 20, 150, 'pw').dot(x + 20, 150, 'ng');
    S.box(x - 35, 190, 70, 56, `ESC ${i + 1}`, [`${M.esc.A} A`]);
    for (const dx of [-15, 0, 15]) S.wire('ph', [x + dx, 246], [x + dx, dx ? 300 : 296]);
    S.motor(x, 318, 22, `M${i + 1}`);
    S.text(x, 356, tag, { a: 'middle', c: 'ttl' });
    S.text(x, 369, `hover ${fmt(hv.I, 0)} A`, { a: 'middle', c: 'val' });
    S.text(x, 382, `full ${fmt(fl.I, 0)} A`, { a: 'middle', c: 'val' });
    // servo
    S.wire('lv', [x - 15, 430], [x - 15, 500]).dot(x - 15, 430, 'lv').wire('ng', [x + 15, 470], [x + 15, 500]).dot(x + 15, 470, 'ng');
    S.box(x - 35, 500, 70, 40, `Servo ${i + 5}`, [`${tag} pod`]);
  });
  S.text(552, 128, '12 AWG', { a: 'end' }); S.text(558, 276, '3 × 14 AWG', { a: 'end' }); S.text(558, 492, '20 AWG', { a: 'end' });
  S.note(30, 352, [
    `PACK   ${c.S}S${np}P · ${fmt(c.mAh, 0)} mAh × ${np} · ${c.C}C LiPo`,
    `       open circuit ${fmt(M.Voc, 1)} V · ${fmt(M.Rpack * 1000, 1)} mΩ with leads`,
    `HOVER  ${fmt(M.hv.I, 0)} A total · ${fmt(M.hv.V, 1)} V at the PDB`,
    `FULL   ${fmt(M.full.I, 0)} A total · ${fmt(M.full.V, 1)} V (${fmt(M.full.V / c.S, 2)} V per cell)`,
    `FRESH  ${fmt(M.fresh.Imax, 0)} A per ESC at full throttle on a full pack`,
  ], 'val');
  S.note(30, 430, ['C1–C4: 470 µF 35 V low-ESR, on the ESC input pads. Long', 'battery leads ring when the ESC switches; these absorb it.', 'C5: 1000 µF 16 V on the servo rail.',
    'The arming plug goes in last and comes out first.', 'Join every 0 V: packs, PDB, BEC, servos and flight controller.']);
  S.legend(30, 556, [['pw', 'battery +'], ['ng', '0 V return'], ['lv', '5–7.4 V'], ['ph', 'motor phase'], ['sg', 'signal']]);
  return S.out();
}

function miniFc(c, M) {
  const S = sheet(1000, 580, 'Miniature prototype flight-controller connections: power module, receiver, GNSS and compass, telemetry radio, four ESC signal leads with shared telemetry, and four pod servos', 'JDM · SHEET 2 / 3 · SIGNAL');
  const FX = 400, FW = 200, P = 16;
  S.box(FX, 40, FW, 480, '', [], { c: 'hot' });
  S.text(FX + FW / 2, 448, 'FLIGHT CONTROLLER', { a: 'middle', c: 'ttl' }); S.text(FX + FW / 2, 461, 'ArduPilot · H7 board', { a: 'middle' }); S.text(FX + FW / 2, 474, 'frame class: Quad X', { a: 'middle' });
  // left side: one device per connector
  const left = [
    ['POWER1', 'Power module', 'sheet 1', [['5.3 V', 'VCC', 'lv'], ['V sense', 'V', 'sg'], ['I sense', 'I', 'sg'], ['GND', 'GND', 'ng']]],
    ['RC IN · UART', 'Receiver', 'ELRS 2.4 GHz · CRSF', [['5 V', '5 V', 'lv'], ['RX', 'TX', 'sg'], ['TX', 'RX', 'sg'], ['GND', 'GND', 'ng']]],
    ['GPS1', 'GNSS + compass', 'M10 · on the canopy', [['5 V', '5 V', 'lv'], ['TX', 'RX', 'sg'], ['RX', 'TX', 'sg'], ['SCL', 'SCL', 'sg'], ['SDA', 'SDA', 'sg'], ['GND', 'GND', 'ng']]],
    ['TELEM1', 'Telemetry radio', 'optional', [['5 V', '5 V', 'lv'], ['TX', 'RX', 'sg'], ['RX', 'TX', 'sg'], ['GND', 'GND', 'ng']]],
  ];
  let y = 74;
  for (const [port, name, sub, pins] of left) {
    const h = pins.length * P + 12;
    S.box(50, y - 14, 200, h, name, [sub], { dx: -38 });
    S.text(FX + 62, y + (pins.length - 1) * P / 2 + 3.5, port, { c: 'grp' });
    pins.forEach(([fc, dev, cls], i) => {
      const py = y + i * P;
      S.pin(250, py, dev, 'r'); S.pin(FX, py, fc, 'l'); S.wire(cls, [250, py], [FX, py]);
    });
    y += h + 14;
  }
  S.box(50, y - 6, 200, 40, 'USB-C', ['setup · Mission Planner'], { dx: -38 });
  S.pin(250, y + 14, 'USB', 'r'); S.pin(FX, y + 14, 'USB', 'l'); S.wire('sd', [250, y + 14], [FX, y + 14]);
  // right side: ESCs (outputs 1–4), shared ESC telemetry, pod servos (outputs 5–8)
  const RX = FX + FW, DX = 770, TB = 700, TY = 304;
  QUAD.forEach(([tag, name], i) => {
    const py = 66 + i * 58;
    S.box(DX, py - 12, 190, 56, `ESC ${i + 1} · ${tag}`, [name, `${M.esc.A} A · DShot600`], { dx: 22 });
    S.pin(RX, py, `OUT ${i + 1}`, 'r'); S.pin(RX, py + P, 'GND', 'r');
    S.pin(DX, py, 'SIG', 'l'); S.pin(DX, py + P, 'GND', 'l'); S.pin(DX, py + 2 * P, 'TLM', 'l');
    S.wire('sg', [RX, py], [DX, py]).wire('ng', [RX, py + P], [DX, py + P]);
    S.wire('sd', [DX, py + 2 * P], [TB, py + 2 * P]); if (i) S.dot(TB, py + 2 * P, 'sg');
  });
  S.wire('sd', [TB, 66 + 2 * P], [TB, TY], [RX, TY]);
  S.pin(RX, TY, 'TELEM2 RX', 'r'); S.text(RX + 8, TY + 15, 'ESC telemetry: rpm, current, temperature');
  QUAD.forEach(([tag], i) => {
    const py = 340 + i * 40;
    S.box(DX, py - 11, 190, 38, `Servo ${i + 5} · ${tag} pod`, [`${M.sv.tq} kg·cm · V+ from BEC`], { dx: 16 });
    S.pin(RX, py, `OUT ${i + 5}`, 'r'); S.pin(RX, py + P, 'GND', 'r'); S.pin(DX, py, 'SIG', 'l'); S.pin(DX, py + P, 'GND', 'l');
    S.wire('sg', [RX, py], [DX, py]).wire('ng', [RX, py + P], [DX, py + P]);
  });
  S.note(640, 512, ['Leave the red wire out of every ESC and servo plug at', 'the flight controller: these ESCs have no BEC, and the', 'servos take 7.4 V from the BEC rail on sheet 1.']);
  S.legend(50, 556, [['lv', '5 V supply'], ['ng', '0 V'], ['sg', 'signal'], ['sd', 'serial / USB']]);
  return S.out();
}

function miniEsc(c, M, D) {
  const S = sheet(1000, 470, 'ESC power stage: DC link capacitor, current shunt and a three-phase bridge of six MOSFETs driving the delta-wound JDM-M40 motor', 'JDM · SHEET 3 / 3 · ESC AND MOTOR');
  const YP = 70, YN = 400, Rph = 1.5 * D.R, Rcoil = D.paths * Rph;
  const teeth = { A: [], B: [], C: [] }; [...D.pattern].forEach((ch, k) => teeth[ch.toUpperCase()].push(k + 1));
  S.wire('pw', [40, YP], [490, YP]).wire('ng', [40, YN], [160, YN]).wire('ng', [200, YN], [490, YN]);
  S.text(40, YP - 8, 'DC + from the PDB', { c: 'red' }); S.text(40, YN + 16, '0 V');
  S.ecap(110, 235, 'd', 'C1', '470 µF'); S.wire('pw', [110, YP], [110, 215]).wire('ng', [110, 255], [110, YN]).dot(110, YP, 'pw').dot(110, YN, 'ng');
  S.res(180, YN, 'r', 'Rs', '0.5 mΩ shunt');
  const outY = [215, 235, 255];
  ['A', 'B', 'C'].forEach((p, i) => {
    const x = 270 + i * 110, hi = S.fet(x, 150, `Q${2 * i + 1}`), lo = S.fet(x, 320, `Q${2 * i + 2}`);
    S.wire('pw', [x, YP], hi.d).dot(x, YP, 'pw').wire('ph', hi.s, lo.d).wire('ng', lo.s, [x, YN]).dot(x, YN, 'ng');
    S.wire('sg', hi.g, [x - 34, 150]).wire('sg', lo.g, [x - 34, 320]);
    S.text(x - 38, 153.5, `${p}H`, { a: 'end', c: 'net' }); S.text(x - 38, 323.5, `${p}L`, { a: 'end', c: 'net' });
    S.dot(x, outY[i], 'ph');
  });
  // phase outputs to the motor terminals
  S.wire('ph', [270, 215], [640, 215], [640, 150], [860, 150]);
  S.wire('ph', [380, 235], [740, 235]);
  S.wire('ph', [490, 255], [640, 255], [640, 320], [860, 320]);
  S.text(600, 209, 'A', { c: 'ttl' }); S.text(600, 229, 'B', { c: 'ttl' }); S.text(600, 249, 'C', { c: 'ttl' });
  // back-EMF sensing and the controller
  S.box(510, 330, 120, 96, 'MCU + driver', ['6 gate outputs', 'back-EMF sense', 'shunt amplifier', 'DShot in · TLM out'], { top: true });
  [[550, 215], [570, 235], [590, 255]].forEach(([x, yy]) => S.wire('sd', [x, yy], [x, 330]).dot(x, yy, 'ph'));
  S.wire('sd', [180, YN + 30], [180, 446], [570, 446], [570, 426]); S.text(190, 442, 'shunt voltage → current limit and telemetry');
  S.wire('sd', [180, YN + 22], [180, YN + 30]);
  // delta winding: each phase is R + L, four tooth coils in parallel
  S.frame(660, 110, 300, 260, `JDM-M40 · ${D.Ns} SLOTS / ${D.P} POLES · DELTA`);
  S.res(740, 170, 'd', 'R_AB', `${fmt(Rph * 1000, 1)} mΩ`, { vc: 'val' }); S.ind(740, 215, 'd'); S.wire('ph', [740, 150], [740, 150]).dot(740, 150, 'ph');
  S.wire('ph', [740, 190], [740, 195]);
  S.res(740, 257, 'd', 'R_BC', `${fmt(Rph * 1000, 1)} mΩ`, { vc: 'val' }); S.ind(740, 300, 'd'); S.wire('ph', [740, 235], [740, 237]).wire('ph', [740, 277], [740, 280]).dot(740, 235, 'ph').dot(740, 320, 'ph');
  S.res(860, 195, 'd', 'R_CA', `${fmt(Rph * 1000, 1)} mΩ`, { vc: 'val' }); S.ind(860, 275, 'd'); S.wire('ph', [860, 150], [860, 175]).wire('ph', [860, 215], [860, 255]).wire('ph', [860, 295], [860, 320]);
  S.text(676, 144, 'A', { c: 'ttl' }); S.text(676, 229, 'B', { c: 'ttl' }); S.text(676, 314, 'C', { c: 'ttl' });
  S.note(676, 344, [`each phase: ${D.paths} coils in parallel, ${D.N} turns Ø${fmt(D.d_wire * 1000, 2)}`, `one coil ${fmt(Rcoil * 1000, 0)} mΩ · line to line ${fmt(D.R * 1000, 1)} mΩ hot`]);
  S.note(40, 300, [`Kv ${fmt(D.Kv, 0)} rpm/V`, `Ke ${fmt(D.Ke * 1000, 2)} mV·s/rad`, `A: teeth ${teeth.A.join(' ')}`, `B: teeth ${teeth.B.join(' ')}`, `C: teeth ${teeth.C.join(' ')}`], 'val');
  S.legend(40, 30, [['pw', 'DC +'], ['ng', '0 V'], ['ph', 'phase'], ['sg', 'gate drive'], ['sd', 'sense']]);
  return S.out();
}

export function miniCircuits(c, M, D) {
  return `<article class="chart-card sch-card"><span class="ref">three sheets · values in amber follow your configuration</span><h4>Circuit diagrams</h4>
    <div class="sch-sheets">
      <figure><h5>SHEET 1 · POWER DISTRIBUTION</h5>${miniPower(c, M)}
        <figcaption><b>Every conductor that carries battery current.</b> The packs join on a parallel lead, pass through the anti-spark arming plug and a Hall-effect power module, then fan out on the distribution board. Each ESC gets a low-ESR capacitor at its input pads. The servo BEC takes its feed from the same board and has its own rail and capacitor, so a stalled servo cannot pull the flight controller's supply down.</figcaption></figure>
      <figure><h5>SHEET 2 · FLIGHT-CONTROLLER CONNECTIONS</h5>${miniFc(c, M)}
        <figcaption><b>Pin by pin.</b> TX on one side goes to RX on the other. Port names follow the Pixhawk connector standard; check them against your board's pinout, because the order of pins in each plug differs between makers. The four ESC telemetry wires join into one serial input.</figcaption></figure>
      <figure><h5>SHEET 3 · ESC POWER STAGE AND MOTOR WINDING</h5>${miniEsc(c, M, D)}
        <figcaption><b>What is inside each ESC, and what it drives.</b> Six MOSFETs form three half-bridges; the controller switches them in step with the rotor, which it finds from the voltage on the undriven phase. The motor shown is the JDM-M40 with its three phases joined in delta. With the fans' stock motors the ESC side is the same and the winding values differ. Swapping any two phase wires reverses the fan.</figcaption></figure>
    </div></article>`;
}

// ---------------------------------------------------------------- full-size car: 800 V system
// Assumed for the pre-charge figures: 600 µF of DC-link capacitance in each inverter and a 40 Ω pre-charge resistor.
const C_LINK = 600e-6, R_PRE = 40;
export function hvCircuit(M, F, cells, motor, invEta) {
  const b = M.bH, S = sheet(1260, 650, 'Full-size high-voltage system: battery pack, pyro-fuse, main and pre-charge contactors, isolation monitor, charging, four inverters and motors, DC-DC converter and the 14 V system', 'REV 08.1 · HIGH-VOLTAGE SYSTEM');
  const YP = 80, YN = 540, Ctot = 4 * C_LINK, tau = R_PRE * Ctot;
  const iInv = b.ok ? M.perMotorKW * 1e3 / (motor.eta * invEta) / b.V : NaN;
  // pack
  S.wire('pw', [70, 280], [70, YP], [130, YP]).wire('ng', [70, 360], [70, YN], [225, YN]);
  S.batt(70, 300, 'd'); S.batt(70, 340, 'd');
  S.text(88, 296, 'BT1', { c: 'ttl' }); S.note(88, 310, [`${b.S}s${fmt(b.P, 0)}p`, `${fmt(cells, 0)} cells`, `${Math.round(b.S / 12)} modules`, '12s each']);
  S.box(20, 400, 100, 60, 'BMS master', ['+ 19 slaves', 'JD-200-014'], {}); S.wire('sd', [45, 400], [45, 320], [58, 320]);
  S.frame(120, 20, 305, 550, 'BDU · BATTERY DISCONNECT UNIT · JD-210-001');
  S.fuse(150, YP, 'r', 'F1', 'pyro-fuse');
  S.wire('pw', [170, YP], [225, YP]).dot(200, YP, 'pw');
  S.sw(245, YP, 'r', '', 'K1 main +'); S.wire('pw', [265, YP], [300, YP]).dot(290, YP, 'pw');
  S.wire('pw', [200, YP], [200, 40], [205, 40]); S.sw(225, 40, 'r', 'K3'); S.res(265, 40, 'r', 'R1', `${R_PRE} Ω`); S.wire('pw', [285, 40], [290, 40], [290, YP]);
  S.text(300, 37, 'pre-charge', {}); S.text(300, 49, 'JD-210-004', {});
  S.box(300, 62, 50, 36, 'I', ['Hall']); S.wire('pw', [350, YP], [1090, YP]);
  S.sw(245, YN, 'r', '', 'K2 main −'); S.wire('ng', [265, YN], [1090, YN]);
  S.text(245, YN - 14, 'JD-210-002', { a: 'middle' });
  // isolation monitor
  S.wire('sd', [380, YP], [380, 270]).wire('sd', [380, 330], [380, YN]).dot(380, YP, 'pw').dot(380, YN, 'ng');
  S.box(345, 270, 70, 60, 'IMD', ['isolation', 'monitor']); S.wire('ng', [345, 300], [330, 300]); S.gnd(330, 300, 'chassis');
  // charging
  S.sw(465, 130, 'd', 'K4'); S.sw(465, 490, 'd', 'K5'); S.wire('pw', [465, YP], [465, 110]).wire('pw', [465, 150], [465, 270]).wire('ng', [465, 330], [465, 470]).wire('ng', [465, 510], [465, YN]);
  S.dot(465, YP, 'pw').dot(465, YN, 'ng');
  S.box(430, 270, 70, 60, 'CCS2', ['inlet', 'DC pins']);
  S.fuse(545, 130, 'd', 'F2', '40 A'); S.wire('pw', [545, YP], [545, 110]).wire('pw', [545, 150], [545, 270]).wire('ng', [545, 330], [545, YN]).dot(545, YP, 'pw').dot(545, YN, 'ng');
  S.box(510, 270, 70, 60, 'OBC', ['22 kW', 'JD-210-008']); S.wire('sd', [500, 300], [510, 300]); S.text(505, 262, 'AC', { a: 'middle' });
  S.text(465, 352, 'JD-210-012', { a: 'middle' });
  // four inverters and motors
  ['FL', 'FR', 'RL', 'RR'].forEach((tag, i) => {
    const x = 660 + i * 115;
    S.fuse(x - 20, 130, 'd', `F${i + 3}`, '500 A', { side: 'l' });
    S.wire('pw', [x - 20, YP], [x - 20, 110]).wire('pw', [x - 20, 150], [x - 20, 200]).dot(x - 20, YP, 'pw');
    S.box(x - 45, 200, 90, 76, `INV ${tag}`, ['SiC · 350 kW', `C ${fmt(C_LINK * 1e6, 0)} µF`, 'JD-211-001']);
    S.wire('ng', [x + 32, 276], [x + 32, YN]).dot(x + 32, YN, 'ng');
    for (const dx of [-30, -15, 0]) S.wire('ph', [x + dx, 276], [x + dx, dx === -15 ? 348 : 352]);
    S.motor(x - 15, 372, 24, `M ${tag}`);
    S.text(x - 15, 412, 'axial-flux', { a: 'middle' });
    S.text(x - 15, 425, `${motor.peakKW} kW peak`, { a: 'middle' });
    S.text(x - 15, 438, `${motor.contKW} kW cont.`, { a: 'middle' });
  });
  // DC-DC and the 14 V system
  S.fuse(1090, 130, 'd', 'F7', '30 A', { side: 'l' }); S.wire('pw', [1090, YP], [1090, 110]).wire('pw', [1090, 150], [1090, 200]).wire('ng', [1090, 276], [1090, YN]);
  S.box(1055, 200, 70, 76, 'DC-DC', ['800 → 14 V', 'isolated', 'JD-210-007']);
  S.wire('lv', [1125, 220], [1190, 220]).dot(1160, 220, 'lv').wire('lv', [1160, 220], [1160, 250]).batt(1160, 270, 'd', '', '');
  S.gnd(1160, 290, 'chassis'); S.text(1176, 262, 'BT2', { c: 'ttl' }); S.text(1176, 274, '12 V LFP'); S.text(1176, 286, 'JD-210-009');
  S.wire('ng', [1125, 256], [1135, 256], [1135, 300]); S.gnd(1135, 300, 'chassis');
  S.wire('lv', [1190, 220], [1190, 176]); S.box(1125, 100, 85, 76, '14 V loads', ['3 × FCC', 'actuators', 'pumps, fans', 'JD-400-012']);
  S.text(1128, 212, '14 V', { c: 'net' });
  // figures
  S.note(30, 590, [
    `PACK        ${fmt(b.Voc, 0)} V open circuit · ${fmt(b.Rp * 1000, 0)} mΩ · ${fmt(F.battery, 1)} kWh`,
    `HOVER       ${fmt(M.hoverkW, 0)} kW · ${b.ok ? fmt(b.I, 0) : '—'} A · ${b.ok ? fmt(b.V, 0) : '—'} V on the bus · ${b.ok ? fmt(b.Icell, 0) : '—'} A per cell`,
    `INVERTER    most-loaded motor in hover: ${fmt(M.perMotorKW, 0)} kW at the shaft, ${fmt(iInv, 0)} A from the bus`,
    `PRE-CHARGE  ${fmt(Ctot * 1e3, 1)} mF through ${R_PRE} Ω: τ = ${fmt(tau * 1e3, 0)} ms, 95 % in ${fmt(3 * tau, 2)} s, ${fmt(b.Voc / R_PRE, 0)} A peak, ${fmt(.5 * Ctot * b.Voc ** 2, 0)} J in R1`,
  ], 'val');
  S.legend(700, 596, [['pw', 'HV +'], ['ng', 'HV −'], ['ph', '3-phase'], ['lv', '14 V'], ['sd', 'sense / AC']]);
  return `<article class="chart-card sch-card"><span class="ref">one-line diagram · part numbers from the Rev 08.1 CAD · amber values follow the inputs</span><h4>High-voltage circuit</h4>
    <div class="sch-sheets"><figure>${S.out()}
      <figcaption><b>Start-up order.</b> K2 closes, then K3 charges the inverters' capacitors through R1; when the bus is within a few per cent of pack voltage K1 closes and K3 opens. Closing K1 onto empty capacitors would weld it. <b>Protection.</b> The pyro-fuse F1 cuts the pack on a crash signal or a short; each inverter and converter has its own fuse; the isolation monitor measures resistance from both HV rails to the chassis and opens the contactors if it falls. Neither HV rail is connected to the chassis: only the 14 V system is. <b>Charging.</b> K4 and K5 connect the CCS2 inlet's DC pins straight to the bus for fast charging; AC charging goes through the on-board charger. HV cables JD-212-001 to -004 run from the junction box to the inverters. The pre-charge capacitance and resistor are assumed design values.</figcaption></figure></div></article>`;
}
