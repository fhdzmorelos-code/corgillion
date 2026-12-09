(function (root) {
  "use strict";

  var original = root.Viajes, cpm = original.CPM, transición = 150;
  // Cielo, horizonte, sierra lejana, sierra cercana, hierba, camino, copa, muros y cubierta.
  var regiones = [
    { nombre: "Kanto", clima: "brisa", árbol: "redondo", edificio: "torre", altura: 27, color: ["#5a9bc0", "#d3e5d8", "#9ab1bc", "#658c81", "#71974f", "#c9aa79", "#537e4e", "#d1bca3", "#625476"] },
    { nombre: "Johto", clima: "hojas", árbol: "otoño", edificio: "aleros", altura: 34, color: ["#7a95c0", "#edd4ad", "#a49bac", "#827e84", "#9b9a5a", "#c7a17b", "#a8754e", "#d5ac76", "#75444a"] },
    { nombre: "Hoenn", clima: "lluvia", árbol: "selva", edificio: "palafito", altura: 21, agua: true, color: ["#449ab3", "#9ed8d4", "#80b4b6", "#438b84", "#59936e", "#cfbc8d", "#367b64", "#bba37a", "#4f7465"] },
    { nombre: "Sinnoh", clima: "nieve", árbol: "pino", edificio: "alpino", altura: 58, nieve: true, color: ["#668bb5", "#d2e5e7", "#a1b6ca", "#778fa8", "#9eb9a9", "#c5c4b3", "#4c7773", "#cbd3d2", "#536987"] },
    { nombre: "Teselia", en: "Unova", clima: "viento", árbol: "urbano", edificio: "puerto", altura: 24, agua: true, color: ["#647d9f", "#dbd0b7", "#adb0ba", "#798d99", "#849277", "#ada898", "#5e7966", "#b3a79d", "#657583"] },
    { nombre: "Kalos", clima: "pétalos", árbol: "jardín", edificio: "bulevar", altura: 26, color: ["#749ac9", "#e9dfc4", "#b7b4cc", "#88a1a0", "#8aab71", "#d8c3a9", "#608e68", "#dfcdb0", "#64738a"] },
    { nombre: "Alola", clima: "brisa", árbol: "palma", edificio: "playa", altura: 38, agua: true, color: ["#3e9cb8", "#bbebe0", "#75b9bc", "#548e91", "#84a66d", "#e1c995", "#518656", "#d9bc83", "#4b8189"] },
    { nombre: "Galar", clima: "niebla", árbol: "robusto", edificio: "ladrillo", altura: 34, color: ["#77899e", "#d4ded5", "#a1aaad", "#758c82", "#758d63", "#b4ad9e", "#536f5c", "#b97b65", "#564f63"] },
    { nombre: "Paldea", clima: "polvo", árbol: "olivo", edificio: "arcos", altura: 38, color: ["#578ebd", "#f2d7a8", "#c4a992", "#aa9073", "#a8a45f", "#d5ac77", "#788652", "#e4c99d", "#b56f50"] },
    { nombre: "Hisui", clima: "nieve", árbol: "abeto", edificio: "aldea", altura: 64, nieve: true, color: ["#6689a5", "#d0dcce", "#9eabb8", "#798d9d", "#849c77", "#b2a083", "#456f5e", "#b4a68c", "#465e5c"] }
  ];
  // Cada región ampliada tiene tres paisajes unidos por franjas de transición.
  var paisajes = {
    Kanto: [
      { clave: "paleta", lugar: "Camino a Pueblo Paleta", en: "Pallet Town Road", metros: 900, agua: true, arbolado: 0.27, altura: 17, edificio: "aldea" },
      { clave: "bosqueVerde", lugar: "Bosque Verde", en: "Viridian Forest", metros: 950, clima: "niebla", arbolado: 0.94,
        árbol: "robusto", altura: 24, color: ["#5f9a90", "#bfcdb0", "#8faa91", "#547d62", "#638854", "#b79a6e", "#3e6e53", "#c8b194", "#5d6752"] },
      { clave: "luna", lugar: "Faldas del Monte Moon", en: "Mt. Moon Foothills", metros: 900, arbolado: 0.23, altura: 54,
        color: ["#7896bd", "#dfd7d6", "#acb1c8", "#8589a4", "#869461", "#bcb4a1", "#537760", "#c3b7a5", "#6c677d"] }
    ],
    Johto: [
      { clave: "encinar", lugar: "Bosque Encinar", en: "Ilex Forest", metros: 900, arbolado: 0.83, altura: 25 },
      { clave: "iris", lugar: "Alrededores de Ciudad Iris", en: "Ecruteak Outskirts", metros: 1000, arbolado: 0.38, altura: 34,
        color: ["#958cba", "#f0d1a8", "#c5a1a0", "#a77b69", "#a78e54", "#cfaa7f", "#b8804e", "#dfb688", "#8e534b"] },
      { clave: "furia", lugar: "Lago de la Furia", en: "Lake of Rage", metros: 1000, clima: "lluvia", arbolado: 0.36, agua: true, altura: 28,
        color: ["#70859a", "#c9cbb9", "#9aadb2", "#668d8a", "#83905c", "#b6a781", "#876a4e", "#c1a482", "#6e5662"] }
    ],
    Hoenn: [
      { clave: "portual", lugar: "Costa de Ciudad Portual", en: "Slateport Shore", metros: 1000, clima: "brisa", arbolado: 0.29,
        árbol: "palma", edificio: "playa", altura: 19 },
      { clave: "arborada", lugar: "Dosel de Ciudad Arborada", en: "Fortree Canopy", metros: 1050, arbolado: 0.86, agua: false, altura: 37,
        color: ["#519297", "#adceac", "#7ca28d", "#527e68", "#63894f", "#b6a472", "#34745b", "#b9a06f", "#536d59"] },
      { clave: "cenizo", lugar: "Faldas del Monte Cenizo", en: "Mt. Chimney Foothills", metros: 1000, clima: "ceniza", arbolado: 0.13, agua: false, altura: 57,
        color: ["#9b8490", "#edc6a7", "#bc9a96", "#94716d", "#938579", "#b69c82", "#726950", "#bc9c87", "#786460"] }
    ],
    Sinnoh: [
      { clave: "aromaflor", lugar: "Pradera de Aromaflor", en: "Floaroma Meadow", metros: 1000, clima: "pétalos", arbolado: 0.26, nieve: false, altura: 26,
        color: ["#779ed0", "#f0e3d2", "#acb4c8", "#819687", "#8faf70", "#cfb594", "#58896b", "#d3bc9e", "#69798d"] },
      { clave: "corona", lugar: "Paso del Monte Corona", en: "Mt. Coronet Pass", metros: 1050, clima: "viento", arbolado: 0.25, nieve: false, altura: 64 },
      { clave: "ruta217", lugar: "Nieves de la Ruta 217", en: "Route 217 Snowfields", metros: 1000, arbolado: 0.44, altura: 47,
        color: ["#7694bc", "#dfebee", "#b4c4d5", "#879db6", "#d3e0e3", "#b5c7d4", "#587f87", "#d7e1e9", "#5c738f"] }
    ],
    Teselia: [
      { clave: "porcelana", lugar: "Puerto de Ciudad Porcelana", en: "Castelia Harbor", metros: 1050, arbolado: 0.17, altura: 15 },
      { clave: "saeta", lugar: "Ribera del Puente Saeta", en: "Skyarrow Bridge Shore", metros: 1000, arbolado: 0.29, altura: 23,
        color: ["#81a2be", "#e0d8b7", "#b1bac6", "#819ba4", "#879768", "#c4b195", "#638370", "#c2b7a8", "#708690"] },
      { clave: "electrorroca", lugar: "Entrada a Cueva Electrorroca", en: "Chargestone Cave Entrance", metros: 1000, clima: "niebla", arbolado: 0.19,
        agua: false, altura: 46, color: ["#697eaa", "#b9ced0", "#91a2bb", "#656e9a", "#788476", "#9ca8a5", "#536e68", "#a8aabc", "#5f6580"] }
    ],
    Kalos: [
      { clave: "luminalia", lugar: "Ciudad Luminalia", en: "Lumiose City", metros: 900, clima: "pétalos", arbolado: 0.35, altura: 20 },
      { clave: "laverre", lugar: "Bosque de Laverre", en: "Laverre Forest", metros: 950, clima: "hojas", arbolado: 0.90,
        árbol: "otoño", altura: 29, color: ["#8096ad", "#d4c9ac", "#b2aa9e", "#848e68", "#87845b", "#bbaa85", "#7f7150", "#ccb397", "#776172"] },
      { clave: "kalosNieve", lugar: "Ruta 17", en: "Route 17", metros: 900, clima: "nieve", arbolado: 0.50,
        árbol: "pino", nieve: true, altura: 51, color: ["#7e9ab9", "#e8edeb", "#b6c5d4", "#829bb2", "#d8ded8", "#bac7ce", "#517d79", "#dce4e4", "#5b7190"] }
    ],
    Alola: [
      { clave: "melemele", lugar: "Costa de Melemele", en: "Melemele Coast", metros: 1000, clima: "brisa", arbolado: 0.50, agua: true, altura: 23 },
      { clave: "akala", lugar: "Selva de Akala", en: "Akala Jungle", metros: 950, clima: "lluvia", arbolado: 0.94,
        árbol: "selva", agua: false, altura: 39, color: ["#6da5a8", "#bfdfbb", "#6f9e88", "#407c66", "#62904e", "#b8ac73", "#39825b", "#b7bf93", "#427369"] },
      { clave: "wela", lugar: "Laderas de Wela", en: "Wela Slopes", metros: 950, clima: "ceniza", arbolado: 0.17,
        agua: false, altura: 54, color: ["#987e82", "#e9ba8d", "#b49586", "#7c655b", "#896b58", "#b28c62", "#746249", "#cbaf8a", "#805354"] }
    ],
    Galar: [
      { clave: "galarBosque", lugar: "Bosque con niebla", en: "Misty Woodland", metros: 1000, clima: "niebla", arbolado: 0.90,
        árbol: "pino", altura: 31, color: ["#6b858f", "#c7d3c5", "#95aca2", "#577972", "#6d9062", "#a2a688", "#3d6860", "#9b9a83", "#4c6667"] },
      { clave: "galarCampo", lugar: "Área Silvestre", en: "Wild Area", metros: 1050, clima: "lluvia", arbolado: 0.25, altura: 35,
        color: ["#59768b", "#a3b9b7", "#88a4af", "#5d817c", "#75916c", "#a6a58d", "#4b7563", "#a1a995", "#566874"] },
      { clave: "piston", lugar: "Ciudad Pistón", en: "Motostoke", metros: 900, clima: "viento", arbolado: 0.12, altura: 14 }
    ],
    Paldea: [
      { clave: "meseta", lugar: "Alrededores de Ciudad Meseta", en: "Mesagoza Outskirts", metros: 1000, clima: "polvo", arbolado: 0.62, altura: 34 },
      { clave: "paldeaLago", lugar: "Ribera de Paldea", en: "Paldean Lakeshore", metros: 950, clima: "brisa", arbolado: 0.43, agua: true,
        altura: 30, color: ["#629dbe", "#d8e3c0", "#99b7bc", "#77978e", "#909951", "#d9c889", "#698952", "#dac69b", "#a97651"] },
      { clave: "paldeaSierra", lugar: "Sierra de Paldea", en: "Paldean Highlands", metros: 1000, clima: "nieve", arbolado: 0.46,
        árbol: "abeto", nieve: true, altura: 60, color: ["#7094b5", "#e2e7df", "#b0c3d2", "#829fb3", "#d9e3de", "#bac8cc", "#537b73", "#d8d9ce", "#678098"] }
    ]
  };
  var tramos = [], largo = 0;
  regiones.forEach(function (r, índiceRegión) {
    var escenas = paisajes[r.nombre] || [{ lugar: r.nombre, en: r.en || r.nombre, metros: 1300 }];
    escenas.forEach(function (escena, índice) {
      var ficha = Object.assign({}, r, escena, { inicio: largo, primero: índice === 0, primerasGeneraciones: índiceRegión < 5 });
      tramos.push(ficha);
      largo += ficha.metros;
    });
  });
  var hábitat = {
    pradera: ["lechonk", "farigiraf", "pawmot", "ironHands", "arcanine", "naclstack", "quaxwell"],
    hierba: ["shroodle", "ogerponPlanta", "lechonk", "woChien", "rabsca"],
    agua: ["palafin", "quaquaval", "quaxwell", "walkingWake", "ogerponAgua"],
    roca: ["naclstack", "terapagos", "ironHands", "ogerponRoca", "ogerponFuego", "arcanine"],
    aire: ["enamorus", "palkia", "rabsca"],
    noche: ["houndstone", "woChien", "rabsca", "shroodle"],
    compañía: ["lechonk", "pawmot", "quaxwell", "arcanine", "ogerponPlanta", "farigiraf"]
  };
  var candidatos = {
    pradera: ["scorbunny", "yamper", "wooloo"],
    hierba: ["grookey", "skwovet"],
    agua: ["chewtle", "sobble"],
    roca: ["rolycoly"]
  };
  // Pokémon de cada región, de las hojas de overworlds del dueño (sprites/region_*.png). Las claves usan el prefijo de su región;
  // las que ya traen "_" (extra_lapras, extra_lugia…) salen de sprites/extras.png y sprites/grandes.png.
  var hábitatRegión = {};
  [
    ["Kanto", { pradera: "pikachu eevee rattata growlithe ponyta tauros meowth nidoran doduo kangaskhan cubone arcanine", hierba: "oddish bellsprout caterpie weedle paras exeggcute tangela venonat scyther bulbasaur", agua: "psyduck poliwag slowpoke magikarp goldeen horsea seel staryu extra_lapras vaporeon krabby tentacool squirtle", roca: "geodude onix sandshrew diglett machop rhyhorn graveler snorlax cubone", aire: "pidgeot pidgeotto butterfree fearow zapdos articuno moltres dragonite aerodactyl mew", noche: "gastly haunter gengar zubat drowzee koffing clefairy jigglypuff", "compañía": "pikachu eevee bulbasaur charmander squirtle growlithe jigglypuff clefairy meowth" }],
    ["Johto", { pradera: "cyndaquil chikorita sentret furret mareep aipom snubbull teddiursa phanpy stantler miltank girafarig entei raikou ampharos", hierba: "hoppip sunkern spinarak ledyba pineco bellossom heracross natu dunsparce", agua: "totodile marill azumarill wooper quagsire politoed chinchou qwilfish corsola remoraid suicune extra_gyaradosShiny", roca: "sudowoodo larvitar tyranitar donphan shuckle slugma gligar swinub ursaring typhlosion", aire: "noctowl togetic skarmory crobat jumpluff ledian xatu yanma mantine extra_lugia extra_hooh", noche: "hoothoot umbreon murkrow misdreavus houndour sneasel spinarak gligar", "compañía": "cyndaquil chikorita totodile togepi marill pichu teddiursa espeon umbreon phanpy" }],
    ["Hoenn", { pradera: "torchic treecko poochyena zigzagoon linoone skitty electrike manectric plusle minun spinda zangoose numel absol slakoth ralts", hierba: "wurmple seedot shroomish breloom roselia cacnea kecleon seviper nincada volbeat", agua: "mudkip marshtomp lotad lombre ludicolo surskit azurill wailmer barboach corphish feebas milotic spheal luvdisc carvanha", roca: "aron lairon aggron nosepass torkoal trapinch makuhita bagon regirock solrock camerupt", aire: "swellow taillow wingull pelipper swablu altaria beautifly flygon tropius latias latios salamence masquerain", noche: "duskull shuppet banette sableye illumise mightyena lunatone absol", "compañía": "treecko torchic mudkip zigzagoon skitty ralts plusle minun azurill swablu" }],
    ["Sinnoh", { pradera: "turtwig chimchar bidoof shinx luxray pachirisu buneary glameow happiny riolu lucario leafeon glaceon mamoswine hippopotas ambipom", hierba: "kricketot budew roserade burmy cherubi combee carnivine skorupi croagunk snover tangrowth", agua: "piplup prinplup empoleon buizel floatzel shellos gastrodon finneon lumineon mantyke bibarel", roca: "cranidos rampardos shieldon bastiodon bonsly gible garchomp hippowdon rhyperior probopass bronzor torterra abomasnow", aire: "staraptor staravia starly drifblim togekiss honchkrow mothim chatot yanmega vespiquen gliscor", noche: "drifloon mismagius honchkrow spiritomb weavile froslass dusknoir chingling bronzong", "compañía": "turtwig chimchar piplup shinx pachirisu buneary riolu happiny glameow" }],
    ["Teselia", { pradera: "snivy tepig oshawott patrat watchog lillipup herdier stoutland purrloin liepard blitzle zebstrika audino minccino cinccino deerling sawsbuck deerlingVerano sawsbuckVerano deerlingOtono sawsbuckOtono deerlingInvierno sawsbuckInvierno bouffalant scraggy scrafty mienfoo mienshao cobalion keldeo meloetta", hierba: "sewaddle swadloon leavanny venipede whirlipede scolipede cottonee whimsicott petilil lilligant pansage simisage maractus foongus amoonguss karrablast escavalier shelmet servine serperior joltik galvantula", agua: "oshawott dewott samurott panpour simipour tympole palpitoad seismitoad basculin basculinAzul frillish jellicent frillishRosa jellicentRosa alomomola tirtouga carracosta ducklett stunfisk keldeoResoluto", roca: "roggenrola boldore gigalith drilbur excadrill timburr gurdurr conkeldurr throh sawk sandile krokorok krookodile dwebble crustle darumaka darmanitan ferroseed ferrothorn klink klang golett golurk pawniard bisharp durant heatmor terrakion druddigon axew fraxure haxorus cubchoo beartic pignite emboar pansear simisear vanillite vanillish vanilluxe larvesta", aire: "pidove tranquill unfezant unfezantHembra woobat swoobat sigilyph archen archeops swanna emolga rufflet braviary vullaby mandibuzz volcarona cryogonal hydreigon", noche: "zorua zoroark yamask cofagrigus litwick lampent chandelure gothita gothorita gothitelle munna musharna elgyem beheeyem deino zweilous tynamo eelektrik eelektross solosis duosion reuniclus trubbish garbodor accelgor meloettaDanza", "compañía": "snivy tepig oshawott lillipup purrloin pansage pansear panpour munna minccino zorua deerling emolga axew cubchoo joltik scraggy" }],
    ["Kalos", { pradera: "fennekin chespin bunnelby diggersby litleo pyroar skiddo gogoat furfrou espurr meowstic helioptile sylveon dedenne pancham xerneas", hierba: "scatterbug spewpa flabebe flabebeAzul floette phantump pumpkaboo swirlix spritzee quilladin", agua: "froakie frogadier greninja binacle barbaracle skrelp clauncher clawitzer inkay goomy", roca: "tyrunt tyrantrum amaura aurorus carbink bergmite avalugg honedge chesnaught diancie pangoro", aire: "fletchling fletchinder talonflame vivillon vivillonAzul vivillonAmarillo vivillonRojo vivillonNaranja noivern hawlucha yveltal noibat", noche: "noibat phantump trevenant pumpkaboo gourgeist honedge doublade aegislash malamar inkay klefki", "compañía": "fennekin chespin froakie dedenne espurr sylveon litleo bunnelby swirlix pancham" }],
    ["Alola", { pradera: "rowlet litten yungoos gumshoos rockruff lycanroc mudbray mudsdale stufful bewear komala togedemaru raichuAlola meowthAlola vulpixAlola tapuBulu solgaleo typenull silvally zeraora", hierba: "grubbin charjabug fomantis lurantis morelull bounsweet steenee tsareena comfey oranguru passimian dartrix", agua: "popplio brionne primarina wishiwashi mareanie toxapex dewpider araquanid wimpod golisopod pyukumuku bruxish dhelmise tapuFini", roca: "crabrawler crabominable sandygast palossand minior turtonator jangmoo hakamoo kommoo drampa geodudeAlola sandshrewAlola diglettAlola meltan magearna", aire: "pikipek trumbeak toucannon oricorio oricorioPompom oricorioPau oricorioSensu cutiefly ribombee vikavolt tapuKoko lunala", noche: "mimikyu salandit salazzle lycanrocNoche marshadow decidueye shiinotic cosmog grimerAlola necrozma tapuLele", "compañía": "rowlet litten popplio rockruff togedemaru komala mimikyu bounsweet cutiefly meowthAlola vulpixAlola" }],
    ["Galar", { pradera: "grookey scorbunny sobble skwovet greedent wooloo dubwool yamper boltund nickit toxel morpeko cufant copperajah zacian zacianCorona zamazenta zamazentaCorona kubfu urshifu urshifuFluido glastrier calyrex calyrexHielo meowthGalar perrserker ponytaGalar rapidashGalar farfetchdGalar sirfetchd zigzagoonGalar linooneGalar obstagoon mrMimeGalar mrRime falinks indeedee indeedeeHembra", hierba: "gossifleur eldegoss blipbug dottler applin appletun thwackey rillaboom zarude zarudeDada milcery alcremie hatenna hattrem hatterene impidimp morgrem raboot", agua: "chewtle drednaw arrokuda barraskewda clobbopus grapploct pincurchin dracovish arctovish cramorant corsolaGalar cursola stunfiskGalar slowpokeGalar slowbroGalar slowkingGalar drizzile inteleon", roca: "rolycoly carkol coalossal silicobra sandaconda sizzlipede centiskorch stonjourner duraludon dracozolt arctozolt toxtricity toxtricityGrave snom eiscue eiscueDeshielo darumakaGalar darmanitanGalar darmanitanZen regieleki regidrago cinderace", aire: "rookidee corvisquire corviknight orbeetle frosmoth flapple articunoGalar zapdosGalar moltresGalar eternatus dragapult drakloak", noche: "sinistea polteageist dreepy drakloak dragapult yamaskGalar runerigus weezingGalar morpekoHambre grimmsnarl thievul spectrier calyrexSombra hatterene", "compañía": "grookey scorbunny sobble wooloo yamper rookidee nickit toxel morpeko applin snom dreepy meowthGalar ponytaGalar zigzagoonGalar" }],
    ["Paldea", { pradera: "sprigatito fuecoco quaxly lechonk oinkologne oinkologneHembra pawmi pawmo pawmot tandemaus maushold mausholdCuatro fidough dachsbun maschiff mabosstiff farigiraf cyclizar taurosPaldea taurosFuego taurosAgua greavard houndstone koraidon miraidon screamTail greatTusk ironTreads chienPao okidogi", hierba: "smoliv dolliv arboliva tarountula spidops nymble lokix bramblin toedscool capsakid scovillain rellor rabsca dipplin hydrapple poltchageist sinistcha ogerpon woChien bruteBonnet ironLeaves floragato meowscarada", agua: "quaxwell quaquaval wiglett wugtrio finizen palafin palafinHeroe veluza dondozo tatsugiri tatsugiriRosa tatsugiriAmarillo wooperPaldea clodsire ogerponAgua walkingWake toedscruel cetoddle flamigo ironBundle", roca: "nacli naclstack garganacl klawf tinkatink tinkatuff tinkaton glimmet glimmora orthworm varoom revavroom tingLu ogerponRoca ironBoulder archaludon crocalor skeledirge gimmighoulCofre sandyShocks dudunsparce frigibax arctibax baxcalibur cetitan kingambit", aire: "squawkabilly squawkabillyAzul squawkabillyAmarillo squawkabillyBlanco wattrel kilowattrel bombirdier flittle roaringMoon flutterMane ironJugulis ironMoth fezandipiti", noche: "shroodle grafaiai greavard houndstone gimmighoul gholdengo annihilape brambleghast sinistcha munkidori chiYu ironThorns ironHands armarouge ceruledge charcadet tadbulb bellibolt ursalunaLuna terapagos terapagosTera gougingFire ironCrown ironValiant slitherWing ragingBolt espathra ogerponFuego", "compañía": "sprigatito fuecoco quaxly pawmi lechonk fidough tandemaus smoliv tinkatink charcadet greavard wooperPaldea maschiff shroodle" }],
    ["Hisui", { pradera: "wyrdeer growlitheHisui arcanineHisui zoruaHisui zoroarkHisui ursaluna kleavor typhlosionHisui decidueyeHisui samurottHisui voltorbHisui", hierba: "lilligantHisui kleavor voltorbHisui electrodeHisui decidueyeHisui sneaselHisui wyrdeer", agua: "qwilfishHisui overqwil basculinBlanco basculegion basculegionHembra samurottHisui sliggooHisui goodraHisui palkiaOrigen", roca: "avaluggHisui ursaluna sliggooHisui goodraHisui electrodeHisui dialgaOrigen arcanineHisui typhlosionHisui", aire: "braviaryHisui enamorus enamorusTotem", noche: "zoruaHisui zoroarkHisui sneaselHisui sneasler typhlosionHisui samurottHisui dialgaOrigen basculegion basculegionHembra", "compañía": "growlitheHisui zoruaHisui voltorbHisui sneaselHisui wyrdeer qwilfishHisui lilligantHisui" }]
  ].forEach(function (par) {
    var pref = par[0].toLowerCase() + "_", h = {};
    Object.keys(par[1]).forEach(function (k) { h[k] = par[1][k].split(" ").map(function (n) { return n.indexOf("_") >= 0 ? n : pref + n; }); });
    hábitatRegión[par[0]] = h;
  });
  var entrenadores = ["iono", "hex", "bianca", "viajero0", "viajero1", "viajero2", "viajero3", "viajero4"];
  // Entrenadores de la hoja de Dragoon (sprites/entrenadores.png). En las regiones de las primeras generaciones solo
  // salen estos; en las demás se mezclan con los de arriba.
  function entrenadorDe(semilla, mezclar) {
    var nuevos = root.SpritesViaje.entrenadores ? root.SpritesViaje.entrenadores() : [];
    var lista = mezclar || !nuevos.length ? entrenadores.concat(nuevos) : nuevos;
    return elige(lista, semilla);
  }
  var aguasAnchas = ["melemele", "furia", "portual", "saeta", "porcelana"];
  var paso = [0, 2, 1, 2];

  function mod(n, d) { return ((n % d) + d) % d; }
  function limitar(n) { return Math.max(0, Math.min(1, n)); }
  function suave(t) { t = limitar(t); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function azar(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function elige(lista, n) { return lista[mod(n, lista.length)]; }
  function habitante(r, grupo, semilla) {
    var región = hábitatRegión[r.nombre];
    if (región) {
      var lista = región[grupo];
      for (var i = 0; i < lista.length; i++) {
        var id = elige(lista, semilla + i);
        if (root.SpritesViaje.disponible(id)) return id;
      }
      return null;
    }
    if (r.primerasGeneraciones) return null;
    var nuevos = candidatos[grupo], turno = grupo === "agua" ? 1 : 0;
    if (nuevos && mod(semilla, 2) === turno) {
      var candidato = elige(nuevos, Math.floor(semilla / 2));
      if (root.SpritesViaje.disponible(candidato)) return candidato;
    }
    return elige(hábitat[grupo], semilla);
  }
  function tramoEn(m) {
    var posición = mod(Math.max(0, m), largo), a = 0, b = tramos.length - 1;
    while (a < b) {
      var medio = Math.ceil((a + b) / 2);
      if (tramos[medio].inicio > posición) b = medio - 1;
      else a = medio;
    }
    return a;
  }
  function perfil(m) {
    var i = tramoEn(m), actual = tramos[i], f = mod(Math.max(0, m), largo) - actual.inicio;
    if (m >= transición && f < transición) {
      return { a: elige(tramos, i - 1), b: actual, f: suave((f + transición) / (transición * 2)) };
    }
    if (f > actual.metros - transición) {
      return { a: actual, b: elige(tramos, i + 1), f: suave((f - actual.metros + transición) / (transición * 2)) };
    }
    return { a: actual, b: actual, f: 0 };
  }
  function mezcla(a, b, t) {
    if (a === b || t === 0) return a;
    if (t === 1) return b;
    var ca = parseInt(a.slice(1), 16), cb = parseInt(b.slice(1), 16), c = 0;
    for (var i = 0; i < 3; i++) { var s = i * 8; c |= Math.round(lerp((ca >> s) & 255, (cb >> s) & 255, t)) << s; }
    return "#" + ("000000" + c.toString(16)).slice(-6);
  }
  function color(p, i) { return mezcla(p.a.color[i], p.b.color[i], p.f); }
  function mundo(o, x) { return o.m + (x - o.vx) / cpm; }
  function pantalla(o, m, parallax) { return (m - o.m) * cpm * parallax + o.vx; }
  function rect(c, x, y, w, h, fill) {
    c.fillStyle = fill; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  }
  function forma(c, fill, puntos) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(Math.round(puntos[0]), Math.round(puntos[1]));
    for (var i = 2; i < puntos.length; i += 2) c.lineTo(Math.round(puntos[i]), Math.round(puntos[i + 1]));
    c.closePath(); c.fill();
  }
  function óvalo(c, x, y, rx, ry, fill) {
    c.fillStyle = fill; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, 2 * Math.PI); c.fill();
  }
  function línea(c, x, y, a, b, color) {
    c.strokeStyle = color; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
  }
  function sombra(c, x, y, w) { óvalo(c, x, y, w, 1.4, "rgba(25,32,37,.25)"); }

  function nubosidad(r, clima) {
    clima = clima || r.clima;
    if (clima === "lluvia" || clima === "ceniza") return 0.90;
    if (clima === "nieve" || clima === "niebla") return 0.64;
    return clima === "despejado" ? 0 : 0.20;
  }

  // Secciones escalonadas de cada nube. Cada par indica el borde izquierdo y su ancho.
  var formasNube = [
    [[6, 5], [4, 10], [3, 13], [1, 17], [0, 21], [0, 22], [3, 16]],
    [[11, 5], [9, 9], [5, 15], [3, 19], [0, 24], [2, 21], [5, 16]],
    [[9, 6], [5, 13], [4, 17], [1, 21], [0, 24], [3, 18]],
    [[13, 6], [7, 16], [4, 23], [0, 29], [2, 24]]
  ];
  function nubes(c, o, s, p, cubierto) {
    var sombra = o.noche ? "#293952" : o.tarde ? "#ab91a9" : mezcla(color(p, 1), "#8499ba", 0.40);
    var luz = o.noche ? "#576482" : o.tarde ? "#fed3b5" : mezcla("#f8f4df", "#a5b7c1", cubierto * 0.66);
    for (var capa = 0; capa < 2; capa++) {
      var vel = capa ? 0.039 : 0.017, separación = capa ? 91 : 66;
      var viaje = o.m * vel - o.t * (capa ? 1.65 : 0.62);
      var comienzo = Math.floor((viaje - 70) / separación), final = Math.ceil((o.W + viaje) / separación);
      for (var n = comienzo; n <= final; n++) {
        var semilla = n + capa * 319;
        if (azar(semilla + 79) > 0.82 + cubierto * 0.18) continue;
        var x = n * separación + azar(semilla + 53) * 25 - viaje;
        var y = Math.max(5, s * ((capa ? 0.13 : 0.35) + azar(semilla + 61) * 0.19));
        var talla = (capa ? 1.7 : 1.1) + azar(semilla + 255) * (capa ? 1.25 : 0.65) + cubierto * 0.45;
        var filas = capa ? elige(formasNube, semilla) : formasNube[3], pasoY = Math.max(1, Math.round(talla * (capa ? 0.8 : 0.65)));
        for (var f = 0; f < filas.length; f++) {
          var a = filas[f][0], ancho = filas[f][1], peso = f / (filas.length - 1);
          var tono = mezcla(luz, sombra, Math.pow(peso, 1.55) * 0.8 + (capa ? 0 : 0.13));
          rect(c, x + a * talla, y + f * pasoY, ancho * talla, pasoY, tono);
          if (capa && f > 1 && f < filas.length - 2) {
            rect(c, x + (a + 2) * talla, y + f * pasoY, ancho * talla * 0.38, 1, mezcla(luz, tono, 0.45));
          }
        }
      }
    }
  }

  function astro(c, o, x, y, cubierto) {
    var radio = o.noche ? 6 : o.tarde ? 8 : 6.5;
    var centro = o.noche ? "#e1e9eb" : o.tarde ? "#ffe1aa" : "#fff1ba";
    c.globalAlpha = (1 - cubierto * 0.83) * 0.18;
    óvalo(c, x, y, radio * 2.5, radio * 2.1, centro);
    c.globalAlpha = 0.31 + (1 - cubierto) * 0.69;
    var borde = mezcla(centro, "#d29275", o.noche ? 0.16 : 0.29);
    for (var f = -Math.floor(radio); f <= radio; f++) {
      var mitad = Math.floor(Math.sqrt(radio * radio - f * f));
      var ancho = mitad * 2 - (o.noche ? Math.round((f + radio) * 0.29) : 0);
      if (ancho > 0) rect(c, x - mitad, y + f, ancho, 1, f > radio / 3 ? borde : centro);
    }
    c.globalAlpha = 1;
  }

  function cielo(c, o, s) {
    var centro = perfil(o.m);
    var cubierto = lerp(nubosidad(centro.a, o.climaVista), nubosidad(centro.b, o.climaVista), centro.f);
    for (var x = 0; x < o.W; x += 8) {
      var p = perfil(mundo(o, x + 4));
      var gris = lerp(nubosidad(p.a, o.climaVista), nubosidad(p.b, o.climaVista), p.f);
      var alto = mezcla(color(p, 0), o.hora.cielo[0], o.noche ? 0.87 : o.tarde ? 0.72 : 0.23);
      var medio = mezcla(alto, color(p, 1), o.noche ? 0.12 : 0.39);
      var bajo = mezcla(color(p, 1), o.hora.cielo[6], o.noche ? 0.83 : o.tarde ? 0.67 : 0.09);
      alto = mezcla(alto, "#566980", gris * (o.noche ? 0.08 : 0.31));
      bajo = mezcla(bajo, "#d2d9d8", gris * (o.noche ? 0.08 : 0.34));
      if (o.tarde) medio = mezcla(medio, "#b990ab", 0.51);
      for (var y = 0; y < s; y += 3) {
        var h = y / s;
        rect(c, x, y, 8, 3, h < 0.64 ? mezcla(alto, medio, h / 0.64) : mezcla(medio, bajo, (h - 0.64) / 0.36));
      }
    }
    if (o.noche) for (var a = 0; a < Math.ceil(o.W / 5); a++) {
      var sx = mod(azar(a + 16) * o.W - o.m * 0.008, o.W), sy = Math.round(azar(a + 375) * s * 0.66);
      c.globalAlpha = (0.38 + Math.sin(o.t * 1.6 + a) * 0.24) * (1 - cubierto * 0.75);
      rect(c, sx, sy, 1, 1, a % 3 ? "#c5d7e9" : "#fff1cc");
      if (a % 13 === 0) {
        rect(c, sx - 1, sy, 3, 1, "#c5d7e9");
        rect(c, sx, sy - 1, 1, 3, "#c5d7e9");
      }
    }
    c.globalAlpha = 1;
    astro(c, o, o.W * 0.79, Math.max(14, s * (o.tarde ? 0.56 : 0.22)), cubierto);
    nubes(c, o, s, centro, cubierto);
  }

  var capasSierra = [
    { avance: 0.028, ancho: 92, altura: 1.18, horizonte: 18 },
    { avance: 0.057, ancho: 75, altura: 0.96, horizonte: 12 },
    { avance: 0.096, ancho: 67, altura: 0.79, horizonte: 7 }
  ];
  function cresta(u, ancho, semilla) {
    var q = u / ancho, isla = Math.floor(q), f = q - isla;
    var centro = 0.28 + azar(isla + semilla) * 0.43;
    var perfil = f < centro ? f / centro : (1 - f) / (1 - centro);
    var h = 0.36 + azar(isla + semilla + 900) * 0.57;
    return perfil * h * 0.73 + 0.12 + Math.sin(u * 0.13 + semilla) * 0.065 + Math.sin(u * 0.29) * 0.024;
  }

  function cimaSierra(o, s, capa, x, p) {
    var plano = capasSierra[capa], u = x - o.vx + o.m * plano.avance + capa * 211;
    var altura = 12 + lerp(p.a.altura, p.b.altura, p.f);
    return Math.round(s - plano.horizonte - cresta(u, plano.ancho, capa * 47) * altura * plano.altura);
  }

  function sierras(c, o, s) {
    for (var x = 0; x < o.W; x += 2) {
      var p = perfil(mundo(o, x)), horizonte = color(p, 1), cerca = color(p, 3), lejos = color(p, 2);
      var nieve = lerp(p.a.nieve || p.a.clave === "corona" ? 1 : 0, p.b.nieve || p.b.clave === "corona" ? 1 : 0, p.f);
      for (var capa = 0; capa < capasSierra.length; capa++) {
        var u = x - o.vx + o.m * capasSierra[capa].avance;
        var y = cimaSierra(o, s, capa, x, p), ladera = s - y;
        var base = capa === 0 ? mezcla(lejos, horizonte, 0.32) : capa === 1 ? mezcla(cerca, lejos, 0.38) : cerca;
        var tinta = o.tono(base), lomo = Math.sin(u / 8 + capa) * 0.56 + Math.sin(u / 17 + capa * 2) * 0.44;
        rect(c, x, y, 2, ladera + 1, tinta);
        if (ladera > 12) {
          var tono = o.tono(lomo > 0 ? mezcla(base, horizonte, 0.22 + capa * 0.045) : mezcla(base, "#425976", 0.22 + capa * 0.055));
          var alto = Math.max(1, Math.round(Math.abs(lomo) * ladera * 0.86));
          rect(c, x, y + 2, 2, alto, tono);
          if (capa > 0 && mod(Math.floor(u / 2), 7) < 2) rect(c, x, y + alto + 3, 2, 1, tono);
        }
        if (nieve > 0.03 && ladera > 31 - capa * 1.5) {
          var nevero = Math.round((ladera - 27) * (0.39 + Math.max(lomo, 0) * 0.23));
          var blanco = lomo < -0.18 ? "#d3e0e9" : "#f2f3ea";
          rect(c, x, y, 2, Math.max(1, nevero), o.tono(mezcla(base, blanco, nieve * 0.91)));
        }
      }
    }
  }

  function valles(c, o, s) {
    // El extremo de cada ladera baja hacia la misma abertura, a medida que avanza el fondo.
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x), p = perfil(m), u = x - o.vx + o.m * 0.095;
      var amplitud = lerp(p.a.altura, p.b.altura, p.f) * 0.40;
      var paso = Math.sin(u / 26) * 0.5 + 0.5;
      var ladera = paso * paso * amplitud * (0.72 + Math.sin(u / 11) * 0.24);
      var y = Math.round(s - 5 - ladera), agua = lerp(p.a.agua ? 1 : 0, p.b.agua ? 1 : 0, p.f);
      var base = o.tono(mezcla(color(p, 3), color(p, 4), 0.52));
      var cresta = mezcla(base, o.tono(color(p, 1)), 0.20);
      rect(c, x, y, 2, s - y, base);
      rect(c, x, y + 1, 2, 1, cresta);
      if (ladera > 3) rect(c, x, y + 3 + Math.round(ladera * 0.43), 2, 1, mezcla(base, "#38504a", 0.22));
      if (paso < 0.40 && agua < 0.95) {
        var arroyo = o.tono(mezcla(color(p, 3), "#8ac0bf", 0.57));
        c.globalAlpha = (1 - agua) * suave((0.40 - paso) / 0.24);
        rect(c, x, s - 4 - Math.round(ladera * 0.27), 2, 1.5 + (1 - paso) * 1.2, arroyo);
        c.globalAlpha = 1;
      }
    }
  }

  var caseríos = {
    paleta: ["faro", 0.82], bosqueVerde: ["aldea", 0.25], luna: ["mirador", 0.79],
    iris: ["aleros", 0.19], furia: ["aldea", 0.78],
    portual: ["faro", 0.20], arborada: ["palafito", 0.79], cenizo: ["mirador", 0.21],
    aromaflor: ["aldea", 0.82], corona: ["refugio", 0.25], ruta217: ["refugio", 0.75],
    porcelana: ["ciudad", 0.83], saeta: ["ciudad", 0.23], electrorroca: ["mirador", 0.82],
    luminalia: ["ciudad", 0.21], galarCampo: ["aldea", 0.74], meseta: ["mirador", 0.23],
    paldeaSierra: ["refugio", 0.76]
  };
  function caserío(c, o, r, x, y, estilo) {
    var ladera = o.tono(mezcla(r.color[3], r.color[1], 0.39));
    var fachada = o.tono(mezcla(r.color[7], r.color[1], 0.42));
    var sombra = o.tono(mezcla(r.color[8], r.color[2], 0.48));
    var tejado = o.tono(mezcla(r.color[8], r.color[1], 0.25));
    var luz = o.noche ? mezcla("#ffce82", fachada, 0.29) : sombra;

    forma(c, ladera, [x - 23, y + 5, x - 14, y - 1, x + 15, y - 1, x + 25, y + 4]);
    rect(c, x - 15, y, 31, 1, fachada);
    for (var n = -1; n <= 1; n++) {
      var bx = x + n * 11, piso = y + (n ? 1 : -1);
      var ancho = 7 + (n === 0 ? 2 : 0), alto = 4 + mod(n, 2) + (n === 0 ? 3 : 0);
      var torre = (estilo === "faro" || estilo === "mirador") && n === 0;
      if (torre) alto += 6;
      if (estilo === "ciudad") alto += 4 + mod(n * 13, 5);
      rect(c, bx - ancho / 2, piso - alto, ancho, alto, fachada);
      rect(c, bx + ancho / 2 - 2, piso - alto, 2, alto, sombra);
      if (torre || estilo === "ciudad") {
        rect(c, bx - ancho / 2 - 1, piso - alto - 2, ancho + 2, 2, tejado);
        rect(c, bx - 1, piso - alto - (torre ? 5 : 4), 2, 3, sombra);
      } else {
        var alturaTecho = estilo === "refugio" ? 5 : estilo === "aleros" ? 2 : 3;
        forma(c, tejado, [bx - ancho / 2 - 2, piso - alto, bx - ancho / 2 + 2, piso - alto - alturaTecho,
          bx + ancho / 2 - 2, piso - alto - alturaTecho, bx + ancho / 2 + 2, piso - alto]);
        if (estilo === "refugio") rect(c, bx - 2, piso - alto - alturaTecho, 5, 1, o.tono("#e1e7e6"));
        if (estilo === "palafito") rect(c, bx + 1, piso + 1, 1, 3, sombra);
      }
      for (var f = piso - alto + 2; f < piso - 1; f += 4) rect(c, bx - 2, f, 2, 1, luz);
      if (estilo === "aleros" && n === 0) rect(c, bx - 6, piso - 4, 12, 1, tejado);
    }
  }

  function caseríosEnLadera(c, o, s) {
    var capa = 2, avance = capasSierra[capa].avance;
    var desde = o.m + (-o.vx - 27) / avance;
    var hasta = o.m + (o.W - o.vx + 27) / avance;
    for (var vuelta = Math.max(0, Math.floor(desde / largo)); vuelta * largo <= hasta; vuelta++) {
      for (var i = 0; i < tramos.length; i++) {
        var r = tramos[i], caseríoDelTramo = caseríos[r.clave];
        if (!caseríoDelTramo) continue;
        var m = vuelta * largo + r.inicio + r.metros * caseríoDelTramo[1];
        if (m < desde || m > hasta) continue;
        var x = Math.round(o.vx + (m - o.m) * avance);
        var p = perfil(mundo(o, x));
        var y = Math.min(s - 7, cimaSierra(o, s, capa, x, p) + 6);
        caserío(c, o, r, x, y, caseríoDelTramo[0]);
      }
    }
  }

  function tierra(c, o, s) {
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x + 1), p = perfil(m), u = m * cpm;
      var ond = Math.round(Math.sin(u / 9) * 1.35), hierba = o.tono(color(p, 4)), camino = o.tono(color(p, 5));
      rect(c, x, s, 2, o.H - s, hierba);
      rect(c, x, s + 5 + ond, 2, 13, camino);
      rect(c, x, s + 5 + ond, 2, 1, mezcla(camino, hierba, 0.48));
      rect(c, x, s + 17 + ond, 2, 1, mezcla(camino, hierba, 0.44));
      rect(c, x, s + 25 + Math.round(Math.sin(u / 19) * 2), 2, o.H - s, mezcla(hierba, "#283c42", 0.28));
      var r = azar(Math.floor(u / 2));
      if (r > 0.56) rect(c, x, s + 20 + (Math.floor(r * 13) % 4), 1, 1, mezcla(hierba, "#d8cf91", 0.35));
      if (r < 0.21) rect(c, x, s + 9 + (Math.floor(r * 43) % 6), 1.2, 0.6, mezcla(camino, "#676357", 0.26));
    }
  }

  function costa(c, o, s) {
    // El agua se retira hacia el horizonte al entrar tierra adentro.
    var agua = o.tono("#609fa8"), espuma = o.tono("#bfded5"), orilla = o.tono("#d5c49b");
    for (var x = 0; x < o.W; x += 2) {
      var m = mundo(o, x), p = perfil(m);
      var cantidad = lerp(p.a.agua ? 1 : 0, p.b.agua ? 1 : 0, p.f);
      if (cantidad < 0.02) continue;
      var u = m * cpm, profundidad = (10 + 4 * Math.sin(u / 26)) * cantidad;
      profundidad *= lerp(aguasAnchas.includes(p.a.clave) ? 2.1 : 1, aguasAnchas.includes(p.b.clave) ? 2.1 : 1, p.f);
      c.globalAlpha = cantidad;
      rect(c, x, s - profundidad - 4, 2, profundidad + 4, agua);
      rect(c, x, s - 2 - Math.sin(u / 11), 2, 3, orilla);
      if (mod(u + o.t * 4, 18) < 7) rect(c, x, s - 5 - Math.sin(u / 11), 2, 0.7, espuma);
      if (profundidad > 14 && mod(u - o.t * 3, 33) < 10) rect(c, x, s - 8 - profundidad * 0.42, 2, 0.6, espuma);
    }
    c.globalAlpha = 1;
  }

  function árbol(c, o, r, x, y, z) {
    var hoja = o.tono(r.color[6]), luz = mezcla(hoja, "#d6db9d", 0.28), sombra = mezcla(hoja, "#25383c", 0.35);
    var tronco = o.tono("#806c55"), tipo = r.árbol;
    if (tipo === "palma") {
      forma(c, tronco, [x - 2, y, x + 2, y, x + 9, y - z - 2, x + 6, y - z - 3]);
      forma(c, hoja, [x + 7, y - z, x - 8, y - z - 8, x - 15, y - z - 5, x - 3, y - z - 4, x - 10, y - z + 3, x + 8, y - z, x + 23, y - z + 4, x + 15, y - z - 7]);
      línea(c, x + 7, y - z, x - 10, y - z - 6, luz);
      línea(c, x + 9, y - z, x + 20, y - z + 2, luz);
      for (var marca = 3; marca < z - 2; marca += 4) rect(c, x - 1 + marca * 7 / z, y - marca, 2, 1, mezcla(tronco, "#4b4650", 0.32));
      return;
    }
    rect(c, x - 2, y - z * 0.55, 4, z * 0.55, tronco);
    rect(c, x + 1, y - z * 0.51, 1, z * 0.51, mezcla(tronco, "#363843", 0.35));
    if (tipo === "pino" || tipo === "abeto") {
      for (var j = 2; j >= 0; j--) {
        var cy = y - z + j * z * 0.22, w = 4 + j * 2.2;
        forma(c, j % 2 ? luz : hoja, [x, cy, x + w, cy + z * 0.46, x - w, cy + z * 0.46]);
        forma(c, sombra, [x, cy + 2, x + w, cy + z * 0.46, x + 1, cy + z * 0.37]);
        if (r.nieve) forma(c, o.tono("#d5ded4"), [x, cy, x + w * 0.6, cy + z * 0.29, x - w * 0.47, cy + z * 0.22]);
      }
      return;
    }
    var ancho = tipo === "olivo" || tipo === "selva" ? z * 0.65 : tipo === "urbano" || tipo === "jardín" ? z * 0.32 : z * 0.49;
    óvalo(c, x, y - z * 0.57, ancho, z * 0.35, sombra);
    óvalo(c, x - ancho * 0.31, y - z * 0.73, ancho * 0.68, z * 0.29, hoja);
    óvalo(c, x + ancho * 0.29, y - z * 0.79, ancho * 0.55, z * 0.23, luz);
    for (var rama = 0; rama < 7; rama++) {
      var semilla = z * 11 + rama, px = x + (azar(semilla) - 0.5) * ancho * 1.45;
      var py = y - z * (0.46 + azar(semilla + 6) * 0.44);
      rect(c, px, py, 1.6, 0.5, rama % 3 ? mezcla(hoja, luz, 0.56) : sombra);
    }
    if (tipo === "otoño") for (var brote = -1; brote <= 1; brote++) rect(c, x + brote * ancho * 0.47, y - z * (0.57 + brote * 0.17), 1.5, 1, o.tono("#e0a754"));
  }

  function poste(c, x, y, h, o, lámpara) {
    rect(c, x, y - h, 1, h, o.tono("#655d52"));
    if (!lámpara) { rect(c, x - 3, y - h + 2, 7, 1, o.tono("#655d52")); return; }
    var halo = o.noche ? "rgba(255,207,132,.16)" : "rgba(255,220,165,.18)";
    if (o.noche) óvalo(c, x + 1, y - h, 4, 4, halo);
    rect(c, x - 1, y - h - 2, 3, 4, o.noche ? "#f4cb83" : "#d5bda0");
    rect(c, x - 1.5, y - h - 3, 4, 1, o.tono("#5c5654"));
  }

  function detalle(c, o, r, x, y) {
    var muro = o.tono(r.color[7]), techo = o.tono(r.color[8]), piedra = mezcla(muro, techo, 0.43);
    var sombra = mezcla(piedra, "#384651", 0.30), verde = o.tono(r.color[6]);
    var i;
    switch (r.nombre) {
    case "Kanto":
      for (i = -1; i <= 1; i++) poste(c, x + i * 18, y, 13, o, false);
      línea(c, x - 18, y - 10, x - 9, y - 8, sombra); línea(c, x - 9, y - 8, x, y - 10, sombra);
      línea(c, x, y - 10, x + 9, y - 8, sombra); línea(c, x + 9, y - 8, x + 18, y - 10, sombra);
      break;
    case "Johto":
    case "Hisui":
      rect(c, x - 11, y - 11, 2, 11, techo); rect(c, x + 9, y - 11, 2, 11, techo);
      rect(c, x - 13, y - 10, 26, 2, muro);
      forma(c, techo, [x - 16, y - 13, x - 9, y - 15, x + 9, y - 15, x + 16, y - 13, x + 12, y - 12, x - 12, y - 12]);
      if (r.nombre === "Hisui") { rect(c, x - 2, y - 11, 4, 5, o.tono("#b56c59")); rect(c, x - 1, y - 9, 2, 1, muro); }
      else { poste(c, x - 17, y, 6, o, true); poste(c, x + 17, y, 6, o, true); }
      break;
    case "Hoenn":
      rect(c, x - 23, y - 5, 46, 2, piedra);
      for (i = -20; i <= 20; i += 8) { rect(c, x + i, y - 8, 1.6, 8, sombra); rect(c, x + i - 1, y - 8, 3, 1, muro); }
      rect(c, x - 21, y - 7, 42, 1, techo);
      break;
    case "Sinnoh":
    case "Galar":
      for (i = -20; i <= 20; i += 5) {
        var alto = r.nieve ? 3 + Math.round(4 * azar(i)) : 3 + Math.round(2 * azar(i));
        forma(c, piedra, [x + i, y, x + i - 1, y - alto + 1, x + i + 1, y - alto, x + i + 5, y - alto, x + i + 5, y]);
        rect(c, x + i + 1, y - alto + 1, 3, 1, r.nieve ? o.tono("#dce6db") : muro);
        rect(c, x + i + 1, y - 1, 3, 0.5, sombra);
      }
      if (!r.nieve) poste(c, x + 12, y, 12, o, true);
      break;
    case "Teselia":
      rect(c, x - 27, y - 5, 54, 2, techo);
      for (i = -21; i <= 21; i += 42) {
        rect(c, x + i - 1, y - 16, 2, 16, sombra);
        rect(c, x + i - 2, y - 17, 4, 1, muro);
        línea(c, x + i, y - 16, x, y - 6, piedra);
      }
      for (i = -15; i <= 15; i += 5) rect(c, x + i, y - 6 - Math.abs(i) / 2.5, 0.7, 1 + Math.abs(i) / 2.5, piedra);
      break;
    case "Kalos":
      for (i = -15; i <= 15; i += 10) {
        rect(c, x + i - 4, y - 3, 8, 3, piedra); óvalo(c, x + i, y - 4, 3.5, 2, verde);
        rect(c, x + i - 1, y - 5, 2, 1, o.tono("#cd949b"));
      }
      poste(c, x - 22, y, 12, o, true); poste(c, x + 22, y, 12, o, true);
      break;
    case "Alola":
      for (i = -2; i <= 2; i++) {
        rect(c, x + i * 7, y - 2, 6, 2, piedra);
        if (i % 2 === 0) rect(c, x + i * 7 + 2, y - 7, 1, 6, sombra);
      }
      forma(c, muro, [x - 11, y - 7, x - 6, y - 12, x + 7, y - 12, x + 11, y - 7]);
      rect(c, x - 10, y - 9, 20, 1, techo);
      break;
    case "Paldea":
      forma(c, muro, [x - 6, y, x - 4, y - 16, x + 4, y - 16, x + 6, y]);
      forma(c, techo, [x - 5, y - 16, x, y - 22, x + 5, y - 16]);
      rect(c, x - 1, y - 4, 2, 4, sombra);
      for (i = 0; i < 4; i++) {
        var a = o.t * 0.85 + i * Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a);
        línea(c, x, y - 15, x + cx * 11, y - 15 + cy * 11, sombra);
        línea(c, x + cx * 4, y - 15 + cy * 4, x + cx * 11 - cy * 2, y - 15 + cy * 11 + cx * 2, muro);
      }
      rect(c, x - 1, y - 16, 2, 2, sombra);
      break;
    }
  }

  function ventana(c, x, y, w, h, o) {
    rect(c, x - 1, y - 1, w + 2, h + 2, "#4e5057");
    rect(c, x, y, w, h, o.noche ? "#f3c376" : "#8cb9c3");
    rect(c, x + Math.floor(w / 2), y, 1, h, "#69646a");
    rect(c, x - 1, y + h, w + 2, 1, "#c5ae9b");
  }
  function edificio(c, o, región, x, piso, principal) {
    var muro = o.tono(región.color[7]), techo = o.tono(región.color[8]), oscuro = mezcla(muro, "#293747", 0.33);
    var estilo = región.edificio, w = principal ? 47 : 26, h = principal ? 27 : 16, l = x - w / 2, y = piso - h;
    if (estilo === "aleros" || estilo === "torre") {
      var pisos = principal ? 4 : 2;
      for (var p = 0; p < pisos; p++) {
        var ww = w - p * 6, yy = piso - (p + 1) * 10;
        rect(c, x - ww / 2, yy, ww, 10, muro);
        rect(c, x - ww / 2 + 2, yy + 8, ww - 4, 1, oscuro);
        rect(c, x - ww / 2 + 2, yy + 2, 2, 6, oscuro);
        rect(c, x + ww / 2 - 4, yy + 2, 2, 6, oscuro);
        forma(c, techo, [x - ww / 2 - 4, yy, x - ww / 2 + 3, yy - 4, x + ww / 2 - 3, yy - 4, x + ww / 2 + 4, yy]);
        rect(c, x - ww / 2 + 1, yy - 2, ww - 2, 1, mezcla(techo, "#d6bf9d", 0.33));
        ventana(c, x - 3, yy + 3, 6, 4, o);
      }
      if (principal) rect(c, x, piso - pisos * 10 - 8, 1, 6, o.tono("#e2a96a"));
      return;
    }
    if (estilo === "puerto" || estilo === "ladrillo" || estilo === "bulevar") {
      var torres = principal ? 3 : 1;
      for (var j = 0; j < torres; j++) {
        var wx = l + j * 15, alto = h + (j === 1 ? 13 : 0);
        rect(c, wx, piso - alto, principal ? 16 : w, alto, j % 2 ? oscuro : muro);
        rect(c, wx - 1, piso - alto - 2, principal ? 18 : w + 2, 3, techo);
        for (var v = 6; v < alto - 3; v += 8) ventana(c, wx + 4, piso - v - 4, 5, 4, o);
        if (estilo === "ladrillo") {
          for (var ladrillo = 3; ladrillo < alto; ladrillo += 4) rect(c, wx + 1, piso - ladrillo, 2, 1, oscuro);
          if (principal) { rect(c, wx + 10, piso - alto - 9, 3, 9, techo); rect(c, wx + 9, piso - alto - 9, 5, 1, oscuro); }
        }
        if (estilo === "bulevar") forma(c, techo, [wx - 1, piso - alto, wx + 4, piso - alto - 6, wx + 12, piso - alto - 6, wx + 17, piso - alto]);
      }
      return;
    }
    if (estilo === "palafito" || estilo === "playa") {
      for (var pie = 2; pie < w; pie += 9) rect(c, l + pie, piso - 9, 2, 10, oscuro);
      y -= 5; piso -= 5;
    }
    rect(c, l, y, w, h, muro);
    rect(c, l + w - 3, y, 3, h, oscuro);
    var altoTecho = estilo === "alpino" ? 15 : estilo === "arcos" ? 6 : 10;
    forma(c, techo, [l - 4, y + 1, l + 5, y - altoTecho, l + w - 5, y - altoTecho, l + w + 4, y + 1]);
    for (var fila = 2; fila < altoTecho; fila += 3) {
      var borde = fila * 9 / altoTecho;
      rect(c, l - 3 + borde, y - fila, w + 6 - 2 * borde, 1, mezcla(techo, "#e5ba9c", 0.27));
    }
    if (estilo === "alpino") forma(c, o.tono("#e3e7dd"), [l - 2, y - 1, l + 5, y - altoTecho, l + w - 5, y - altoTecho, l + w + 1, y - 3, x + 3, y - 6, x - 7, y - 4]);
    if (estilo === "arcos" && principal) {
      rect(c, x - 5, y - 22, 10, 22, muro);
      rect(c, x + 3, y - 22, 2, 22, oscuro);
      ventana(c, x - 2, y - 15, 4, 5, o);
      forma(c, techo, [x - 8, y - 22, x - 6, y - 26, x - 2, y - 30, x + 2, y - 30, x + 6, y - 26, x + 8, y - 22]);
      rect(c, x - 8, y - 22, 16, 2, oscuro);
    }
    for (var a = 6; a + 5 < w; a += 9) {
      if (estilo === "arcos" && principal) {
        óvalo(c, l + a + 2, y + 9, 2.5, 2.5, oscuro);
        rect(c, l + a - 0.5, y + 9, 5, 6, oscuro);
        rect(c, l + a - 1, y + 16, 6, 1, mezcla(muro, "#f6e6bb", 0.5));
      }
      else ventana(c, l + a, y + 7, 4, 5, o);
    }
    if (estilo === "aldea" || estilo === "palafito") {
      rect(c, l + 2, y + 2, w - 4, 1, oscuro);
      for (var tabla = 5; tabla < w - 4; tabla += 7) rect(c, l + tabla, y + 3, 1, h - 3, oscuro);
    }
    rect(c, x - 2, piso - 7, 5, 7, oscuro);
    rect(c, l - 2, piso - 1, w + 4, 1, techo);
  }

  function flora(c, o, r, x, y, tiempo, cantidad) {
    var base = o.tono(r.color[6]), punta = mezcla(base, "#c3c98a", 0.34);
    for (var j = 0; j < cantidad; j++) {
      var px = x + j * 2.3, h = 2.5 + azar(j + 13) * 4.5, aire = Math.sin(tiempo + j * 0.9) * 1.3;
      forma(c, j % 3 === 0 ? punta : base, [px - 1.4, y, px + aire - 0.7, y - h, px + aire + 0.6, y - h + 1, px + 1.4, y]);
    }
  }

  function estanque(c, o, x, y, ancho) {
    óvalo(c, x, y + 0.5, ancho + 1, 5, o.tono("#627b65"));
    óvalo(c, x, y, ancho, 4.2, o.tono("#568f9e"));
    var r = mod(o.t * 0.65, 1);
    rect(c, x - 7 + r * 4, y + 1, 8, 0.7, o.tono("#9fd9d5"));
    rect(c, x + 3 - r * 3, y - 1.5, 4, 0.6, o.tono("#b4dfd2"));
  }

  function torrePrisma(c, o, x, y) {
    var acero = o.tono("#77799a"), luz = o.tono("#e8c38a"), sombra = o.tono("#505878");
    c.save();
    c.translate(0, y);
    c.scale(1, Math.min(1, (y - 5) / 93));
    y = 0;
    forma(c, sombra, [x - 21, y, x - 11, y - 26, x - 6, y - 54, x - 3, y - 77, x + 3, y - 77,
      x + 6, y - 54, x + 11, y - 26, x + 21, y, x + 10, y, x + 5, y - 22,
      x - 5, y - 22, x - 10, y]);
    for (var i = 0; i < 3; i++) {
      var nivel = y - 17 - i * 18, ancho = 18 - i * 4;
      rect(c, x - ancho, nivel, ancho * 2, 3, acero);
      línea(c, x - ancho, nivel, x + ancho, nivel, luz);
    }
    rect(c, x - 1, y - 91, 2, 14, acero);
    rect(c, x - 1, y - 93, 2, 3, o.noche ? "#ffe2a5" : luz);
    c.restore();
  }

  function volcán(c, o, x, y) {
    var base = o.tono("#66535d"), cara = o.tono("#8f695e"), brillo = o.tono("#d58659");
    forma(c, base, [x - 115, y, x - 82, y - 10, x - 43, y - 36, x - 20, y - 61,
      x + 1, y - 65, x + 15, y - 60, x + 50, y - 28, x + 105, y]);
    forma(c, cara, [x - 76, y, x - 35, y - 31, x - 18, y - 58, x + 2, y - 62,
      x - 5, y - 47, x - 18, y - 29, x - 18, y - 17, x - 33, y]);
    línea(c, x - 19, y - 60, x + 12, y - 59, brillo);
    humo(c, o, x - 3, y - 64, "#b1a3a3");
  }

  function humo(c, o, x, y, color) {
    for (var i = 0; i < 6; i++) {
      var edad = mod(o.t * 0.30 + i / 6, 1), radio = 2 + edad * 10;
      c.globalAlpha = (1 - edad) * 0.37;
      óvalo(c, x + edad * 26, y - edad * 29, radio, radio * 0.48, o.tono(color));
    }
    c.globalAlpha = 1;
  }

  function chimeneas(c, o, x, y) {
    for (var i = 0; i < 5; i++) {
      var z = 17 + (i * 13 % 27), cx = x + (i - 2) * 16;
      rect(c, cx - 6, y - z, 10, z, o.tono("#78575c"));
      rect(c, cx - 7, y - z, 12, 3, o.tono("#594c59"));
      rect(c, cx - 5, y - z + 8, 8, 2, o.tono("#a47a72"));
      humo(c, o, cx, y - z, "#b5a7a1");
    }
  }

  function gruta(c, o, r, x, y) {
    var base = o.tono(r.color[3]), cara = o.tono(r.color[2]), hondo = mezcla(base, "#303443", 0.77);
    forma(c, base, [x - 79, y, x - 50, y - 15, x - 38, y - 32, x - 23, y - 40, x + 5, y - 49, x + 22, y - 40, x + 46, y - 23, x + 65, y]);
    forma(c, cara, [x - 50, y - 15, x - 38, y - 32, x - 23, y - 40, x + 5, y - 49, x + 24, y - 39, x + 7, y - 39, x - 16, y - 31]);
    forma(c, hondo, [x - 19, y, x - 16, y - 12, x - 8, y - 23, x + 8, y - 24, x + 19, y - 16, x + 22, y]);
    línea(c, x + 8, y - 24, x + 19, y - 16, cara);
    for (var i = -2; i <= 2; i++) {
      var cx = x + i * 22, cy = y - 5 - azar(i + 8) * 9;
      if (r.clave === "electrorroca") {
        óvalo(c, cx, cy + 1, 10, 6, "rgba(125,205,222,.17)");
        forma(c, o.tono("#698eae"), [cx - 6, cy, cx - 3, cy - 7, cx + 2, cy - 10, cx + 6, cy - 2, cx + 3, cy + 4]);
        forma(c, o.tono("#93d5d8"), [cx - 3, cy - 7, cx + 2, cy - 10, cx + 3, cy - 4, cx - 3, cy + 1]);
        rect(c, cx + 1, cy - 8, 1, 1, o.tono("#e7eadc"));
      } else if (i !== 0) {
        forma(c, cara, [cx - 6, cy + 4, cx - 4, cy - 1, cx + 2, cy - 4, cx + 6, cy + 4]);
      }
    }
  }

  function puente(c, o, x, y) {
    var acero = o.tono("#687e92"), luz = o.tono("#a4bac6"), tablero = y - 12;
    for (var i = -2; i <= 2; i++) {
      var px = x + i * 34;
      rect(c, px - 2, tablero, 4, 15, acero);
      rect(c, px - 3, tablero - 26, 6, 27, acero);
      rect(c, px - 4, tablero - 27, 8, 2, luz);
      if (i === 2) continue;
      for (var j = 0; j < 34; j += 2) {
        var cable = tablero - 25 + Math.sin(j * Math.PI / 34) * 18;
        rect(c, px + j, cable, 2, 1.4, acero);
        if (j % 8 === 4) rect(c, px + j, cable, 0.7, tablero - cable, luz);
      }
    }
    rect(c, x - 82, tablero, 164, 3, acero);
    rect(c, x - 82, tablero - 1, 164, 1, luz);
  }

  function señalesDelPaisaje(c, o, r, x, s) {
    switch (r.clave) {
    case "paleta":
      edificio(c, o, r, x - 32, s, false);
      edificio(c, o, r, x + 14, s + 2, false);
      detalle(c, o, r, x + 46, s + 3);
      return;
    case "bosqueVerde":
    case "encinar":
      for (var i = -2; i <= 2; i++) árbol(c, o, r, x + i * 28, s, 30 + 4 * mod(i, 3));
      if (r.clave === "encinar") detalle(c, o, r, x + 8, s);
      return;
    case "luna":
    case "electrorroca":
      gruta(c, o, r, x, s + 1);
      return;
    case "iris":
      edificio(c, o, r, x - 52, s, false);
      edificio(c, o, r, x, s, true);
      detalle(c, o, r, x + 50, s + 1);
      return;
    case "furia":
      for (var orilla = -2; orilla <= 2; orilla++) flora(c, o, r, x + orilla * 23, s, o.t * 2.1 + orilla, 6);
      return;
    case "portual":
      edificio(c, o, r, x - 38, s, false);
      edificio(c, o, r, x + 42, s + 1, false);
      detalle(c, o, r, x + 4, s + 1);
      return;
    case "arborada":
      árbol(c, o, r, x - 32, s, 46);
      árbol(c, o, r, x + 25, s, 41);
      edificio(c, o, r, x - 30, s - 22, false);
      edificio(c, o, r, x + 29, s - 16, false);
      línea(c, x - 21, s - 25, x + 9, s - 18, o.tono("#a28b66"));
      línea(c, x - 21, s - 29, x + 9, s - 22, o.tono("#bdad79"));
      return;
    case "aromaflor":
      for (var prado = -3; prado <= 3; prado++) flores(c, o, x + prado * 17, s - mod(prado, 3) * 2, prado);
      return;
    case "corona":
      forma(c, o.tono("#76899f"), [x - 89, s, x - 43, s - 18, x - 31, s - 40, x + 4, s - 62, x + 15, s - 52, x + 35, s - 43, x + 46, s - 23, x + 83, s]);
      forma(c, o.tono("#dae3e4"), [x - 29, s - 41, x + 4, s - 62, x + 15, s - 52, x + 32, s - 44, x + 17, s - 44, x + 11, s - 48, x + 1, s - 43, x - 5, s - 46]);
      detalle(c, o, r, x + 27, s);
      return;
    case "ruta217":
      detalle(c, o, r, x - 31, s + 1);
      edificio(c, o, r, x + 15, s, false);
      return;
    case "porcelana":
      edificio(c, o, r, x - 53, s - 9, false);
      edificio(c, o, r, x - 15, s - 8, true);
      edificio(c, o, r, x + 43, s - 12, true);
      detalle(c, o, r, x + 5, s + 2);
      return;
    case "saeta":
      puente(c, o, x, s);
      return;
    }
    if (r.clave === "luminalia") {
      edificio(c, o, r, x - 54, s, false);
      torrePrisma(c, o, x, s);
      edificio(c, o, r, x + 52, s, false);
    } else if (r.clave === "wela" || r.clave === "cenizo") volcán(c, o, x, s);
    else if (r.clave === "piston") {
      chimeneas(c, o, x + 51, s);
      edificio(c, o, r, x - 21, s, true);
      detalle(c, o, r, x - 69, s);
    } else if (r.clave === "meseta") {
      edificio(c, o, r, x, s, true);
      detalle(c, o, r, x + 57, s);
    } else if (r.clave === "laverre") {
      árbol(c, o, r, x, s, 42);
      detalle(c, o, r, x + 32, s);
    } else if (r.clave === "galarCampo") {
      for (var i = -2; i <= 2; i++) {
        var tx = x + i * 14, alto = i === 0 ? 13 : 6 + mod(i, 3);
        forma(c, o.tono("#6c7880"), [tx - 5, s, tx - 2, s - alto, tx + 3, s - alto - 2, tx + 6, s]);
      }
    } else if (r.clave === "melemele" || r.clave === "paldeaLago") {
      detalle(c, o, r, x, s);
    }
  }

  function flores(c, o, x, y, i) {
    var colores = ["#f3d474", "#efd8ce", "#dd8db1", "#a18dc2"];
    for (var j = 0; j < 8; j++) {
      var dx = azar(i * 19 + j) * 16, dy = azar(i * 19 + j + 8) * 4, alto = 1 + j % 3;
      var brisa = Math.sin(o.t * 1.5 + j) * 0.65;
      línea(c, x + dx, y - dy, x + dx + brisa, y - dy - alto, o.tono("#5e814f"));
      rect(c, x + dx + brisa - 0.7, y - dy - alto - 1, 1.7, 1.4, o.tono(elige(colores, i + j)));
    }
  }

  function sueloVivo(c, o, s) {
    var desde = Math.floor(mundo(o, -10) / 32), hasta = Math.ceil(mundo(o, o.W + 10) / 32);
    for (var i = desde; i <= hasta; i++) {
      var m = i * 32, x = pantalla(o, m, 1), p = perfil(m);
      var r = azar(i + 8) < p.f ? p.b : p.a, semilla = azar(i + 64), y = s + 21 + Math.round(semilla * 2);
      if (!r.clave || semilla < 0.43) continue;
      if (r.nieve) {
        óvalo(c, x, y, 3 + semilla * 3, 1.2, o.tono("#edf1f2"));
        if (semilla > 0.77) flora(c, o, r, x, y, o.t * 0.8, 2);
      } else if (r.clave === "aromaflor") {
        flores(c, o, x - 8, y + 1, i);
      } else if (r.clave === "wela" || r.clave === "cenizo" || r.clave === "galarCampo" || r.clave === "corona") {
        forma(c, o.tono(r.clave === "wela" || r.clave === "cenizo" ? "#5b4e55" : "#586568"),
          [x - 3, y, x - 2, y - 2, x + 1, y - 3, x + 3, y - 1, x + 3, y]);
      } else if (r.clave === "akala" || r.clave === "galarBosque" || r.clave === "paldeaLago") {
        flora(c, o, r, x - 4, y, o.t * 2, 4);
      } else {
        var vaivén = Math.sin(o.t * 1.8 + i) * 0.65;
        línea(c, x, y, x + vaivén, y - 2, o.tono("#63794a"));
        rect(c, x + vaivén, y - 3, 1, 1, o.tono(r.clave === "luminalia" ? "#e49cae" : "#edc871"));
      }
    }
  }

  function dibujarHabitante(c, r, grupo, semilla, x, y, cara, t, anda, distancia) {
    var id = habitante(r, grupo, semilla);
    if (id) root.SpritesViaje.pintar(c, id, x, y, cara, t, anda, distancia);
  }

  function viajeros(c, o, s) {
    var intervalo = 390, a = Math.max(0, Math.floor(mundo(o, -30) / intervalo));
    var b = Math.ceil(mundo(o, o.W + 30) / intervalo);
    for (var i = a; i <= b; i++) {
      var m = i * intervalo + 44 + azar(i + 20) * 54;
      if (tramos[tramoEn(m)].nombre !== "Teselia") continue;
      var fase = o.t * 0.62 + azar(i) * 6;
      var x = pantalla(o, m, 1) + Math.sin(fase) * 17, y = s + 11 + mod(i, 3) * 2;
      if (x < -15 || x > o.W + 15) continue;
      sombra(c, x, y, 3);
      root.SpritesViaje.pintar(c, entrenadorDe(i * 7 + 3, false), x, y, Math.cos(fase) > 0 ? "derecha" : "izquierda", o.t + azar(i), true);
    }
  }

  function criaturasEn(c, o, s, intervalo) {
    var a = Math.max(0, Math.floor(mundo(o, -42) / intervalo)), b = Math.ceil(mundo(o, o.W + 45) / intervalo);
    for (var i = a; i <= b; i++) {
      var m = i * intervalo + 45, x = pantalla(o, m, 1), r = tramos[tramoEn(m)];
      var regional = r.primerasGeneraciones;
      if (regional !== (intervalo === 168) || x < -40 || x > o.W + 40) continue;
      var tipo = mod(i, 6), t = mod(o.t + azar(i) * 8, 8);
      var semilla = regional ? i + Math.floor(i / 6) * 2 + Math.floor(r.inicio / 11) : Math.floor(i / 6) + tipo * 3;
      if (tipo === 0) {
        var anda = t < 2.5 || t >= 6, dir = t < 4.8 ? "derecha" : "izquierda";
        var tx = x - 9 + Math.min(t, 2.5, (8 - t) * 1.25) * 3;
        var cerca = suave(t / 2.3) * suave((8 - t) / 2.6), px = x - 3 + 22 * cerca;
        sombra(c, tx, s + 14, 4);
        root.SpritesViaje.pintar(c, entrenadorDe(semilla, !regional), tx, s + 14, t >= 4.8 && t < 5.4 ? "frente" : dir, t, anda);
        flora(c, o, r, x + 13, s + 15, o.t * 2, 8);
        if (t < 3.35 || t > 5.4) {
          var seMete = px > x + 12, suelo = s + 15 + (seMete ? 2 * Math.sin(t * 5) : 0);
          if (!seMete) sombra(c, px, suelo, 4);
          var cara = t > 2 && t < 2.8 ? "espalda" : t > 5.4 && t < 6.15 ? "frente" : t < 4 ? "derecha" : "izquierda";
          dibujarHabitante(c, r, "compañía", semilla, px, suelo, cara, t, true);
        }
        flora(c, o, r, x + 11, s + 21, o.t * (t > 2.1 && t < 3.8 ? 9 : 2), 10);
      } else if (!r.nieve && r.clave !== "wela" && (tipo === 2 || (tipo === 4 && r.agua))) {
        var agua = s + 13, vuelta = Math.sin(t * Math.PI / 4), bx = x + vuelta * 11;
        estanque(c, o, x, agua, tipo === 4 ? 22 : 17);
        c.save(); c.beginPath(); c.rect(x - 27, agua - 34, 54, 35.5); c.clip();
        var salto = Math.max(0, Math.sin((t - 1.2) * 3)) * (t > 1.2 && t < 2.25 ? 7 : 0);
        dibujarHabitante(c, r, "agua", semilla, bx, agua + 3 - salto, t < 2 || t > 6 ? "derecha" : "izquierda", t, true);
        c.restore();
        var onda = t - 2.18;
        if (onda > 0 && onda < 0.9) {
          c.globalAlpha = 1 - onda;
          rect(c, bx - 2 - onda * 9, agua + 1, 4 + onda * 18, 0.7, o.tono("#cdf0e4"));
          for (var d = -1; d <= 1; d++) rect(c, bx + d * (2 + onda * 9), agua - Math.sin(onda * Math.PI) * 5, 0.7, 0.7, o.tono("#dfede2"));
          c.globalAlpha = 1;
        }
      } else {
        var grupo = tipo === 4 || (r.nieve && tipo < 3) ? "roca" : o.noche && tipo === 5 ? "noche" : tipo === 1 ? "hierba" : "pradera";
        var dx = Math.sin(t * Math.PI / 4) * 8, dir2 = t < 2 || t > 6 ? "derecha" : "izquierda";
        var y = s + (tipo === 1 ? 7 : 19), avance = tipo !== 4 || t < 3;
        if (tipo !== 1) sombra(c, x + dx, y, 4);
        dibujarHabitante(c, r, grupo, semilla, x + dx, y - (avance ? paso[Math.floor(t * 5) % 4] * 0.5 : 0), dir2, t, avance);
        if (tipo === 1) flora(c, o, r, x - 10, y + 1, t * 3, 9);
      }
    }
  }

  function criaturas(c, o, s) {
    criaturasEn(c, o, s, 168);
    criaturasEn(c, o, s, 108);
    var aire = Math.floor(o.m / 520);
    for (var n = aire - 2; n <= aire + 3; n++) {
      var xx = pantalla(o, n * 520 + 170, 0.56) + Math.sin(o.t * 0.6 + n) * 29;
      if (xx > -26 && xx < o.W + 25) {
        var región = tramos[tramoEn(mundo(o, xx))];
        dibujarHabitante(c, región, "aire", n, xx,
          Math.max(29, s * (0.43 + azar(n) * 0.17)) + Math.sin(o.t * 2 + n) * 3,
          Math.cos(o.t * 0.6 + n) > 0 ? "derecha" : "izquierda", o.t + azar(n), true, 0.73);
      }
    }
  }

  function atmósfera(c, o, s) {
    var n = Math.ceil(o.W / 5);
    for (var i = 0; i < n; i++) {
      var x = mod(azar(i + 53) * o.W + o.t * (3 + i % 4), o.W), p = perfil(mundo(o, x));
      var r = azar(i + 129) < p.f ? p.b : p.a, clima = o.climaVista || r.clima;
      var y = mod(azar(i + 47) * Math.max(25, s) + o.t * (clima === "lluvia" ? 45 : 5), Math.max(25, s));
      if (clima === "lluvia") {
        línea(c, x, y, x - 2.6, y + 7 + i % 4, "rgba(222,243,245,.57)");
        if (i % 6 === 0 && y > s * 0.55) rect(c, x - 1, s + 5 + i % 10, 2, 0.6, "rgba(215,238,237,.55)");
      } else if (clima === "nieve") rect(c, x + Math.sin(o.t + i) * 3, y, i % 5 === 0 ? 1.5 : 0.75, 1, "rgba(255,253,240,.83)");
      else if (clima === "niebla") {
        if (i % 4 === 0) {
          var capa = s - 10 - i % 14;
          óvalo(c, x, capa, 24 + i % 10, 2.2, "rgba(212,231,226,.18)");
          rect(c, x - 12, capa, 31, 1, "rgba(220,237,228,.10)");
        }
      } else if (clima === "ceniza") {
        if (i % 2 === 0) rect(c, x + Math.sin(o.t + i) * 3, y, 0.9, 0.9, i % 8 ? "#b69889" : "#e5a06b");
      } else if (clima === "brisa" || clima === "viento") {
        if (i % 8 === 0) {
          var tramoAire = mod(o.t + azar(i) * 5, 3) / 3;
          c.globalAlpha = Math.sin(tramoAire * Math.PI) * 0.31;
          línea(c, x, y, x + 7 + i % 9, y - 1, o.tono("#eef2e0"));
          c.globalAlpha = 1;
        }
      } else if (clima === "hojas" || clima === "pétalos" || clima === "polvo") {
        if (i % 3 === 0) rect(c, x + Math.sin(o.t * 2 + i) * 4, s * 0.55 + y * 0.48, 1.2, 0.7,
          clima === "pétalos" ? "#e9adaf" : clima === "hojas" ? "#ce995e" : "#d4b781");
      } else if (o.noche && clima !== "despejado" && i % 4 === 0) {
        c.globalAlpha = 0.35 + Math.sin(o.t * 2 + i) * 0.3;
        rect(c, x, s - 2 - azar(i + 13) * 12, 1, 1, "#f0e095"); c.globalAlpha = 1;
      }
    }
  }

  function dibujar(canvas, o) {
    // Misma escala lógica del viaje que ya usa el juego. El canvas conserva el pixelado al ampliar.
    if (canvas.width !== o.W * 2 || canvas.height !== o.H * 2) { canvas.width = o.W * 2; canvas.height = o.H * 2; }
    var c = canvas.getContext("2d"), s = Math.max(24, Math.min(o.H - 25, o.S));
    c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false;
    cielo(c, o, s); sierras(c, o, s); valles(c, o, s); caseríosEnLadera(c, o, s); costa(c, o, s);
    var límite = o.m + (o.W - o.vx + 120) / (cpm * 0.79);
    var desde = Math.max(0, Math.floor((o.m - (o.vx + 120) / (cpm * 0.79)) / largo));
    for (var vuelta = desde; vuelta * largo <= límite; vuelta++) {
      tramos.forEach(function (r) {
        var base = vuelta * largo + r.inicio;
        if (r.clave) {
          var x = pantalla(o, base + r.metros * 0.48, 0.79);
          if (x > -120 && x < o.W + 120) señalesDelPaisaje(c, o, r, x, s - 2);
        } else {
          [260, 380, 490, 610].forEach(function (distancia, i) {
            var bx = pantalla(o, base + distancia, 0.79);
            if (bx > -35 && bx < o.W + 35) edificio(c, o, r, bx, s - 2, i === 2);
          });
          var hito = pantalla(o, base + 725, 0.79);
          if (hito > -30 && hito < o.W + 30) detalle(c, o, r, hito, s + 1);
        }
      });
    }
    var ar = Math.floor(mundo(o, -18) / 52), fin = Math.ceil(mundo(o, o.W + 18) / 52);
    for (var k = ar; k < fin; k++) {
      var m = k * 52, p = perfil(m), reg = azar(k + 42) < p.f ? p.b : p.a;
      if (azar(k + 19) < (reg.arbolado || 0.70)) árbol(c, o, reg, pantalla(o, m, 1), s + 2, 14 + Math.round(azar(k) * 12));
    }
    tierra(c, o, s);
    sueloVivo(c, o, s);
    viajeros(c, o, s);
    criaturas(c, o, s);
    if (o.noche) rect(c, 0, s + 4, o.W, o.H - s - 4, "rgba(19,29,62,.25)");
    if (o.veh) sombra(c, o.veh.x + o.veh.w * o.veh.u * 0.55, s + 13, o.veh.w * o.veh.u * 0.3);
    atmósfera(c, o, s);
  }

  function zonas(max) {
    var salida = [];
    for (var vuelta = 0; vuelta * largo <= max + 200; vuelta++) {
      tramos.forEach(function (r) {
        var m = vuelta * largo + r.inicio + 40;
        if (r.primero && m <= max + 200) salida.push([m, r.nombre, r.nombre === "Teselia" ? "Unova" : r.nombre]);
      });
    }
    return salida;
  }

  // Deja la franja de los sprites por encima de la tarjeta de la consigna.
  var tema = Object.assign({}, original.tema("pokemon"), { zonas: zonas, subir: [54, 60], largo: largo,
    paradas: tramos.map(function (r) {
      return { región: r.nombre, lugar: r.lugar, clima: r.clima, m: r.inicio, largo: r.metros };
    }) });
  root.SpritesViaje.listo.catch(function (error) {
    console.warn("No pudieron cargarse todos los personajes del viaje Pokémon.", error);
  });
  root.Viajes = { CPM: cpm, tiene: original.tiene, tema: function (cat) { return cat === "pokemon" ? tema : original.tema(cat); },
    dibujar: function (cat, canvas, o) { return cat === "pokemon" ? dibujar(canvas, o) : original.dibujar(cat, canvas, o); } };
})(window);
