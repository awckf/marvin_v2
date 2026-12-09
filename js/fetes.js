// ==========================================================================
//  Modes « fête » : bandeau + décoration des packs, sans toucher au reste du site.
//
//  ▶ Pour changer de mode : modifier la ligne FETE ci-dessous
//    (ou lancer  .scripts/fete.sh <theme> [AAAA-MM-JJ]  qui le fait pour vous).
//    theme   : 'aucun' | 'noel' | 'black-friday'
//              | 'fete-des-meres' | 'fete-des-peres' | 'saint-valentin'
//    jusquau : dernier jour d'affichage (inclus) ; ensuite le mode s'éteint
//              tout seul. null = pas de date de fin.
//
//  ▶ Aperçu sans rien activer : ajouter ?fete=<theme> à l'adresse du site
//    (?fete=aucun pour voir le site sans décoration).
// ==========================================================================
var FETE = { theme: 'noel', jusquau: '2026-12-24' };

(function () {
  var GIFT = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8h1a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Zm-5-2a1 1 0 1 1 0 2h-2V6a1 1 0 0 1 2-1ZM9 5a1 1 0 0 1 2 1v1H9a1 1 0 1 1 0-2Zm-4 4h6v1H5V9Zm2 3h4v7H7v-7Zm10 7h-4v-7h4v7Zm2-9h-6V9h6v1Z\"/></svg>";

  // Icônes du bandeau (héritent de la couleur du thème)
  var ICO = {
    cadeau: GIFT,
    etoile: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/></svg>',
    eclair: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    coeur: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.7C19.5 16.4 12 21 12 21z"/></svg>'
  };

  // Chaque thème : bandeau (icône, titre, message long/court, bouton, compte à rebours)
  // + décorations [cible, dessin, option]. Cibles : 'premium', 'autres', 'tous', 'pack1..3'.
  // cadeau : true = badge « Idée cadeau » sur la séance découverte + option cadeau dans le formulaire
  //          (ruban : texte affiché sur le haut du formulaire)
  // palette : variante de couleurs (Noël : 'rouge' | 'sapin' | 'nuit' ; Black Friday : 'neon' | 'or' | 'rouge' ;
  //           fête des mères : 'rose' | 'lilas' | 'corail' ; fête des pères : 'marine' | 'cognac' | 'ardoise' ;
  //           Saint-Valentin : 'carmin' | 'framboise' | 'champagne')
  // harmonise : true = la séance découverte et les packs prennent les couleurs de l'ambiance
  // trait : style du trait sous le bandeau — 'rayures' | 'lumineux' | 'festons' | 'couture' | 'fanions'
  // compte : 'MM-JJ' = jour J du compte à rebours (sinon la date de fin de FETE, si réglée).
  // promo : [{ carte: titre de la carte, prix: nouveau prix net, plein: nouveau tarif plein, mois: nouveau total mensuel, tag: étiquette sous le prix, ico: petit dessin (SVG.houx…) }]
  //         → l'ancien prix est barré ; l'offre s'arrête avec le mode (date jusquau).
  var THEMES = {
    'noel': {
      cadeau: true, ruban: 'Offrez une séance pour Noël',
      trait: 'rayures', palette: 'rouge',
      label: 'Offre de Noël', ico: 'cadeau', titre: 'Noël',
      msg: 'offrez du sport plutôt qu\'une écharpe de plus', court: 'offrez du sport !',
      cta: 'Carte cadeau', lien: '#contact', compte: '12-24',
      // guirlande tout autour des 3 packs + bonnet sur le Premium
      // tour de carte : 'frame' (guirlande lumineuse), 'sapin' + 'cadre' ou 'coins' (branches), 'mix' (les deux)
      // la carte de l'offre (À la séance) brille : guirlande + sapin léger ; les packs restent calmes : sapin léger
      // (autres variantes à comparer : ?deco=guirlande, sapin, coins, mix, coins-flocons, crescendo-flocons…)
      deco: [['pack1', 'mix'], ['pack2', 'sapin', 'cadre'], ['pack3', 'sapin', 'cadre'], ['premium', 'hat']],
      // prix exceptionnel : ancien prix barré (net Hexa-coop), nouveau prix, tarif plein correspondant
      promo: [{ carte: 'À la séance', prix: '35€', plein: '70€' },
              { carte: 'Pack Essentiel', prix: '32,50€', plein: '65€', mois: '130€/mois', tag: 'Bonnes résolutions' }]
    },
    'black-friday': {
      trait: 'rayures', palette: 'neon', harmonise: true,
      label: 'Offre Black Friday', ico: 'eclair', titre: 'Black Friday',
      msg: 'offre spéciale sur les packs, quelques jours seulement', court: 'offre spéciale packs',
      cta: 'J\'en profite', lien: '#contact',
      deco: [['premium', 'tag']]
    },
    'fete-des-meres': {
      cadeau: true, ruban: 'Un cadeau pour la fête des mères',
      trait: 'rayures', palette: 'rose', harmonise: true,
      label: 'Fête des mères', ico: 'coeur', titre: 'Fête des mères',
      msg: 'offrez-lui un moment rien que pour elle', court: 'un cadeau pour elle',
      cta: 'Séance cadeau', lien: '#contact',
      deco: [['premium', 'flowers']]
    },
    'fete-des-peres': {
      cadeau: true, ruban: 'Un cadeau pour la fête des pères',
      trait: 'rayures', palette: 'marine', harmonise: true,
      label: 'Fête des pères', ico: 'cadeau', titre: 'Fête des pères',
      msg: 'il a assez de cravates, offrez-lui du sport !', court: 'offrez-lui du sport !',
      cta: 'Séance cadeau', lien: '#contact',
      deco: [['premium', 'bowtie']]
    },
    'saint-valentin': {
      cadeau: true, ruban: 'Un cadeau pour la Saint-Valentin',
      trait: 'rayures', palette: 'carmin', harmonise: true,
      label: 'Saint-Valentin', ico: 'coeur', titre: 'Saint-Valentin',
      msg: 'offrez-lui une séance, le cadeau qui fait du bien au cœur', court: 'un cadeau pour le cœur',
      cta: 'Séance cadeau', lien: '#contact', compte: '02-14',
      deco: [['premium', 'heart']]
    }
  };

  var SVG = {
    drop: "<svg viewBox=\"0 0 40 254\"><defs><filter id=\"xhGlow\" x=\"-100%\" y=\"-100%\" width=\"300%\" height=\"300%\"><feGaussianBlur stdDeviation=\"3\"/></filter><radialGradient id=\"xhBy\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".55\" stop-color=\"#F5C451\"/><stop offset=\"1\" stop-color=\"#C98F12\"/></radialGradient><radialGradient id=\"xhBr\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFC2BC\"/><stop offset=\".55\" stop-color=\"#E5574C\"/><stop offset=\"1\" stop-color=\"#A8261E\"/></radialGradient><radialGradient id=\"xhBg\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#F1FFD9\"/><stop offset=\".55\" stop-color=\"#C0FF72\"/><stop offset=\"1\" stop-color=\"#6FB52A\"/></radialGradient><radialGradient id=\"xhBw\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\".55\" stop-color=\"#EAF0E6\"/><stop offset=\"1\" stop-color=\"#A9B4A2\"/></radialGradient><radialGradient id=\"xhBb\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#DDF1FF\"/><stop offset=\".55\" stop-color=\"#7FC8F8\"/><stop offset=\"1\" stop-color=\"#2F86C4\"/></radialGradient></defs><path d=\"M11 0 Q28.4 35.5 11 46 Q28.4 78.5 11 88 Q28.4 117.5 11 126 Q28.4 152.5 11 160 Q28.4 183.5 11 190 Q28.4 209 11 214 Q13 222 10 230\" fill=\"none\" stroke=\"#24301C\" stroke-width=\"1.4\"/><path d=\"M10 0 Q27 34.5 10 46 Q27 77.5 10 88 Q27 116.5 10 126 Q27 151.5 10 160 Q27 182.5 10 190 Q27 208 10 214 Q12 222 9 230\" fill=\"none\" stroke=\"#5E7350\" stroke-width=\"1.3\" stroke-dasharray=\"3 1.5\"/><g class=\"bulb\" transform=\"translate(18.5 28.8) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#E5574C\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBr)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(18.5 72.2) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#F5C451\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBy)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(18.5 111.8) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#C0FF72\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBg)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(18.5 147.2) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#7FC8F8\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBb)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(18.5 178.8) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#EAF0E6\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBw)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(18.5 205) rotate(-18)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#E5574C\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBr)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(9 230) rotate(6)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#F5C451\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBy)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g></svg>",
    garland: "<svg viewBox=\"0 0 300 36\"><defs><filter id=\"xhGlow\" x=\"-100%\" y=\"-100%\" width=\"300%\" height=\"300%\"><feGaussianBlur stdDeviation=\"3\"/></filter><radialGradient id=\"xhBy\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".55\" stop-color=\"#F5C451\"/><stop offset=\"1\" stop-color=\"#C98F12\"/></radialGradient><radialGradient id=\"xhBr\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFC2BC\"/><stop offset=\".55\" stop-color=\"#E5574C\"/><stop offset=\"1\" stop-color=\"#A8261E\"/></radialGradient><radialGradient id=\"xhBg\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#F1FFD9\"/><stop offset=\".55\" stop-color=\"#C0FF72\"/><stop offset=\"1\" stop-color=\"#6FB52A\"/></radialGradient><radialGradient id=\"xhBw\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\".55\" stop-color=\"#EAF0E6\"/><stop offset=\"1\" stop-color=\"#A9B4A2\"/></radialGradient><radialGradient id=\"xhBb\" cx=\".4\" cy=\".35\" r=\".75\"><stop offset=\"0\" stop-color=\"#DDF1FF\"/><stop offset=\".55\" stop-color=\"#7FC8F8\"/><stop offset=\"1\" stop-color=\"#2F86C4\"/></radialGradient></defs><path d=\"M0 3.2 Q30 21.6 60 3.2 Q90 21.6 120 3.2 Q150 21.6 180 3.2 Q210 21.6 240 3.2 Q270 21.6 300 3.2\" fill=\"none\" stroke=\"#24301C\" stroke-width=\"1.4\"/><path d=\"M0 2 Q30 20 60 2 Q90 20 120 2 Q150 20 180 2 Q210 20 240 2 Q270 20 300 2\" fill=\"none\" stroke=\"#5E7350\" stroke-width=\"1.3\" stroke-dasharray=\"3 1.5\"/><g class=\"bulb\" transform=\"translate(18 9.56) rotate(7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#F5C451\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBy)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(42 9.56) rotate(-7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#E5574C\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBr)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(78 9.56) rotate(7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#C0FF72\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBg)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(102 9.56) rotate(-7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#EAF0E6\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBw)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(138 9.56) rotate(7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#7FC8F8\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBb)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(162 9.56) rotate(-7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#F5C451\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBy)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(198 9.56) rotate(7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#E5574C\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBr)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(222 9.56) rotate(-7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#C0FF72\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBg)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(258 9.56) rotate(7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#EAF0E6\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBw)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g><g class=\"bulb\" transform=\"translate(282 9.56) rotate(-7)\"><circle class=\"glow\" cx=\"0\" cy=\"11\" r=\"6.5\" fill=\"#7FC8F8\" filter=\"url(#xhGlow)\"/><rect x=\"-2.3\" y=\"0\" width=\"4.6\" height=\"4.5\" rx=\"1\" fill=\"#2E4D1F\"/><path d=\"M0 0 C3.6 0 4.6 5 3.2 9 C2.3 11.6 1.1 13.2 0 14.2 C-1.1 13.2 -2.3 11.6 -3.2 9 C-4.6 5 -3.6 0 0 0 Z\" transform=\"translate(0 4)\" fill=\"url(#xhBb)\"/><ellipse cx=\"-1.3\" cy=\"8.6\" rx=\".9\" ry=\"2.2\" fill=\"#FFFFFF\" opacity=\".7\"/></g></svg>",
    bow: "<svg viewBox=\"0 0 60 42\"><path d=\"M30 18 L18 40 L23 39 L25 43 L31 22 Z\" fill=\"#B23A33\"/><path d=\"M30 18 L42 40 L37 39 L35 43 L29 22 Z\" fill=\"#B23A33\"/><path d=\"M30 18 C22 4 6 2 6 12 C6 20 20 21 30 18 Z\" fill=\"#D94A41\"/><path d=\"M30 18 C38 4 54 2 54 12 C54 20 40 21 30 18 Z\" fill=\"#D94A41\"/><path d=\"M12 11 C14 8 20 8 25 13\" fill=\"none\" stroke=\"#F08A82\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M48 11 C46 8 40 8 35 13\" fill=\"none\" stroke=\"#F08A82\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><ellipse cx=\"30\" cy=\"18\" rx=\"5\" ry=\"4.5\" fill=\"#B23A33\"/></svg>",
    hat: "<svg viewBox=\"0 0 104 104\"><defs><linearGradient id=\"xhRed\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#F26A5F\"/><stop offset=\".5\" stop-color=\"#D23F36\"/><stop offset=\"1\" stop-color=\"#8E211C\"/></linearGradient><linearGradient id=\"xhFur\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\".6\" stop-color=\"#F1F4EE\"/><stop offset=\"1\" stop-color=\"#C8D0C3\"/></linearGradient><radialGradient id=\"xhPom\" cx=\".35\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\".6\" stop-color=\"#EEF1EB\"/><stop offset=\"1\" stop-color=\"#BFC8BA\"/></radialGradient><linearGradient id=\"xhLeaf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3F8F3A\"/><stop offset=\"1\" stop-color=\"#1F5A22\"/></linearGradient><radialGradient id=\"xhBerry\" cx=\".35\" cy=\".3\" r=\".7\"><stop offset=\"0\" stop-color=\"#FF8A80\"/><stop offset=\"1\" stop-color=\"#B71C1C\"/></radialGradient></defs><path d=\"M13 84 C16 58 28 30 47 18 C59 10 74 9 82 15 C88 20 91 30 91 41 C91 48 90 54 88 59 C86 50 83 43 79 41 C76 40 75 45 77 53 C79 63 82 74 84 84 Z\" fill=\"url(#xhRed)\"/><path d=\"M60 11 C70 8 77 10 82 15 C88 20 91 30 91 41 C91 48 90 54 88 59 C86 50 83 43 79 41 C76 28 69 17 60 11 Z\" fill=\"#5E1410\" opacity=\".42\"/><path d=\"M79 41 C76 40 75 45 77 53 C79 63 82 74 84 84 L78 84 C75 72 73 58 74 48 C74 43 76 40 79 41 Z\" fill=\"#5E1410\" opacity=\".3\"/><path d=\"M40 74 C42 60 47 46 56 34\" fill=\"none\" stroke=\"#7A1A15\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".35\"/><path d=\"M56 76 C57 64 60 52 66 42\" fill=\"none\" stroke=\"#7A1A15\" stroke-width=\"1.3\" stroke-linecap=\"round\" opacity=\".3\"/><path d=\"M22 72 C23 53 31 35 45 23\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".2\"/><path d=\"M48 19 C52 16 56 14 60 13\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".35\"/><path d=\"M10 76 Q48 86 86 76 L86 72 Q48 81 10 72 Z\" fill=\"#5E1410\" opacity=\".35\"/><path d=\"M8 75 Q12 78.4 16.9 76.6 Q21 79.8 25.8 77.8 Q30 80.8 34.7 78.6 Q39 81.4 43.6 79 Q48 81.6 52.4 79 Q57 81.4 61.3 78.6 Q66 80.8 70.2 77.8 Q75 79.8 79.1 76.6 Q84 78.4 88 75 C95 76 95 89 88 90 Q83 88.5 79.1 92 Q74.2 90.2 70.2 93.5 Q65.5 91.4 61.3 94.4 Q56.7 92.2 52.4 94.9 Q48 92.4 43.6 94.9 Q39.3 92.2 34.7 94.4 Q30.5 91.4 25.8 93.5 Q21.8 90.2 16.9 92 Q13 88.5 8 90 C1 89 1 76 8 75 Z\" fill=\"url(#xhFur)\"/><g fill=\"none\" stroke=\"#B3BDAD\" stroke-width=\"1.1\" stroke-linecap=\"round\" opacity=\".75\"><path d=\"M15 84 q3 -2 6 0\"/><path d=\"M27 86 q3 -2 6 0\"/><path d=\"M40 89 q3 -2 6 0\"/><path d=\"M54 89 q3 -2 6 0\"/><path d=\"M67 86 q3 -2 6 0\"/><path d=\"M79 82 q3 -2 6 0\"/><path d=\"M21 91 q3 2 6 0\"/><path d=\"M47 95 q3 2 6 0\"/><path d=\"M72 92 q3 2 6 0\"/></g><g transform=\"translate(22 80) rotate(-28)\"><path d=\"M-7.5 -0 Q-5.6 0.5 -3.8 -2.2 Q-1.9 -1 0 -3.1 Q1.9 -1 3.8 -2.2 Q5.6 0.5 7.5 -0 Q5.6 -0.5 3.8 2.2 Q1.9 1 0 3.1 Q-1.9 1 -3.8 2.2 Q-5.6 -0.5 -7.5 0 Z\" fill=\"url(#xhLeaf)\"/><path d=\"M-6.5 0 L6.5 0\" stroke=\"#9BD07A\" stroke-width=\".7\" opacity=\".8\"/></g><g transform=\"translate(35 82) rotate(22)\"><path d=\"M-7.5 -0 Q-5.6 0.5 -3.8 -2.2 Q-1.9 -1 0 -3.1 Q1.9 -1 3.8 -2.2 Q5.6 0.5 7.5 -0 Q5.6 -0.5 3.8 2.2 Q1.9 1 0 3.1 Q-1.9 1 -3.8 2.2 Q-5.6 -0.5 -7.5 0 Z\" fill=\"url(#xhLeaf)\"/><path d=\"M-6.5 0 L6.5 0\" stroke=\"#9BD07A\" stroke-width=\".7\" opacity=\".8\"/></g><circle cx=\"27\" cy=\"83\" r=\"3\" fill=\"url(#xhBerry)\"/><circle cx=\"31.5\" cy=\"85.5\" r=\"2.8\" fill=\"url(#xhBerry)\"/><circle cx=\"31\" cy=\"80.5\" r=\"2.6\" fill=\"url(#xhBerry)\"/><path d=\"M99 61 Q96.8 63 97.9 65.8 Q95 66.6 94.9 69.6 Q91.9 69.1 90.4 71.7 Q88 70 85.6 71.7 Q84.1 69.1 81.1 69.6 Q81 66.6 78.1 65.8 Q79.2 63 77 61 Q79.2 59 78.1 56.2 Q81 55.4 81.1 52.4 Q84.1 52.9 85.6 50.3 Q88 52 90.4 50.3 Q91.9 52.9 94.9 52.4 Q95 55.4 97.9 56.2 Q96.8 59 99 61 Z\" fill=\"url(#xhPom)\"/><path d=\"M94.2 61.7 Q92.1 63.1 91.5 65.5 Q89 65.4 87.1 67 Q85.2 65.4 82.7 65.6 Q82 63.2 79.9 61.9 Q80.8 59.6 79.8 57.3 Q81.9 55.9 82.5 53.5 Q85 53.6 86.9 52 Q88.8 53.6 91.3 53.4 Q92 55.8 94.1 57.1 Q93.2 59.4 94.2 61.7 Z\" fill=\"#FFFFFF\" opacity=\".55\"/><path d=\"M82 56 q3 -3.5 8 -2\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></svg>",
    tag: "<svg viewBox=\"0 0 60 112\"><path d=\"M30 0 C26 8 34 14 30 24\" fill=\"none\" stroke=\"#A8B3A0\" stroke-width=\"1.3\"/><path d=\"M14 34 L30 22 L46 34 L46 104 Q46 110 40 110 L20 110 Q14 110 14 104 Z\" fill=\"#0D0F0A\" stroke=\"currentColor\" stroke-width=\"1.6\"/><circle cx=\"30\" cy=\"32\" r=\"3.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/><g font-family=\"Raleway, Arial, sans-serif\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#F4F7F2\"><text x=\"30\" y=\"56\" font-size=\"8.5\" letter-spacing=\".3\">BLACK</text><text x=\"30\" y=\"68\" font-size=\"7.6\" fill=\"currentColor\">FRIDAY</text></g><path d=\"M22 80 L38 80\" stroke=\"#3B4A30\" stroke-width=\"1\"/><path d=\"M30 86 l2.4 5 5.4 .6 -4 3.7 1.1 5.4 -4.9 -2.7 -4.9 2.7 1.1 -5.4 -4 -3.7 5.4 -.6 Z\" fill=\"currentColor\"/></svg>",
    bowtie: "<svg viewBox=\"0 0 84 44\"><defs><linearGradient id=\"xhTie\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3A5F9E\"/><stop offset=\"1\" stop-color=\"#1B3361\"/></linearGradient><pattern id=\"xhDots\" width=\"9\" height=\"9\" patternUnits=\"userSpaceOnUse\"><circle cx=\"4.5\" cy=\"4.5\" r=\"1.5\" fill=\"#C0FF72\" opacity=\".85\"/></pattern></defs><path d=\"M42 22 C32 9 15 2 6 6 C1 13 1 31 6 38 C15 42 32 35 42 22 Z\" fill=\"url(#xhTie)\"/><path d=\"M42 22 C52 9 69 2 78 6 C83 13 83 31 78 38 C69 42 52 35 42 22 Z\" fill=\"url(#xhTie)\"/><path d=\"M42 22 C32 9 15 2 6 6 C1 13 1 31 6 38 C15 42 32 35 42 22 Z\" fill=\"url(#xhDots)\"/><path d=\"M42 22 C52 9 69 2 78 6 C83 13 83 31 78 38 C69 42 52 35 42 22 Z\" fill=\"url(#xhDots)\"/><path d=\"M10 12 C16 9 26 12 33 18\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".3\"/><rect x=\"35\" y=\"14\" width=\"14\" height=\"16\" rx=\"4.5\" fill=\"#152A52\"/><rect x=\"37\" y=\"16\" width=\"5\" height=\"5\" rx=\"2\" fill=\"#FFFFFF\" opacity=\".18\"/></svg>",
    flowers: "<svg viewBox=\"0 0 80 84\"><defs><linearGradient id=\"xhT1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFC1D9\"/><stop offset=\"1\" stop-color=\"#E8609A\"/></linearGradient><linearGradient id=\"xhT2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFB3A8\"/><stop offset=\"1\" stop-color=\"#D94A41\"/></linearGradient><linearGradient id=\"xhT3\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF0B8\"/><stop offset=\"1\" stop-color=\"#F0A93E\"/></linearGradient></defs><g fill=\"none\" stroke=\"#3E7D32\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M40 80 C38 60 30 44 22 30\"/><path d=\"M40 80 C40 58 41 40 42 22\"/><path d=\"M40 80 C44 60 52 46 60 34\"/></g><path d=\"M38 70 C28 64 22 54 22 46 C30 52 36 60 38 70 Z\" fill=\"#4E9A3E\"/><path d=\"M42 72 C52 66 58 56 59 48 C51 54 45 62 42 72 Z\" fill=\"#4E9A3E\"/><g transform=\"translate(22 30) rotate(-22)\"><path d=\"M-8 0 C-8 -11 -5 -15 -3.5 -18 L0 -12 L3.5 -18 C5 -15 8 -11 8 0 C8 6 -8 6 -8 0 Z\" fill=\"url(#xhT1)\"/><path d=\"M-3 -2 C-3 -8 -1 -12 0 -13 C1 -12 3 -8 3 -2\" fill=\"none\" stroke=\"#B83A72\" stroke-width=\"1\" opacity=\".6\"/></g><g transform=\"translate(42 22) rotate(0)\"><path d=\"M-8 0 C-8 -11 -5 -15 -3.5 -18 L0 -12 L3.5 -18 C5 -15 8 -11 8 0 C8 6 -8 6 -8 0 Z\" fill=\"url(#xhT2)\"/><path d=\"M-3 -2 C-3 -8 -1 -12 0 -13 C1 -12 3 -8 3 -2\" fill=\"none\" stroke=\"#9E2A24\" stroke-width=\"1\" opacity=\".6\"/></g><g transform=\"translate(60 34) rotate(24)\"><path d=\"M-8 0 C-8 -11 -5 -15 -3.5 -18 L0 -12 L3.5 -18 C5 -15 8 -11 8 0 C8 6 -8 6 -8 0 Z\" fill=\"url(#xhT3)\"/><path d=\"M-3 -2 C-3 -8 -1 -12 0 -13 C1 -12 3 -8 3 -2\" fill=\"none\" stroke=\"#B87412\" stroke-width=\"1\" opacity=\".6\"/></g><path d=\"M33 66 L47 66 L46 72 L34 72 Z\" fill=\"#F7A1C4\"/><path d=\"M40 69 C34 62 27 63 29 68 C30 71 36 70 40 69 C44 70 50 71 51 68 C53 63 46 62 40 69 Z\" fill=\"#E8609A\"/><path d=\"M39 70 L35 79 M41 70 L45 79\" stroke=\"#E8609A\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>",
    houx: "<svg viewBox=\"0 0 40 30\"><path d=\"M19 17 C14 9 6 9 2 12 C5 13 5 16 3 18 C6 18 8 20 8 23 C11 20 15 20 19 17Z\" fill=\"#2F8F4E\"/><path d=\"M19 17 C14 9 6 9 2 12\" fill=\"none\" stroke=\"#1D6B36\" stroke-width=\"1\"/><path d=\"M21 17 C26 9 34 9 38 12 C35 13 35 16 37 18 C34 18 32 20 32 23 C29 20 25 20 21 17Z\" fill=\"#3BA55C\"/><path d=\"M21 17 C26 9 34 9 38 12\" fill=\"none\" stroke=\"#1D6B36\" stroke-width=\"1\"/><circle cx=\"17\" cy=\"19\" r=\"4\" fill=\"#E2362F\"/><circle cx=\"23.5\" cy=\"19.5\" r=\"4\" fill=\"#D42A24\"/><circle cx=\"20\" cy=\"14.5\" r=\"4\" fill=\"#F04A3F\"/><circle cx=\"18.6\" cy=\"13.2\" r=\"1.2\" fill=\"#fff\" opacity=\".7\"/><circle cx=\"15.8\" cy=\"17.8\" r=\"1\" fill=\"#fff\" opacity=\".6\"/></svg>",
    heart: "<svg viewBox=\"0 0 92 78\"><defs><linearGradient id=\"xhHv\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF97AA\"/><stop offset=\".55\" stop-color=\"#E8335A\"/><stop offset=\"1\" stop-color=\"#A3123A\"/></linearGradient></defs><line x1=\"7\" y1=\"64\" x2=\"82\" y2=\"14\" stroke=\"#EAD3A0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M10 62 L5 56 M10 62 L16 66 M15 58.7 L10 52.7 M15 58.7 L21 62.7\" stroke=\"#FF97AA\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path transform=\"translate(19 9) scale(2.25)\" fill=\"url(#xhHv)\" d=\"M12 21s-7.5-4.6-9.6-9.3C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.7C19.5 16.4 12 21 12 21z\"/><ellipse cx=\"34\" cy=\"27\" rx=\"6\" ry=\"3.6\" transform=\"rotate(-35 34 27)\" fill=\"#fff\" opacity=\".35\"/><path d=\"M66 24.7 L82 14\" stroke=\"#EAD3A0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M88 10 L77.8 12.2 L82.4 19.1 Z\" fill=\"#EAD3A0\"/><path transform=\"translate(70 30) scale(.62)\" fill=\"#FF97AA\" d=\"M12 21s-7.5-4.6-9.6-9.3C.9 7.9 3.3 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.7 0 6.1 3.9 4.6 7.7C19.5 16.4 12 21 12 21z\"/></svg>"
  };

  var bar = document.getElementById('feteBar');
  if (!bar) return;

  // Thème : forcé par ?fete=..., sinon celui de FETE s'il n'est pas expiré.
  var forced = /[?&]fete=([a-z-]+)/.exec(location.search);
  var name = forced ? forced[1] : FETE.theme;
  if (!forced && FETE.jusquau) {
    var p = FETE.jusquau.split('-');
    if (new Date() >= new Date(+p[0], +p[1] - 1, +p[2] + 1)) name = 'aucun';
  }
  var theme = THEMES[name];
  if (!theme) return;

  // Compte à rebours : jours restants jusqu'au jour J (inclus)
  function joursRestants(theme) {
    var now = new Date(), cible = null;
    if (theme.compte) {
      var m = theme.compte.split('-');
      cible = new Date(now.getFullYear(), +m[0] - 1, +m[1]);
    } else if (FETE.jusquau && !forced) {
      var p = FETE.jusquau.split('-');
      cible = new Date(+p[0], +p[1] - 1, +p[2]);
    }
    if (!cible) return null;
    var auj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var n = Math.round((cible - auj) / 864e5);
    return n >= 0 && n <= 60 ? n : null;
  }
  function barHTML(t) {
    var n = joursRestants(t), compte = '';
    if (n !== null) {
      var txt = n === 0 ? 'Dernier jour' : (t.compte ? 'J-' + n : 'Plus que ' + n + ' j');
      compte = '<span class="fete-count">' + txt + '</span>';
    }
    // ligne 1 : icône, titre, message, compte à rebours — ligne 2 (téléphone) : le bouton
    return '<span class="fete-l1"><span class="fete-ico">' + ICO[t.ico] + '</span>' +
      '<span class="fete-title">' + t.titre + '</span>' +
      '<span class="fete-msg">' + t.msg + '</span>' +
      '<span class="fete-msg-court">' + t.court + '</span>' + compte + '</span>' +
      '<a class="fete-cta" href="' + t.lien + '">' + t.cta + '<span aria-hidden="true"> →</span></a>';
  }

  // Rangée de fanions sous le bandeau, aux deux couleurs du thème
  function fanions(el) {
    var cs = getComputedStyle(el), c1 = cs.getPropertyValue('--fete-c1').trim(), c2 = cs.getPropertyValue('--fete-c2').trim();
    el.insertAdjacentHTML('beforeend',
      '<svg class="fete-fanions" aria-hidden="true"><defs><pattern id="xhFan" width="28" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M0 1.5 Q7 3 14 1.5 T28 1.5" fill="none" stroke="#A8B3A0" stroke-width=".8"/>' +
      '<path d="M2 1.8 L12 1.8 L7 11 Z" fill="' + c1 + '"/><path d="M16 1.8 L26 1.8 L21 11 Z" fill="' + c2 + '"/>' +
      '</pattern></defs><rect width="100%" height="12" fill="url(#xhFan)"/></svg>');
  }

  // Palette de couleurs (aperçu : ?palette=rouge|sapin|nuit), posée aussi sur <html>
  // pour que les packs prennent les couleurs du thème (voir css/fetes.css)
  var fp = /[?&]palette=([a-z]+)/.exec(location.search);
  var pal = fp ? fp[1] : theme.palette;
  document.documentElement.classList.add('fete-' + name);
  if (pal) document.documentElement.classList.add('fete-pal-' + pal);
  if (theme.harmonise) document.documentElement.classList.add('fete-th');

  // Bandeau : toujours affiché ; il peut être replié en une fine bande (choix mémorisé, ignoré en aperçu forcé)
  var key = 'feteBarRepli-' + name;
  var replie = false;
  try { replie = !forced && (localStorage.getItem(key) === '1' || localStorage.getItem('feteBarClosed-' + name) === '1'); } catch (e) {}
  {
    bar.className = 'fete-bar fete-bar--' + name + (pal ? ' fete-pal--' + pal : '');
    bar.setAttribute('aria-label', theme.label);
    document.getElementById('feteText').innerHTML = barHTML(theme);
    var ft = /[?&]trait=([a-z]+)/.exec(location.search);
    bar.setAttribute('data-trait', ft ? ft[1] : (theme.trait || 'rayures'));
    bar.hidden = false;
    if (bar.getAttribute('data-trait') === 'fanions') fanions(bar);
    // Bandeau collé en haut avec l'en-tête : sa hauteur (--fete-h) décale l'en-tête et les ancres
    var root = document.documentElement;
    root.classList.add('fete-bar-on');
    // hauteur exacte (décimales comprises) : un arrondi laissait un liseré entre bandeau et en-tête
    var hauteur = function () { root.style.setProperty('--fete-h', (bar.hidden ? 0 : bar.getBoundingClientRect().height) + 'px'); };
    hauteur();
    if ('ResizeObserver' in window) new ResizeObserver(hauteur).observe(bar);
    else window.addEventListener('resize', hauteur);
    // Téléphone : version compacte sur une ligne dès qu'on a défilé (seuils écartés pour éviter le clignotement)
    var compact = function () {
      var y = window.scrollY || window.pageYOffset;
      var avant = root.classList.contains('fete-bar-compact');
      if (y > 120) root.classList.add('fete-bar-compact');
      else if (y < 30) root.classList.remove('fete-bar-compact');
      if (avant !== root.classList.contains('fete-bar-compact')) hauteur(); // tout de suite, sans attendre l'observateur
    };
    window.addEventListener('scroll', compact, { passive: true });
    compact();
    // Replier / déplier : flèche à droite ; replié, il ne reste qu'une languette en haut (icône + flèche)
    var btn = bar.querySelector('.fete-bar-close');
    btn.innerHTML = '<span class="fete-tab-ico" aria-hidden="true">' + ICO[theme.ico] + '</span><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function plier(oui, memo) {
      root.classList.toggle('fete-bar-repli', oui);
      btn.setAttribute('aria-expanded', oui ? 'false' : 'true');
      btn.setAttribute('aria-label', oui ? 'Afficher l\'annonce' : 'Masquer l\'annonce');
      if (memo) try { localStorage.setItem(key, oui ? '1' : '0'); localStorage.removeItem('feteBarClosed-' + name); } catch (e) {}
      hauteur();
    }
    plier(replie, false);
    btn.addEventListener('click', function (e) { e.stopPropagation(); plier(!root.classList.contains('fete-bar-repli'), true); });
    // Retour à l'accueil (menu ou logo) : le bandeau réapparaît
    // (délégation : le script est chargé avant l'en-tête)
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#accueil"]');
      if (a && root.classList.contains('fete-bar-repli')) plier(false, true);
    });
  }

  // Décorations des packs
  var uid = 0;
  function put(card, kind, extra) {
    var d = document.createElement('div');
    d.className = 'xdeco xdeco-' + kind + (extra ? ' ' + extra : '');
    d.setAttribute('aria-hidden', 'true');
    var n = ++uid; // identifiants SVG uniques par instance
    d.innerHTML = SVG[kind].replace(/(id="|url\(#)(xh\w+)/g, '$1$2' + n);
    card.appendChild(d);
  }

  // Guirlande « cadre » : suit tout le bord arrondi d'une carte, recalculée à sa taille.
  var FRAME_COLORS = [['#FFF3C4','#F5C451','#C98F12'],['#FFC2BC','#E5574C','#A8261E'],['#F1FFD9','#C0FF72','#6FB52A'],['#FFFFFF','#EAF0E6','#A9B4A2'],['#DDF1FF','#7FC8F8','#2F86C4']];
  function frameSVG(w, h, n, mode, style) {
    var P = 22, R = 14, STEP = 46, r = function (v) { return Math.round(v * 10) / 10; };
    var x0 = P, y0 = P, x1 = P + w, y1 = P + h;
    // tronçons du contour (sens horaire) : droites et quarts de cercle
    var segs = [
      ['l', x0 + R, y0, x1 - R, y0], ['a', x1 - R, y0 + R, -90, 0],
      ['l', x1, y0 + R, x1, y1 - R], ['a', x1 - R, y1 - R, 0, 90],
      ['l', x1 - R, y1, x0 + R, y1], ['a', x0 + R, y1 - R, 90, 180],
      ['l', x0, y1 - R, x0, y0 + R], ['a', x0 + R, y0 + R, 180, 270]
    ];
    var lens = segs.map(function (s) { return s[0] === 'l' ? Math.hypot(s[3] - s[1], s[4] - s[2]) : Math.PI * R / 2; });
    var total = lens.reduce(function (a, b) { return a + b; }, 0);
    function at(d) { // point + tangente à la distance d
      d = ((d % total) + total) % total;
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i];
        if (d <= lens[i]) {
          var t = d / lens[i];
          if (s[0] === 'l') return [s[1] + (s[3] - s[1]) * t, s[2] + (s[4] - s[2]) * t, (s[3] - s[1]) / lens[i], (s[4] - s[2]) / lens[i]];
          var a = (s[3] + (s[4] - s[3]) * t) * Math.PI / 180;
          return [s[1] + R * Math.cos(a), s[2] + R * Math.sin(a), -Math.sin(a), Math.cos(a)];
        }
        d -= lens[i];
      }
    }
    // portion du contour à garnir : 'top' = haut (coins compris), 'top-right' = haut + côté droit, 'full' = tout
    var arc = Math.PI * R / 2, from = 0, to = total, closed = true;
    if (mode === 'top') { from = -arc; to = lens[0] + arc; closed = false; }
    if (mode === 'top-right') { from = -arc; to = lens[0] + arc + lens[2] + arc; closed = false; }
    var span = to - from;
    var count = Math.max(3, Math.round(span / STEP)), step = span / (closed ? count : count - 1);
    // fil ondulé (vers l'extérieur entre deux ampoules)
    var wire = '', wire2 = '';
    for (var d = from; d <= to + 0.1; d += 3) {
      var q = at(d), k = Math.sin(Math.PI * (((d - from) % step) / step)) * 3.2; // normale extérieure = (ty, -tx)
      wire += (d > from ? ' L' : 'M') + r(q[0] + q[3] * k) + ' ' + r(q[1] - q[2] * k);
      wire2 += (d > from ? ' L' : 'M') + r(q[0] + q[3] * (k + 1.2)) + ' ' + r(q[1] - q[2] * (k + 1.2));
    }
    var defs = '<defs>', bulbs = '';
    FRAME_COLORS.forEach(function (c, i) {
      defs += '<radialGradient id="xhF' + i + '_' + n + '" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient>' +
              '<radialGradient id="xhH' + i + '_' + n + '"><stop offset="0" stop-color="' + c[1] + '" stop-opacity=".85"/><stop offset="1" stop-color="' + c[1] + '" stop-opacity="0"/></radialGradient>';
    });
    defs += '</defs>';
    if (style === 'flocons') {
      // guirlande de flocons : fil argenté, flocons blancs qui scintillent doucement
      var fl = '';
      for (var k = 0; k < count; k++) {
        var p = at(from + k * step), tk = k % 3 ? 0.8 : 1.05;
        fl += '<g class="bulb" transform="translate(' + r(p[0]) + ' ' + r(p[1]) + ') rotate(' + (k * 23 % 60) + ') scale(' + tk + ')">' +
          '<circle class="glow" r="9" fill="url(#xhSn' + n + ')"/>' +
          '<g stroke="#F4F7F2" stroke-width="1.6" stroke-linecap="round" fill="none">' +
          [0, 60, 120, 180, 240, 300].map(function (a) { return '<path transform="rotate(' + a + ')" d="M0 0V-7M0 -4l-2.4 -2M0 -4l2.4 -2"/>'; }).join('') +
          '</g><circle r="1.6" fill="#FFFFFF"/></g>';
      }
      return '<svg width="' + (w + 2 * P) + '" height="' + (h + 2 * P) + '" viewBox="0 0 ' + (w + 2 * P) + ' ' + (h + 2 * P) + '">' +
        '<defs><radialGradient id="xhSn' + n + '"><stop offset="0" stop-color="#DDF1FF" stop-opacity=".8"/><stop offset="1" stop-color="#DDF1FF" stop-opacity="0"/></radialGradient></defs>' +
        '<path d="' + wire + '" fill="none" stroke="#C9D3D8" stroke-width=".9" opacity=".7"/>' + fl + '</svg>';
    }
    for (var j = 0; j < count; j++) {
      var b = at(from + j * step), ci = j % FRAME_COLORS.length, rot = (j % 2 ? 7 : -7);
      bulbs += '<g class="bulb" transform="translate(' + r(b[0]) + ' ' + r(b[1]) + ') rotate(' + rot + ')">' +
        '<circle class="glow" cx="0" cy="10" r="10" fill="url(#xhH' + ci + '_' + n + ')"/>' +
        '<rect x="-2" y="-1" width="4" height="4" rx=".9" fill="#2E4D1F"/>' +
        '<path d="M0 3 C3.2 3 4.1 7.4 2.9 11 C2.1 13.3 1 14.7 0 15.6 C-1 14.7 -2.1 13.3 -2.9 11 C-4.1 7.4 -3.2 3 0 3 Z" fill="url(#xhF' + ci + '_' + n + ')"/>' +
        '<ellipse cx="-1.1" cy="7.2" rx=".8" ry="2" fill="#FFFFFF" opacity=".7"/></g>';
    }
    return '<svg width="' + (w + 2 * P) + '" height="' + (h + 2 * P) + '" viewBox="0 0 ' + (w + 2 * P) + ' ' + (h + 2 * P) + '">' + defs +
      '<path d="' + wire2 + '" fill="none" stroke="#24301C" stroke-width="1.3"/>' +
      '<path d="' + wire + '" fill="none" stroke="#5E7350" stroke-width="1.2" stroke-dasharray="3 1.5"/>' + bulbs + '</svg>';
  }
  // Cadre de branches de sapin enneigées (façon couronne), recalculé à la taille de la carte.
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  // une branche dirigée vers +x, longueur L : tige, aiguilles des deux côtés, petites ramilles, neige
  // deux teintes : 'cadre' (vert sapin profond, neige en flocons) et 'coins' (vert clair givré, plus touffu)
  var TEINTES = {
    cadre: { bois: '#4B3A26', dos: '#1F4A28', mil: '#357045', clair: '#6FA678', neige: 0.16, ep: 11, pas: 3.3 },
    coins: { bois: '#6B5A40', dos: '#3D6A3A', mil: '#6C9A58', clair: '#B4D0A4', neige: 0.3, ep: 14, pas: 2.5 }
  };
  function brancheSVG(L, seed, T) {
    T = T || TEINTES.cadre;
    var R = rnd(seed), f = function (v) { return Math.round(v * 10) / 10; };
    var dos = '', mil = '', clair = '', bois = '', neige = '';
    function rameau(x0, y0, ang, len, ep, prof) {
      var ca = Math.cos(ang), sa = Math.sin(ang);
      bois += 'M' + f(x0) + ' ' + f(y0) + 'L' + f(x0 + ca * len) + ' ' + f(y0 + sa * len);
      for (var t = 3; t < len; t += T.pas) {
        var px = x0 + ca * t, py = y0 + sa * t, nl = ep * (1 - 0.6 * t / len) * (0.85 + R() * 0.3);
        [-1, 1].forEach(function (cote) {
          var a = ang + cote * (0.75 + R() * 0.25);
          var seg = 'M' + f(px) + ' ' + f(py) + 'L' + f(px + Math.cos(a) * nl) + ' ' + f(py + Math.sin(a) * nl);
          var q = R(); if (q < 0.4) dos += seg; else if (q < 0.8) mil += seg; else clair += seg;
          // neige sur le dessus des aiguilles (côté « haut » de la branche)
          if (cote < 0 && R() < T.neige) neige += '<ellipse cx="' + f(px + Math.cos(a) * nl * 0.7) + '" cy="' + f(py + Math.sin(a) * nl * 0.7) + '" rx="' + f(1.4 + R() * 1.6) + '" ry="' + f(1 + R()) + '"/>';
        });
      }
      neige += '<circle cx="' + f(x0 + ca * len) + '" cy="' + f(y0 + sa * len) + '" r="' + f(1.6 + R()) + '"/>';
      if (prof > 0) [0.3, 0.55].forEach(function (k, i) {
        rameau(x0 + ca * len * k, y0 + sa * len * k, ang + (i ? 0.5 : -0.5) * (0.8 + R() * 0.4), len * (0.42 + R() * 0.1), ep * 0.8, prof - 1);
      });
    }
    rameau(0, 0, 0, L, T.ep, 1);
    return '<path d="' + bois + '" stroke="' + T.bois + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="' + dos + '" stroke="' + T.dos + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="' + mil + '" stroke="' + T.mil + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<path d="' + clair + '" stroke="' + T.clair + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
      '<g fill="#F4F7F2" opacity=".9">' + neige + '</g>';
  }
  // flocon blanc (comme les décorations de la photo)
  function flocon(x, y, t) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + t + ')" stroke="#F4F7F2" stroke-width="2.2" stroke-linecap="round" fill="none">';
    for (var i = 0; i < 6; i++) g += '<path transform="rotate(' + i * 60 + ')" d="M0 0V-11M0 -6l-3.5 -3M0 -6l3.5 -3"/>';
    return g + '<circle r="2.2" fill="#F4F7F2" stroke="none"/></g>';
  }
  function sapinSVG(w, h, n, mode) {
    var P = 30, W = w + 2 * P, H = h + 2 * P, R = rnd(7 + n), out = '', f = function (v) { return Math.round(v * 10) / 10; };
    var defs = '<defs>';
    for (var v = 0; v < 3; v++) defs += '<g id="xhBr' + v + '_' + n + '">' + brancheSVG(78, 11 + v * 17, TEINTES[mode] || TEINTES.cadre) + '</g>';
    defs += '</defs>';
    function br(x, y, deg, k) {
      out += '<use href="#xhBr' + Math.floor(R() * 3) + '_' + n + '" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(deg) + ') scale(' + f(k) + ')"/>';
    }
    var x0 = P, y0 = P, x1 = P + w, y1 = P + h;
    if (mode === 'coins') {
      // version « affiche » : gros bouquets givrés dans les coins du haut, branches qui retombent
      // le long des côtés, rangée de branches en bas ; le milieu des côtés reste dégagé
      [[x0, 1], [x1, -1]].forEach(function (c) {
        var x = c[0], s = c[1], a = function (deg) { return s > 0 ? deg : 180 - deg; };
        [[-4, 1.1], [26, 0.75], [88, 1.05]].forEach(function (b) {
          br(x - s * 8, y0 - 8, a(b[0]) + (R() - 0.5) * 8, b[1]);
        });
        br(x - s * 6, y1 + 6, a(-10), 0.95);                    // coin du bas
        br(x - s * 6, y1 + 4, a(-82), 0.9);
      });
      return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + defs +
        '<g style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))">' + out + '</g>' +
        flocon(f(x1 - 14), f(y0 + 10), 0.75) + flocon(f(x0 + 10), f(y1 - 4), 0.7) + '</svg>';
    }
    // côtés : branches couchées le long du bord, sens alternés
    function cote(ax, ay, bx, by, deg) {
      var len = Math.hypot(bx - ax, by - ay), nb = Math.max(1, Math.round(len / 210));
      for (var i = 0; i < nb; i++) {
        var t = (i + 0.5) / nb, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, sens = i % 2 ? 180 : 0;
        br(x - Math.cos((deg + sens) * Math.PI / 180) * 34, y - Math.sin((deg + sens) * Math.PI / 180) * 34, deg + sens + (R() - 0.5) * 16, 0.7 + R() * 0.2);
      }
    }
    cote(x0 + 60, y0, x1 - 60, y0, 0);
    cote(x1, y0 + 60, x1, y1 - 60, 90);
    cote(x1 - 60, y1, x0 + 60, y1, 180);
    cote(x0, y1 - 60, x0, y0 + 60, 270);
    // coins : bouquets plus fournis (le long des deux bords + vers l'intérieur)
    [[x0, y0, 0], [x1, y0, 90], [x1, y1, 180], [x0, y1, 270]].forEach(function (c) {
      [-4, 94].forEach(function (a) {
        br(c[0] - 4 * Math.cos((c[2] + 45) * Math.PI / 180), c[1] - 4 * Math.sin((c[2] + 45) * Math.PI / 180), c[2] + a + (R() - 0.5) * 10, 0.75);
      });
    });
    var flocons = flocon(f(x0 + 6), f(y0 + 8), 0.9) + flocon(f(x1 - 10), f(y1 - 6), 0.8) + flocon(f(x1 - 4), f(y0 + h * 0.45), 0.55);
    return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + defs +
      '<g style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))">' + out + '</g>' + flocons + '</svg>';
  }
  function putSapin(card, mode) {
    var d = document.createElement('div');
    d.className = 'xdeco xdeco-sapin';
    d.setAttribute('aria-hidden', 'true');
    card.appendChild(d);
    var n = ++uid, lastW = 0, lastH = 0;
    function draw() {
      var w = card.offsetWidth, h = card.offsetHeight;
      if (w === lastW && h === lastH) return;
      lastW = w; lastH = h;
      d.innerHTML = sapinSVG(w, h, n, mode || 'cadre');
    }
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(card);
  }
  function putFrame(card, mode, style) {
    var d = document.createElement('div');
    d.className = 'xdeco xdeco-frame';
    d.setAttribute('aria-hidden', 'true');
    card.appendChild(d);
    var n = ++uid, lastW = 0, lastH = 0;
    function draw() {
      var w = card.offsetWidth, h = card.offsetHeight;
      if (w === lastW && h === lastH) return;
      lastW = w; lastH = h;
      d.innerHTML = frameSVG(w, h, n, mode || 'full', style);
    }
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(card);
  }
  // Modes « cadeau » : badge sur la séance découverte + option dans le formulaire de contact
  var CADEAU = 'Offrir une séance (carte cadeau)';
  // Ligne d'étiquettes sous le prix d'une carte (créée au besoin) : réduction, idée cadeau…
  function etiquettes(carte) {
    var l = carte.querySelector('.fete-etiquettes');
    if (!l) {
      var prix = carte.querySelector('.pack-price');
      (prix || carte.querySelector('h3')).insertAdjacentHTML('afterend', '<p class="fete-etiquettes"></p>');
      l = carte.querySelector('.fete-etiquettes');
    }
    return l;
  }

  function cadeau() {
    // Badge « Idée cadeau » sur la carte « À la séance » : une vraie séance à offrir
    // (la séance découverte est surtout un bilan, moins parlant comme cadeau)
    var cartes = document.querySelectorAll('.pack-card'), carte = null;
    for (var i = 0; i < cartes.length; i++) {
      var h = cartes[i].querySelector('h3');
      if (h && /^\s*À la séance/.test(h.textContent)) { carte = cartes[i]; break; }
    }
    // le badge est aussi le raccourci vers le formulaire, option cadeau cochée
    if (carte) etiquettes(carte).insertAdjacentHTML('beforeend',
      '<a href="#contact" class="fete-badge-cadeau fete-badge-cadeau--carte">' + GIFT + 'Idée cadeau</a>');
    var form = document.getElementById('contactForm');
    var legend = form && form.querySelector('fieldset legend');
    if (!legend) return;

    // Ruban aux couleurs du thème sur le haut du formulaire
    form.classList.add('fete-form');
    form.insertAdjacentHTML('afterbegin',
      '<p class="fete-ruban">' + ICO[theme.ico] + '<span>' + (theme.ruban || 'Offrez une séance') + '</span></p>');

    // Option cadeau, mise en avant, avec une aide qui apparaît quand elle est cochée
    legend.insertAdjacentHTML('afterend',
      '<label class="radio-label fete-radio-cadeau"><input type="radio" name="demande" value="Carte cadeau / séance à offrir" id="demandeCadeau"> ' + CADEAU + '</label>' +
      '<p class="fete-aide-cadeau" id="feteAideCadeau" hidden>Dites-nous pour qui (prénom) et son objectif : Marvin vous recontacte pour préparer la carte cadeau.</p>');
    var radio = document.getElementById('demandeCadeau'), aide = document.getElementById('feteAideCadeau');
    var msg = document.getElementById('message'), placeholder = msg ? msg.placeholder : '';
    var sujet = form.querySelector('input[name="subject"]'), sujetBase = sujet ? sujet.value : '';
    function maj() {
      var on = radio.checked;
      aide.hidden = !on;
      if (msg) msg.placeholder = on ? 'Pour qui est ce cadeau ? Son objectif, vos disponibilités…' : placeholder;
      if (sujet) sujet.value = on ? 'Carte cadeau ' + theme.titre + ' — Marvin Coaching' : sujetBase;
    }
    form.addEventListener('change', function (e) { if (e.target.name === 'demande') maj(); });

    // Badge « Idée cadeau » de la carte : option cadeau cochée + halo sur le formulaire
    var badge = carte && carte.querySelector('.fete-badge-cadeau--carte');
    if (badge) badge.addEventListener('click', function () {
      radio.checked = true; maj();
      form.classList.remove('fete-form-flash'); void form.offsetWidth; form.classList.add('fete-form-flash');
    });

    // Bouton du bandeau : mène au début des tarifs (séance découverte en haut, cartes décorées dessous),
    // juste sous le bandeau et l'en-tête ; halo sur la carte qui porte le prix de la fête
    var cta = document.querySelector('.fete-cta');
    var cible = document.querySelector('.price-discovery') || carte;
    if (cta && cible) {
      cible.id = cible.id || 'decouverte';
      cta.setAttribute('href', '#' + cible.id);
      cta.addEventListener('click', function (e) {
        e.preventDefault();
        var doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var bar = document.getElementById('feteBar'), tete = document.querySelector('.site-header');
        var haut = (bar && !bar.hidden ? bar.offsetHeight : 0) + (tete ? tete.offsetHeight : 0) + 16;
        // position sans l'animation d'apparition (.reveal décale la carte tant qu'elle n'est pas visible)
        var y = 0; for (var el = cible; el; el = el.offsetParent) y += el.offsetTop;
        window.scrollTo({ top: y - haut, behavior: doux ? 'smooth' : 'auto' });
        if (carte) { carte.classList.remove('fete-carte-flash'); void carte.offsetWidth; carte.classList.add('fete-carte-flash'); }
      });
    }
  }

  // Prix exceptionnel de la fête sur une carte : ancien prix barré + nouveau prix
  function promos() {
    var cartes = document.querySelectorAll('.pack-card');
    theme.promo.forEach(function (o) {
      for (var i = 0; i < cartes.length; i++) {
        var h = cartes[i].querySelector('h3');
        if (!h || h.textContent.trim().indexOf(o.carte) !== 0) continue;
        var prix = cartes[i].querySelector('.pack-price strong.reduced');
        if (!prix) return;
        var avant = prix.textContent.trim();
        prix.insertAdjacentHTML('beforebegin',
          '<del class="fete-prix-barre"><span class="fete-sr">au lieu de </span>' + avant + '</del>');
        prix.textContent = o.prix;
        prix.classList.add('fete-prix-promo');
        // pas de texte « offre » : la réduction se lit par la couleur et le petit dessin du thème
        if (o.ico && SVG[o.ico]) prix.insertAdjacentHTML('beforeend', '<span class="fete-prix-ico" aria-hidden="true">' + SVG[o.ico] + '</span>');
        var note = cartes[i].querySelector('.pack-caption .dim');
        if (note && o.plein) note.textContent = note.textContent.replace(/tarif plein (\d+€)/, 'tarif plein ' + o.plein + ' au lieu de $1');
        // étiquette propre à l'offre (ex. « Bonnes résolutions »), distincte du badge « Idée cadeau »
        if (o.tag) etiquettes(cartes[i]).insertAdjacentHTML('beforeend',
          '<span class="fete-tag-promo"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.4 6.9H22l-6 4.6 2.3 7.1L12 16.3 5.7 20.6 8 13.5 2 8.9h7.6z"/></svg>' + o.tag + '</span>');
        // total mensuel des packs (« soit 150€/mois ») : ancien total barré + nouveau
        var mois = cartes[i].querySelector('.pack-caption > strong');
        if (mois && o.mois) mois.innerHTML = '<del class="fete-mois-barre"><span class="fete-sr">au lieu de </span>' + mois.textContent + '</del> ' + o.mois;
        return;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var premium = document.querySelector('.pack-card-highlight');
    var autres = document.querySelectorAll('.pack-card:not(.pack-card-highlight)');
    var tous = document.querySelectorAll('.pack-card');
    var cibles = { premium: premium ? [premium] : [], autres: autres, tous: tous,
      pack1: tous[0] ? [tous[0]] : [], pack2: tous[1] ? [tous[1]] : [], pack3: tous[2] ? [tous[2]] : [] };
    if (theme.cadeau) cadeau();
    if (theme.promo) promos();
    // aperçu : ?deco=guirlande | sapin | coins remplace le décor de tour de carte
    // aperçu : ?deco=<variante> remplace le décor de tour de carte (le bonnet et le reste sont gardés)
    // mix : [cible, 'mix', branches 'cadre'|'coins', guirlande 'ampoules'|'flocons', tour 'full'|'top'|'top-right']
    var fd = /[?&]deco=([a-z-]+)/.exec(location.search);
    var tour = {
      guirlande: [['tous', 'frame', 'full']],
      sapin: [['tous', 'sapin', 'cadre']],
      coins: [['tous', 'sapin', 'coins']],
      mix: [['tous', 'mix']],
      hierarchie: [['pack1', 'mix'], ['pack2', 'sapin', 'cadre'], ['pack3', 'sapin', 'cadre']],
      'coins-guirlande': [['pack1', 'mix', 'coins'], ['pack2', 'sapin', 'coins'], ['pack3', 'sapin', 'coins']],
      'coins-flocons': [['pack1', 'mix', 'coins', 'flocons'], ['pack2', 'sapin', 'coins'], ['pack3', 'sapin', 'coins']],
      // crescendo vers l'offre de la fête : la carte « À la séance » est la plus décorée (guirlande tout autour),
      // l'Essentiel a la guirlande sur le haut, le Premium garde ses coins de sapin et son bonnet
      'crescendo-guirlande': [['pack1', 'mix', 'coins', 'ampoules', 'full'], ['pack2', 'mix', 'coins', 'ampoules', 'top'], ['pack3', 'sapin', 'coins']],
      'crescendo-flocons': [['pack1', 'mix', 'coins', 'flocons', 'full'], ['pack2', 'mix', 'coins', 'flocons', 'top'], ['pack3', 'sapin', 'coins']]
    }[fd && fd[1]];
    var tours = { frame: 1, sapin: 1, mix: 1 }, deco = theme.deco;
    if (tour) deco = tour.concat(deco.filter(function (d) { return !tours[d[1]]; }));
    deco.forEach(function (d) {
      var list = cibles[d[0]];
      for (var i = 0; i < list.length; i++) {
        // mix : branches légères dessous, guirlande lumineuse par-dessus
        if (d[1] === 'mix') { putSapin(list[i], d[2] || 'cadre'); putFrame(list[i], d[4] || 'full', d[3]); }
        else if (d[1] === 'frame') putFrame(list[i], d[2]); else if (d[1] === 'sapin') putSapin(list[i], d[2]); else put(list[i], d[1], d[2]);
      }
    });
  });
})();
