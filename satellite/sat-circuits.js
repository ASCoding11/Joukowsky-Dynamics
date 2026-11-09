// Circuit diagrams for the Tideline workbench: the satellite's electrical power system, one transmit / receive
// module of the radar array, and the wiring of the tabletop rail-SAR prototype. Amber values come from the same
// models as the tabs' checks.
import { sheet } from '../schematic.js';
import { fmt } from './sat-util.js';

function epsSheet(P) {
  const m = P.meta, F = P.F, bat = m.battery, YB = 90;
  const S = sheet(1140, 600, 'Tideline electrical power system: three solar strings through peak-power trackers onto an unregulated battery bus, the battery with its fuse and separation switches, and seven switched loads including the thruster and the radar payload', 'TIDELINE · SHEET 1 / 2 · POWER SYSTEM');
  ['Wing panel 1', 'Wing panel 2', 'Body cells'].forEach((name, i) => {
    const y = YB + i * 80;
    S.pv(60, y, 'r', `SA${i + 1}`);
    S.wire('ng', [40, y], [24, y], [24, y + 12]).gnd(24, y + 12);
    S.wire('pw', [80, y], [110, y]); S.diode(130, y, 'r', `D${i + 1}`); S.wire('pw', [150, y], [180, y]);
    S.box(180, y - 20, 84, 40, `MPPT ${i + 1}`, [name]); S.wire('pw', [264, y], [300, y]);
  });
  S.wire('pw', [300, YB + 160], [300, YB], [1062, YB]).dot(300, YB, 'pw').dot(300, YB + 80, 'pw');
  S.text(320, YB - 10, `BATTERY BUS · ${fmt(bat.s * 3.0, 1)}–${fmt(bat.s * 4.2, 1)} V · inside the PCDU (TL-401-003)`, { c: 'grp' });
  // battery string
  S.dot(370, YB, 'pw'); S.wire('pw', [370, YB], [370, 110]);
  S.fuse(370, 130, 'd', 'F1'); S.wire('pw', [370, 150], [370, 160]); S.sw(370, 180, 'd', 'S1'); S.wire('pw', [370, 200], [370, 210]); S.sw(370, 230, 'd', 'S2');
  S.wire('pw', [370, 250], [370, 270]); S.batt(370, 290, 'd', 'BT1'); S.wire('ng', [370, 310], [370, 325]); S.res(370, 345, 'd', 'Rs'); S.gnd(370, 365);
  // switched loads
  const loads = [
    ['Computers', ['2, cold spare', 'TL-401-004']], ['Attitude', ['4 wheels', '3 rods · 2 STR']], ['Radios', ['S-band · AIS', 'L-band relay']],
    ['X-band TX', [`${fmt(F.txW, 0)} W RF`, 'gimbal horn']], ['Heaters', ['array', `${fmt(F.heaterW, 0)} W`]], ['PPU', ['thruster', 'TL-601-003']], ['Payload PU', ['boost · limit', 'TL-801-002']],
  ];
  loads.forEach(([t, subs], i) => {
    const x = 470 + i * 96;
    S.dot(x, YB, 'pw'); S.wire('pw', [x, YB], [x, 120]); S.box(x - 16, 120, 32, 22, 'LCL'); S.wire('pw', [x, 142], [x, 200]);
    S.box(x - 45, 200, 90, 64, t, subs);
    if (i < 5) { S.wire('ng', [x, 264], [x, 278]); S.gnd(x, 278); }
  });
  const xe = 470 + 5 * 96, xp = 470 + 6 * 96;
  S.wire('pw', [xe, 264], [xe, 330]); S.box(xe - 45, 330, 90, 54, 'Hall thruster', ['300 W · 17 mN', 'TL-601-002']); S.wire('ng', [xe, 384], [xe, 398]); S.gnd(xe, 398);
  S.text(xe + 6, 300, '300 V');
  S.wire('pw', [xp, 264], [xp, 400]).dot(xp, 296, 'pw'); S.wire('pw', [xp, 296], [xp + 55, 296], [xp + 55, 310]); S.ecap(xp + 55, 330, 'd', 'C1'); S.gnd(xp + 55, 350);
  S.box(xp - 45, 400, 90, 50, 'Panel boards', ['5 × TL-201-004']); S.wire('pw', [xp, 450], [xp, 480]);
  S.box(xp - 45, 480, 90, 50, `${m.ant.trm} T/R`, [`${fmt(F.trmW, 1)} W peak`]); S.wire('ng', [xp, 530], [xp, 544]); S.gnd(xp, 544);
  S.note(30, 420, [
    `ARRAYS    ${fmt(P.Psun, 0)} W in sunlight at end of life · 3 strings of 96 cells · ${fmt(m.solar.area, 2)} m²`,
    `BATTERY   ${bat.s}s${bat.p}p 18650 · ${fmt(bat.s * bat.V, 1)} V nominal · ${fmt(P.Ebat / 3600, 0)} Wh`,
    `IMAGING   ${fmt(P.dcImg, 0)} W from the bus for ${fmt(P.Ppk / 1000, 1)} kW of RF peak · ${fmt(P.iMax, 1)} A per cell at worst`,
    `BUS LOAD  ${fmt(F.busW, 0)} W continuous · lowest state of charge ${fmt(P.socMin * 100, 0)} %`,
  ], 'val');
  S.note(30, 484, ['S1, S2  separation switches: the bus stays dead until the satellite leaves the launcher.', 'LCL     latching current limiter, a resettable electronic fuse; one per load.',
    'C1      supercapacitor bank: it feeds the radar pulses, so the battery sees the average.', 'Rs      shunt for the battery monitor. All returns meet at one ground point in the PCDU.']);
  S.legend(30, 576, [['pw', 'bus +'], ['ng', 'return']]);
  return S.out();
}

function trmSheet(P) {
  const F = P.F, m = P.meta;
  const S = sheet(1000, 340, 'One transmit / receive module: phase shifter and attenuator in the common path, a T/R switch, driver and GaN power amplifier on transmit, limiter and low-noise amplifier on receive, joined at a circulator to the radiating patch', 'TIDELINE · SHEET 2 / 2 · T/R MODULE');
  S.text(30, 140, 'RF manifold', {}); S.wire('ph', [30, 170], [90, 170]);
  S.box(90, 150, 80, 40, 'Phase shift', ['6 bit']); S.wire('ph', [170, 170], [200, 170]);
  S.box(200, 150, 80, 40, 'Attenuator', ['6 bit']); S.wire('ph', [280, 170], [310, 170]);
  S.box(310, 140, 60, 60, 'T/R', ['switch']);
  S.wire('ph', [370, 155], [400, 155], [400, 110], [434, 110]); S.amp(450, 110, 'r', 'Driver'); S.wire('ph', [466, 110], [534, 110]);
  S.amp(550, 110, 'r', '', `${fmt(F.trmW, 1)} W peak`); S.text(520, 90, 'GaN PA', { a: 'end', c: 'ttl' });
  S.wire('ph', [566, 110], [700, 110], [700, 152]); S.circ(700, 170); S.text(724, 150, 'circulator');
  S.wire('ph', [718, 170], [780, 170]); S.antenna(780, 170); S.text(794, 206, 'patch radiator', { a: 'middle' });
  S.wire('ph', [700, 188], [700, 230], [640, 230]); S.box(580, 212, 60, 36, 'Limiter'); S.wire('ph', [580, 230], [516, 230]);
  S.amp(500, 230, 'l', 'LNA', `NF ${fmt(F.NF, 1)} dB`); S.wire('ph', [484, 230], [400, 230], [400, 185], [370, 185]);
  S.text(418, 104, 'TX', { c: 'net' }); S.text(418, 224, 'RX', { c: 'net' });
  // pulsed drain supply
  S.text(436, 43.5, '28 V from the panel board', { a: 'end' }); S.wire('pw', [440, 40], [500, 40]);
  S.box(500, 20, 100, 40, 'Drain switch', ['pulsed 28 V']); S.wire('pw', [550, 60], [550, 101]);
  S.wire('pw', [600, 40], [640, 40]); S.ecap(640, 60, 'd', 'C1', 'pulse store'); S.gnd(640, 80);
  // control
  S.box(140, 256, 190, 54, 'Control ASIC', ['SPI from the panel controller', 'T/R timing · temperature table']);
  S.wire('sd', [170, 256], [170, 222], [130, 222], [130, 190]).wire('sd', [240, 256], [240, 190]).wire('sd', [300, 256], [300, 222], [340, 222], [340, 200]);
  S.wire('sd', [330, 283], [386, 283], [386, 70], [520, 70], [520, 60]); S.text(394, 280, 'transmit gate');
  S.note(770, 250, [`${m.ant.trm} modules on 5 panels`, `${fmt(P.Ppk / 1000, 1)} kW array peak RF`, `duty ${fmt(F.duty * 100, 0)} % · PAE ${fmt(F.pae * 100, 0)} %`, `${fmt(F.trmW / F.pae, 1)} W DC per module, pulsed`], 'val');
  S.legend(30, 30, [['ph', 'RF'], ['pw', '28 V'], ['sd', 'control']]);
  return S.out();
}

export function satCircuits(P) {
  return `<article class="chart-card sch-card"><span class="ref">part numbers from the Tideline CAD · amber values follow the inputs</span><h4>Circuit diagrams</h4>
    <div class="sch-sheets">
      <figure><h5>SHEET 1 · ELECTRICAL POWER SYSTEM</h5>${epsSheet(P)}
        <figcaption><b>One unregulated bus at battery voltage.</b> Each solar string has its own peak-power tracker and blocking diode, so a shadowed or failed string cannot drain the others. The battery sits on the bus through a fuse and two separation switches in series. Every load is fed through its own latching current limiter, which the computer can switch and which trips by itself on a short. The radar never draws its pulse power from the battery directly: the payload power unit charges a supercapacitor bank between pulses.</figcaption></figure>
      <figure><h5>SHEET 2 · ONE T/R MODULE</h5>${trmSheet(P)}
        <figcaption><b>The array is ${P.meta.ant.trm} of these.</b> The phase shifter and attenuator sit in the path shared by transmit and receive, so one setting steers both beams. On transmit the gallium-nitride amplifier is powered only during the pulse, from a local capacitor. On receive the limiter protects the low-noise amplifier from the module's own transmit leakage and from reflections. The circulator sends transmit power to the patch and the echo to the receiver.</figcaption></figure>
    </div></article>`;
}

// 05 · ground prototype: a Raspberry Pi 5, one TMC2209 stepper driver, two limit switches and a USB radar board.
// GPIO numbers are this build's assignment; any free pins work if rail_scan's pin constants match.
export function railCircuit(cfg) {
  const S = sheet(1000, 530, 'Rail SAR prototype wiring: Raspberry Pi GPIO to the TMC2209 stepper driver, two limit switches, the 12 volt supply with its capacitor, the stepper motor coils and the radar board on USB', 'RAIL SAR · WIRING');
  const PX = 240, DX = 440, DR = 600;
  S.box(40, 50, 200, 400, 'Raspberry Pi 5', ['40-pin header'], { top: true, c: 'hot' });
  S.box(DX, 50, 160, 270, 'TMC2209', ['stepper driver'], { top: true });
  [['3V3', 1, 'VIO', 90, 'lv'], ['GND', 6, 'GND', 120, 'ng'], ['GPIO17', 11, 'STEP', 150, 'sg'], ['GPIO27', 13, 'DIR', 180, 'sg'], ['GPIO22', 15, 'EN', 210, 'sg']].forEach(([pn, num, dn, y, cls]) => {
    S.pin(PX, y, pn, 'r', num); S.pin(DX, y, dn, 'l'); S.wire(cls, [PX, y], [DX, y]);
  });
  S.pin(DX, 250, 'MS1 (open)', 'l'); S.pin(DX, 280, 'MS2 (open)', 'l');
  // limit switches
  S.pin(PX, 290, 'GPIO23', 'r', 16); S.pin(PX, 340, 'GPIO24', 'r', 18); S.pin(PX, 380, 'GND', 'r', 14);
  S.wire('sg', [PX, 290], [300, 290]); S.sw(320, 290, 'r', 'SW1'); S.wire('sg', [PX, 340], [300, 340]); S.sw(320, 340, 'r', 'SW2');
  S.wire('ng', [340, 290], [390, 290], [390, 380], [PX, 380]).wire('ng', [340, 340], [390, 340]).dot(390, 340, 'ng');
  // radar and Pi supply
  S.pin(PX, 420, 'USB 3', 'r'); S.box(DX, 385, 160, 70, '60 GHz FMCW radar', ['dev kit · raw ADC'], { dx: 14 }); S.pin(DX, 420, 'USB', 'l'); S.wire('sd', [PX, 420], [DX, 420]);
  S.box(40, 480, 200, 34, '27 W USB-C supply'); S.wire('lv', [140, 480], [140, 450]);
  // 12 V side
  S.box(800, 60, 150, 90, '12 V supply', ['3 A'], { top: true });
  S.pin(DR, 90, 'VM', 'r'); S.pin(DR, 130, 'GND', 'r'); S.pin(800, 90, '+12 V', 'l'); S.pin(800, 130, '0 V', 'l');
  S.wire('pw', [DR, 90], [800, 90]).wire('ng', [DR, 130], [800, 130]);
  S.ecap(700, 110, 'd', 'C1', '100 µF'); S.dot(700, 90, 'pw').dot(700, 130, 'ng');
  S.frame(690, 174, 160, 142, 'NEMA 17 · 1.8° · 200 STEPS');
  [['OA1', 190], ['OA2', 230], ['OB1', 260], ['OB2', 300]].forEach(([n, y]) => { S.pin(DR, y, n, 'r'); S.wire('ph', [DR, y], [760, y]); });
  S.ind(760, 210, 'd', 'coil A'); S.ind(760, 280, 'd', 'coil B');
  S.note(630, 350, [
    'MS1, MS2 open: 8 microsteps per step, 1,600 per turn',
    '20-tooth GT2 pulley: 40 mm per turn, 0.025 mm per pulse',
    `${fmt(cfg.step, 2)} mm between chirps = ${fmt(cfg.step / .025, 0)} pulses, then ${fmt(cfg.settle, 0)} ms to settle`,
  ], 'val');
  S.note(630, 402, ['SW1 is the home switch, SW2 the far end. Both close to GND;', 'turn on the Pi\'s pull-ups for GPIO23 and GPIO24.',
    'The driver joins the Pi\'s GND to the 12 V supply\'s 0 V.', 'Set the motor current to about 0.8 A with the driver\'s', 'trimmer. Never unplug the motor with the 12 V on.']);
  S.legend(280, 500, [['pw', '12 V'], ['lv', '3.3 / 5 V'], ['ng', '0 V'], ['sg', 'signal'], ['ph', 'coil']]);
  return `<article class="chart-card sch-card"><span class="ref">GPIO numbers with header pin numbers beside them</span><h4>Wiring diagram</h4>
    <div class="sch-sheets"><figure>${S.out()}
      <figcaption><b>Three pins move the carriage.</b> Each pulse on STEP moves it 0.025 mm, DIR sets the direction, and EN low powers the motor. Find the motor's two coils with a multimeter: two wires that show a few ohms between them are one coil, and each coil goes across one letter pair on the driver. C1 sits close to the driver's VM pin and protects it from voltage spikes on the supply lead.</figcaption></figure></div></article>`;
}
