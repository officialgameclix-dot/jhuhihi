window.render = t => {
  T = 2.3; CX = 0; CY = 0; TG = { w: W, h: H, d: FB }; FB.fill(P.k);
  skyBG('dusk'); sun(400, 120, 22, 'd5'); clouds(9, 4, 20, 70, 0, 'd4', 'd3');
  ridge(7, 190, 26, 'n2'); temple(330, 176, 90, 46, { roof: 'r2' }); colosseum(150, 196);
  for (let i = 0; i < 12; i++) insula(i * 44 - 20, 214, 40, 2 + i % 3, i + 300, ['o3', 'd2', 'o2', 't4'][i % 4]);
  ground(214, 't4');
  person(110, 272, V('general', { hold: 'sword', raise: true }), { sc: 3, still: true, face: 1 });
  person(390, 272, V('legion', { hold: 'pilum' }), { sc: 3, still: true, face: -1 });
  text('THE ENTIRE', W / 2, 40, 24, P.w, { bold: 700 }); text('HISTORY OF ROME', W / 2, 74, 40, P.y1, { bold: 700 });
  label('2,200 YEARS IN PIXEL ART', W / 2, 108, { bg: 'r5', col: 'w', size: 16, font: 'Pixelify' });
  present();
};
