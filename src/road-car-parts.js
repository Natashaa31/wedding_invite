/* Where the moving parts sit on the supplied car (artifacts/car-journey/wedding-car.png,
   1976 × 796). Measured from the artwork: each wheel's hub (from its centre cap and nut ring)
   and its tyre radius (hub to the tyre's lowest edge); the loose end of the dupatta, from its
   tip to where Isha's hair crosses it. Shared by the layer builder (scripts/road-car.mjs) and
   the animation (src/road.js). */
export const CAR_PARTS = {
  size: [1976, 796],
  wheels: [
    { c: [474.8, 596.6], r: 151.6 },     // rear
    { c: [1633.0, 596.2], r: 152.7 },    // front
  ],
  // the loose part of the dupatta: box [x, y, w, h]; it is held still from `anchor` rightwards
  dupatta: { box: [0, 70, 640, 230], anchor: 620, tip: 45 },
  ground: 748.5,                           // lowest row of the tyres
};
