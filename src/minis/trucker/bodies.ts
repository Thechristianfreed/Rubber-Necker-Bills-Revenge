/** Where the chin and the working hand are in each photo of a body, from the spot the
 *  figure stands on, in game pixels at the size it is drawn; and how far the head tips.
 *  Written by ./cut.py once the photos are cut (docs/cutting.md): until then it is empty,
 *  and the paper stand-ins' own numbers (poses.ts) are used. Keys are the pictures'
 *  names: `trucker_bill_stance`, `trucker_man_yell`. */
export const TRUCKER_BODIES: Record<string, { chin: [number, number]; tilt: number; hand?: [number, number] }> = {};
