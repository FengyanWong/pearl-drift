// Small pieces of vector cut paper, shared by the dive scene and the log.
(() => {
  'use strict';
  const ink = '#072f40';
  const p = (fill, d, stroke = 'none', w = 0) =>
    `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${w}"/>`;
  const cut = (fill, d, w = 3.5) => p(fill, d, ink, w);
  const line = (colour, w, d) => p('none', d, colour, w);
  const dot = (x, y, r, fill = ink, w = 0) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
  const paired = art => art + '<g transform="translate(120 0) scale(-1 1)">' + art + '</g>';
  const twinkle = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">` +
    p('#fffad2', 'M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11Z') + '</g>';
  const eye = (x, y) => dot(x, y, 5) + dot(x - 1.5, y - 1.6, 1.5, 'white');

  function shell() {
    const scallop = 'M42 92 Q18 76 10 60 Q2 45 16 38 Q14 24 30 23 Q35 10 49 15 Q60 3 71 15 Q85 10 90 23 Q106 24 104 38 Q118 45 110 60 Q102 76 78 92 Q60 105 42 92Z';
    return cut('#fb8966', 'M39 81 L80 81 L90 99 Q91 105 83 104 L65 101 Q60 111 55 101 L37 104 Q29 105 30 99Z') +
      p('#d54b57', 'M36 94 L45 92 L76 92 L84 97 L61 99 L34 100Z') +
      cut('#fb8c72', scallop) +
      paired(
        p('#ffc796', 'M59 97 Q45 79 36 54 L26 26 Q19 27 17 37 Q31 42 59 97Z') +
        p('#ffd4a5', 'M58 95 Q41 80 19 52 L10 45 Q7 51 13 61 Q34 82 58 95Z') +
        p('#d44c5a', 'M60 97 Q42 70 31 23 Q37 39 45 40 Q49 72 60 97Z') +
        p('#e25959', 'M55 94 Q43 82 16 38 Q29 55 39 60Z') +
        p('#ffbd8b', 'M33 24 Q40 12 48 17 L51 44 L47 45 L41 27 Q39 24 33 24Z') +
        p('#d84f58', 'M58 94 L48 15 Q53 27 55 28Z') +
        line('#fff3c1', 4, 'M14 48 L19 55 M22 34 Q22 30 26 30 M37 21 L40 20') +
        dot(31, 64, 2, '#fff3cb') + dot(36, 69, 1.3, '#fff3cb')
      ) +
      p('#ffe1ad', 'M50 17 Q60 6 70 17 Q68 58 60 96 Q52 58 50 17Z') +
      line('#fffbe0', 5, 'M56 21 Q58 17 62 17 M58 32 L58 40') +
      p('#f9a072', 'M56 55 L60 59 L65 54 L60 92Z') +
      line(ink, 3, scallop);
  }

  function pearl() {
    return cut('#ab80eb', 'M30 80 Q5 57 11 40 Q6 27 23 24 Q27 10 41 15 Q49 3 60 12 Q72 3 79 15 Q95 9 98 24 Q114 27 109 40 Q116 61 88 80Z') +
      p('#6e4db2', 'M29 77 Q4 50 21 35 Q26 23 40 27 Q46 14 59 22 Q71 13 79 26 Q94 19 99 36 Q113 50 87 78Z') +
      paired(
        p('#e3acff', 'M54 69 L23 25 Q31 33 35 32Z M55 63 L41 16 Q44 24 49 23Z') +
        line('#f6d6ff', 3.5, 'M17 35 Q16 31 20 30 M29 21 Q32 17 36 19')
      ) +
      cut('#7855c5', 'M11 66 Q19 55 60 55 Q101 55 109 66 Q117 80 103 85 Q101 98 86 98 Q81 109 69 106 Q60 116 50 106 Q37 109 33 98 Q19 97 17 85 Q3 79 11 66Z') +
      p('#cb8cf6', 'M11 71 Q20 79 39 81 L51 105 Q38 105 35 96 L27 85 Q27 90 29 95 Q18 92 18 82 Q9 79 11 71Z M49 84 L69 83 L64 106 Q60 111 56 106Z M84 83 L99 79 Q94 91 86 95 L87 89 L77 104 L70 104Z') +
      cut('#ffd5d9', 'M10 68 Q15 55 60 55 Q105 55 110 68 Q111 81 87 83 Q62 95 33 83 Q9 81 10 68Z', 3) +
      p('#9d60b8', 'M17 69 Q20 61 60 61 Q100 61 103 69 Q99 80 60 82 Q21 80 17 69Z') +
      dot(60, 53, 30, '#9ddae9', 3.5) +
      dot(58, 50, 26, '#f9e1ef') +
      dot(56, 47, 23, '#fffdeb') +
      dot(65, 52, 13, '#ffe9cb') +
      dot(48, 38, 7, 'white') +
      dot(58, 33, 3, 'white') +
      line('#fffef6', 3.5, 'M80 62 Q78 69 72 71') +
      line('#fff7c9', 3, 'M22 77 L32 79 M43 83 Q53 87 63 86') +
      twinkle(89, 27, 1.25) + twinkle(103, 16, .55) + twinkle(24, 48, .9);
  }

  function chest() {
    const coin = (x,y) => dot(x,y,8.5,'#ffcb43',2.3) + dot(x,y,5,'#ed8b25') +
      line('#fff6b2',2.4,`M${x - 6} ${y} q0 -5 5 -6`);
    return cut('#be572e', 'M19 59 L10 38 Q7 22 24 20 L84 13 Q104 13 107 31 L109 51 L39 64Z') +
      cut('#ffbc30', 'M18 57 L11 35 Q9 23 22 22 L73 16 Q88 14 92 25 L98 52Z',3) +
      cut('#783039', 'M23 49 L19 34 Q18 29 26 29 L75 23 Q83 22 85 29 L90 46Z',2.5) +
      p('#e69530', 'M92 23 L103 21 L106 31 L95 34Z') +
      line('#ffef88', 3, 'M21 25 L64 20 M94 18 L99 21') +
      cut('#a94d2c', 'M13 57 L90 44 L111 55 L106 89 L87 104 L18 97Z') +
      p('#ffd029','M23 58 L31 47 L53 39 L65 45 L98 49 L104 60 L78 68Z') +
      coin(36,46) + coin(62,40) + coin(83,47) + coin(49,49) +
      cut('#42dcce','M57 52 L61 42 L73 42 L78 51 L67 64Z',2.6) +
      p('#c5fff6','M62 44 L71 44 L65 50 L60 50Z') +
      coin(95,54) + coin(25,54) + coin(41,56) + coin(77,56) +
      cut('#d86b34', 'M13 56 L87 61 L87 104 L18 97Z',3) +
      line('#893533', 3, 'M17 74 L86 79 L107 67 M17 86 L86 92 L106 79') +
      cut('#ffb82b', 'M11 53 L87 58 L111 50 L111 61 L87 69 L12 64Z',3) +
      cut('#ffbd32','M16 89 L87 95 L106 83 L106 91 L87 105 L17 99Z',2.8) +
      cut('#ffcb37','M15 64 L24 65 L27 99 L18 98Z M76 68 L86 69 L86 104 L76 103Z',2.5) +
      cut('#ffe46c','M40 63 L62 65 L61 84 L52 88 L41 83Z',3) +
      dot(51,73,4) + p(ink,'M50 73 L48 82 L55 82 L53 73Z') +
      line('#fff5b4',2.5,'M17 57 L35 58 M66 61 L81 62 M20 69 L21 76 M80 72 L80 83') +
      twinkle(36,27,1.18) + twinkle(60,10,.62) + twinkle(103,77,.8);
  }

  function jelly() {
    const strand = (d, colour) => line(ink,12,d) + line(colour,6.3,d);
    return strand('M32 60 C34 75 12 81 25 95','#fd75ad') +
      strand('M88 60 C87 75 108 78 97 94','#ff99c2') +
      strand('M51 59 C58 79 32 87 46 106','#ff80c9') +
      strand('M71 59 C67 76 91 88 73 106','#ff90cc') +
      cut('#d84c95','M15 60 Q60 46 105 60 Q103 72 91 69 Q82 83 68 70 Q60 78 52 70 Q39 83 30 69 Q16 72 15 60Z',3) +
      cut('#fc6ba1','M14 56 C15 24 34 10 60 10 C88 10 104 32 106 56 Q109 72 86 62 Q73 73 60 63 Q47 73 34 62 Q10 72 14 56Z') +
      p('#e83d83','M17 49 Q25 57 34 50 Q48 60 59 53 Q76 60 86 50 Q97 55 102 47 Q112 71 86 60 Q72 70 60 61 Q47 70 34 60 Q11 70 17 49Z') +
      p('#ff9eb6','M22 40 Q32 13 61 14 Q88 16 92 36 Q78 22 48 30 Q31 37 22 40Z') +
      line('#ffdecd',5,'M31 30 Q36 24 42 22 M51 19 L54 18') +
      dot(77,27,3,'#ffdbcc') + dot(84,32,2,'#ffccce') +
      eye(42,44) + eye(78,44) +
      line(ink,2.8,'M55 50 Q60 55 65 50') +
      line('#ffbfa9',4,'M30 51 L35 51 M85 51 L90 51');
  }

  function eel() {
    const body = 'M109 32 Q107 59 76 53 C62 49 35 42 32 61 C29 79 47 91 71 81 Q91 73 94 63 Q104 53 103 72 Q97 109 56 109 C13 107 3 79 10 50 C15 27 34 20 59 22 Q72 8 91 16 Q105 18 109 32Z';
    return cut('#42c99a','M11 55 Q6 46 4 32 Q15 36 21 34 Q22 18 32 10 Q45 20 57 12 L68 29Z') +
      cut('#ace84d',body) +
      p('#65c546','M12 52 Q9 85 36 93 C61 101 90 83 100 68 Q96 101 63 107 Q27 109 14 86 Q7 69 12 52Z') +
      p('#f5f696','M109 33 Q98 43 80 38 Q55 33 40 41 C20 49 17 74 35 84 Q59 100 86 76 C69 85 44 90 34 72 C27 50 50 43 72 53 Q101 63 109 33Z') +
      line(ink,3.5,body) +
      cut('#61cf91','M61 52 Q53 61 41 59 Q38 47 48 41 Q55 40 61 44',2.6) +
      line('#cdff87',2.6,'M45 53 L52 48') +
      line('#efffa0',4.5,'M16 53 Q19 40 31 33 M37 30 L44 29 M68 23 Q74 18 82 19') +
      dot(22,65,3.2,'#429f69') + dot(17,74,2.4,'#429f69') + dot(30,89,3,'#429f69') +
      dot(41,97,2.2,'#429f69') + dot(54,100,3,'#429f69') + dot(65,96,1.8,'#429f69') +
      dot(81,31,9.8,'#fffcce',2.9) + eye(84,31) + dot(100,28,1.9) +
      line(ink,3.2,'M107 35 Q96 45 82 40 M81 37 L80 42') +
      p('white','M88 43 L94 43 L90 48Z');
  }

  function crab() {
    return paired(
      line(ink,12,'M38 74 Q19 72 14 84 M40 82 Q25 85 24 96 M46 88 Q34 94 37 104') +
      line('#ee4b33',6,'M38 74 Q19 72 14 84 M40 82 Q25 85 24 96 M46 88 Q34 94 37 104') +
      line(ink,15,'M38 65 Q18 67 21 47') + line('#fa4f35',8,'M38 65 Q18 67 21 47') +
      cut('#ff6637', 'M20 53 Q3 46 6 30 Q8 20 23 13 Q18 23 29 32 Q36 26 33 16 Q50 25 44 40 Q39 53 20 53Z') +
      p('#d63635','M8 34 Q19 45 27 38 Q40 41 43 31 Q45 47 26 51 Q13 50 8 34Z') +
      line('#ffbc69',4,'M12 32 Q11 27 16 23 M39 32 L39 36') +
      line(ink,13,'M46 54 L48 41') + line('#ff753a',7,'M46 54 L48 41')
    ) +
      cut('#ef4432', 'M22 62 Q24 46 60 46 Q96 46 98 62 Q102 75 87 87 Q60 104 33 87 Q18 75 22 62Z') +
      p('#ff7237','M25 65 Q24 50 60 49 Q95 49 94 65 Q81 74 60 73 Q37 74 25 65Z') +
      p('#ffba5c','M37 84 Q61 71 83 84 Q61 100 37 84Z') +
      paired(
        dot(47,41,11,'#fff4c9',3.2) + eye(49,41) +
        line('#ffc072',4,'M29 64 L36 64') +
        dot(36,73,2,'#ff9b48') + dot(41,69,1.5,'#ffae55')
      ) +
      line(ink,3.5,'M52 61 Q60 68 68 61');
  }

  const drawings = new Map(Object.entries({shell, pearl, chest, jelly, eel, crab})
    .map(([id, draw]) => [id, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' + draw() + '</svg>']));
  globalThis.DriftArt = Object.freeze({icon: id => drawings.get(id) || ''});
})();
