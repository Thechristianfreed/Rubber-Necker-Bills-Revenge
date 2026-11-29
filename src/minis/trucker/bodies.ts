/** Where things are in this game's photos. Written by ./cut.py: do not edit by hand.
 *
 *  TRUCKER_PIECES: every photo, under the name of the paper it replaces, how big it is
 *  drawn and where it is pinned. TRUCKER_BODIES: for each pose, where the chin is from the
 *  spot the figure stands on, in game pixels, how far the head tips, how tall the head is
 *  (the trucker's, which is his own), and where the working hand is; `standIn` names the
 *  photo a pose borrows until it has one of its own. TRUCKER_PLACES: the two backdrops,
 *  how big each is drawn, and the rows and columns in them that things are put by. */
import { Piece } from '../kit';

export const TRUCKER_PIECES: Piece[] = [
  { key: 'trucker_bill_mic', file: 'bill-mic.png', scale: 0.4865, anchor: [0.625, 0.993] },
  { key: 'trucker_bill_point', file: 'bill-point.png', scale: 0.4865, anchor: [0.415, 0.993] },
  { key: 'trucker_bill_yell', file: 'bill-yell.png', scale: 0.4865, anchor: [0.548, 0.993] },
  { key: 'trucker_bill_stance', file: 'bill-stance.png', scale: 0.4865, anchor: [0.498, 0.993] },
  { key: 'trucker_bill_knuckles', file: 'bill-knuckles.png', scale: 0.4865, anchor: [0.531, 0.993] },
  { key: 'trucker_bill_neck', file: 'bill-neck.png', scale: 0.4865, anchor: [0.626, 0.994] },
  { key: 'trucker_bill_box', file: 'bill-box.png', scale: 0.4865, anchor: [0.443, 0.993] },
  { key: 'trucker_bill_flex', file: 'bill-flex.png', scale: 0.4865, anchor: [0.537, 0.995] },
  { key: 'trucker_bill_shock', file: 'bill-shock.png', scale: 0.4865, anchor: [0.587, 0.995] },
  { key: 'trucker_bill_cover', file: 'bill-cover.png', scale: 0.4865, anchor: [0.609, 0.993] },
  { key: 'trucker_bill_sorry', file: 'bill-sorry.png', scale: 0.4865, anchor: [0.455, 0.993] },
  { key: 'trucker_bill_shake', file: 'bill-shake.png', scale: 0.4865, anchor: [0.441, 0.993] },
  { key: 'trucker_man_storm', file: 'man-storm.png', scale: 0.4290, anchor: [0.511, 0.994] },
  { key: 'trucker_man_point', file: 'man-point.png', scale: 0.4290, anchor: [0.617, 0.995] },
  { key: 'trucker_man_fist', file: 'man-fist.png', scale: 0.4290, anchor: [0.500, 0.994] },
  { key: 'trucker_man_thumb', file: 'man-thumb.png', scale: 0.4290, anchor: [0.450, 0.994] },
  { key: 'trucker_man_yell', file: 'man-fist.png', scale: 0.4290, anchor: [0.500, 0.994] },
  { key: 'trucker_man_knuckles', file: 'man-thumb.png', scale: 0.4290, anchor: [0.450, 0.994] },
  { key: 'trucker_man_folded', file: 'man-thumb.png', scale: 0.4290, anchor: [0.450, 0.994] },
  { key: 'trucker_man_shake', file: 'man-storm.png', scale: 0.4290, anchor: [0.511, 0.994] },
  { key: 'trucker_man_lunge', file: 'man-storm.png', scale: 0.4290, anchor: [0.511, 0.994] },
  { key: 'trucker_mug', file: 'man-mug.png', h: 210.0, border: 3 },
  { key: 'trucker_desk', file: 'desk.png', h: 136.0, anchor: [0.500, 1.000] },
  { key: 'trucker_radio', file: 'radio.png', h: 40.0, anchor: [0.500, 1.000] },
  { key: 'trucker_mic', file: 'mic.png', h: 50.0, anchor: [0.500, 0.000] },
  { key: 'trucker_cup', file: 'cup.png', h: 26.0, anchor: [0.500, 1.000] },
  { key: 'trucker_clipboard', file: 'clipboard.png', w: 58.0, anchor: [0.500, 1.000] },
  { key: 'trucker_door', file: 'door.png', h: 320.0, anchor: [0.500, 1.000] },
  { key: 'trucker_doorway', file: 'door-open.png', h: 322.2, anchor: [0.276, 0.993] },
  { key: 'trucker_rig', file: 'rig.png', h: 250.0, anchor: [0.500, 1.000] },
  { key: 'trucker_drum', file: 'drum-blue.png', h: 96.0, anchor: [0.500, 1.000] },
  { key: 'trucker_drum_red', file: 'drum-red.png', h: 96.0, anchor: [0.500, 1.000] },
  { key: 'trucker_pallet', file: 'pallets.png', h: 52.0, anchor: [0.500, 1.000] },
  { key: 'trucker_fan0', file: 'fan0.png', h: 100.0, anchor: [0.552, 0.993], border: 1.8 },
  { key: 'trucker_fan1', file: 'fan1.png', h: 100.0, anchor: [0.498, 0.993], border: 1.8 },
  { key: 'trucker_fan2', file: 'fan2.png', h: 100.0, anchor: [0.495, 0.993], border: 1.8 },
  { key: 'trucker_fan3', file: 'fan3.png', h: 100.0, anchor: [0.503, 0.993], border: 1.8 },
  { key: 'trucker_fan4', file: 'fan4.png', h: 100.0, anchor: [0.496, 0.993], border: 1.8 },
  { key: 'trucker_fan5', file: 'fan5.png', h: 100.0, anchor: [0.433, 0.993], border: 1.8 },
];

export const TRUCKER_BODIES: Record<string, { chin: [number, number]; tilt: number; tall?: number; hand?: [number, number]; standIn?: string }> = {
  trucker_bill_mic: { chin: [1.8, -252.0], tilt: 0.07 },
  trucker_bill_point: { chin: [-2.5, -252.5], tilt: 0.00 },
  trucker_bill_yell: { chin: [25.1, -240.8], tilt: 0.00 },
  trucker_bill_stance: { chin: [5.5, -241.8], tilt: 0.00 },
  trucker_bill_knuckles: { chin: [0.2, -254.4], tilt: 0.00 },
  trucker_bill_neck: { chin: [-11.7, -255.9], tilt: -0.13 },
  trucker_bill_box: { chin: [17.6, -240.8], tilt: 0.09 },
  trucker_bill_flex: { chin: [-0.2, -251.5], tilt: 0.00 },
  trucker_bill_shock: { chin: [-21.1, -251.5], tilt: 0.00 },
  trucker_bill_cover: { chin: [11.7, -245.7], tilt: 0.00 },
  trucker_bill_sorry: { chin: [-6.9, -252.5], tilt: 0.00 },
  trucker_bill_shake: { chin: [-1.0, -252.5], tilt: -0.06, hand: [56.4, -183.9] },
  trucker_man_storm: { chin: [-16.9, -209.4], tilt: -0.00, tall: 54.5, hand: [-58.1, -142.0] },
  trucker_man_point: { chin: [-4.5, -221.4], tilt: 0.07, tall: 50.6, hand: [-94.7, -240.5] },
  trucker_man_fist: { chin: [-7.8, -220.5], tilt: 0.14, tall: 51.5 },
  trucker_man_thumb: { chin: [-13.9, -222.7], tilt: 0.13, tall: 49.3 },
  trucker_man_yell: { chin: [-7.8, -220.5], tilt: 0.14, tall: 51.5, standIn: 'fist' },
  trucker_man_knuckles: { chin: [-13.9, -222.7], tilt: 0.13, tall: 49.3, standIn: 'thumb' },
  trucker_man_folded: { chin: [-13.9, -222.7], tilt: 0.13, tall: 49.3, standIn: 'thumb' },
  trucker_man_shake: { chin: [-16.9, -209.4], tilt: -0.00, tall: 54.5, hand: [-58.1, -142.0], standIn: 'storm' },
  trucker_man_lunge: { chin: [-16.9, -209.4], tilt: -0.00, tall: 54.5, hand: [-58.1, -142.0], standIn: 'storm' },
};

export const TRUCKER_PLACES = {
  office: { file: 'office.jpg', scale: 0.7, w: 1966, h: 922, floor: 630, mid: 985, glass: [1003, 320, 1228, 410] },
  yard: { file: 'yard.jpg', scale: 0.72, w: 1913, h: 912, dock: 500, mid: 956 },
};
