// Cada fila tiene la consigna en español, el año y la consigna en inglés.
CC.add("historia", { name: "Historia", color: "#f2b77a", desc: "Adivina el año de cada evento. Cuanto más cerca quedes, más puntos ganas.", anios: true, local: true, guardado: "historiaAnio" }, [
  ["¿En qué año se selló la Carta Magna en Runnymede?", "1215", "In what year was Magna Carta sealed at Runnymede?"],
  ["¿En qué año cayó Constantinopla en manos del Imperio otomano?", "1453", "In what year did Constantinople fall to the Ottoman Empire?"],
  ["¿En qué año llegó a tierra en América el primer viaje de Cristóbal Colón?", "1492", "In what year did Christopher Columbus's first voyage make landfall in the Americas?"],
  ["¿En qué año cayó México-Tenochtitlan durante la conquista española?", "1521", "In what year did Mexico-Tenochtitlan fall during the Spanish conquest?"],
  ["¿En qué año comenzó la batalla de Sekigahara en Japón?", "1600", "In what year did the Battle of Sekigahara begin in Japan?"],
  ["¿En qué año se aprobó la Declaración de Independencia de Estados Unidos?", "1776", "In what year was the United States Declaration of Independence adopted?"],
  ["Durante la Revolución francesa, ¿en qué año ocurrió la toma de la Bastilla?", "1789", "In what year was the Bastille stormed during the French Revolution?"],
  ["¿En qué año proclamó Haití su independencia de Francia?", "1804", "In what year did Haiti declare independence from France?"],
  ["¿En qué año dio Miguel Hidalgo el Grito de Dolores?", "1810", "In what year did Miguel Hidalgo give the Cry of Dolores?"],
  ["¿En qué año se libró la batalla de Waterloo?", "1815", "In what year was the Battle of Waterloo fought?"],
  ["¿En qué año entró el Ejército Trigarante a la Ciudad de México?", "1821", "In what year did the Army of the Three Guarantees enter Mexico City?"],
  ["¿En qué año derrotó el ejército de Ignacio Zaragoza a las tropas francesas en la Batalla de Puebla?", "1862", "In what year did Ignacio Zaragoza's army defeat French troops at the Battle of Puebla?"],
  ["¿En qué año abrieron al público los primeros Juegos Olímpicos modernos, en Atenas?", "1896", "In what year did the first modern Olympic Games open in Athens?"],
  ["¿En qué año realizaron los hermanos Wright su primer vuelo motorizado?", "1903", "In what year did the Wright brothers make their first powered flight?"],
  ["¿En qué año comenzó el levantamiento convocado por el Plan de San Luis para iniciar la Revolución mexicana?", "1910", "In what year did the uprising called for by the Plan of San Luis begin the Mexican Revolution?"],
  ["¿En qué año se promulgó la Constitución mexicana en Querétaro, durante el gobierno de Venustiano Carranza?", "1917", "In what year was the Mexican Constitution promulgated in Querétaro under Venustiano Carranza?"],
  ["¿En qué año entró en vigor el armisticio que puso fin a los combates en el frente occidental de la Primera Guerra Mundial?", "1918", "In what year did the armistice end fighting on the Western Front in World War I?"],
  ["¿En qué año comenzó el desembarco aliado de Normandía, conocido como el Día D?", "1944", "In what year did the Allied D-Day landings in Normandy begin?"],
  ["¿En qué año entró en vigor la Carta de las Naciones Unidas?", "1945", "In what year did the United Nations Charter enter into force?"],
  ["¿En qué año adoptó la ONU la Declaración Universal de los Derechos Humanos?", "1948", "In what year did the UN adopt the Universal Declaration of Human Rights?"],
  ["¿En qué año se lanzó el Sputnik 1, el primer satélite artificial?", "1957", "In what year was Sputnik 1, the first artificial satellite, launched?"],
  ["¿En qué año alunizó el Apolo 11?", "1969", "In what year did Apollo 11 land on the Moon?"],
  ["¿En qué año se abrieron los pasos fronterizos del Muro de Berlín?", "1989", "In what year did the Berlin Wall's border crossings open?"],
  ["¿En qué año entró en vigor el Tratado de Maastricht, que creó la Unión Europea?", "1993", "In what year did the Maastricht Treaty that created the European Union enter into force?"],
  ["¿En qué año tomó posesión Nelson Mandela como presidente de Sudáfrica?", "1994", "In what year was Nelson Mandela inaugurated as president of South Africa?"],
  ["¿En qué año se fundó México-Tenochtitlan, según la fecha tradicional?", "1325", "In what year was Mexico-Tenochtitlan founded, according to the traditional date?"],
  ["¿En qué año se libró la batalla de San Jacinto, en la que Santa Anna fue capturado por los texanos?", "1836", "In what year was the Battle of San Jacinto fought, where Santa Anna was captured by the Texans?"],
  ["¿En qué año comenzó la Guerra de los Pasteles entre México y Francia?", "1838", "In what year did the Pastry War between Mexico and France begin?"],
  ["¿En qué año se libró la batalla de Chapultepec, recordada por los Niños Héroes?", "1847", "In what year was the Battle of Chapultepec, remembered for the Niños Héroes, fought?"],
  ["¿En qué año murió Benito Juárez en el Palacio Nacional, siendo presidente?", "1872", "In what year did Benito Juárez die at the National Palace while serving as president?"],
  ["¿En qué año se inauguró la Torre Eiffel, para la Exposición Universal de París?", "1889", "In what year was the Eiffel Tower inaugurated for the Paris World's Fair?"],
  ["¿En qué año renunció Porfirio Díaz a la presidencia y partió al exilio en el vapor Ypiranga?", "1911", "In what year did Porfirio Díaz resign the presidency and leave for exile aboard the steamer Ypiranga?"],
  ["¿En qué año fue asesinado Francisco I. Madero, al final de la Decena Trágica?", "1913", "In what year was Francisco I. Madero assassinated at the end of the Ten Tragic Days?"],
  ["¿En qué año fue asesinado el archiduque Francisco Fernando de Austria en Sarajevo?", "1914", "In what year was Archduke Franz Ferdinand of Austria assassinated in Sarajevo?"],
  ["¿En qué año fue asesinado Emiliano Zapata en la hacienda de Chinameca?", "1919", "In what year was Emiliano Zapata assassinated at the Chinameca hacienda?"],
  ["¿En qué año fue asesinado Pancho Villa en Hidalgo del Parral, Chihuahua?", "1923", "In what year was Pancho Villa assassinated in Hidalgo del Parral, Chihuahua?"],
  ["¿En qué año ocurrió el Jueves Negro, la gran caída de la Bolsa de Nueva York?", "1929", "In what year did Black Thursday, the great New York Stock Exchange crash, happen?"],
  ["¿En qué año atacó Japón la base naval estadounidense de Pearl Harbor?", "1941", "In what year did Japan attack the U.S. naval base at Pearl Harbor?"],
  ["¿En qué año lanzó Estados Unidos la bomba atómica sobre Hiroshima?", "1945", "In what year did the United States drop the atomic bomb on Hiroshima?"],
  ["¿En qué año se reconoció en la Constitución el derecho de las mujeres a votar en las elecciones federales de México?", "1953", "In what year did Mexico's Constitution recognize women's right to vote in federal elections?"],
  ["¿En qué año abrió sus puertas Disneyland, el primer parque de Disney, en California?", "1955", "In what year did Disneyland, Disney's first park, open in California?"],
  ["¿En qué año fue asesinado el presidente John F. Kennedy en Dallas?", "1963", "In what year was President John F. Kennedy assassinated in Dallas?"],
  ["¿En qué año hizo Christiaan Barnard el primer trasplante de corazón de humano a humano, en Ciudad del Cabo?", "1967", "In what year did Christiaan Barnard perform the first human-to-human heart transplant in Cape Town?"],
  ["¿En qué año ocurrió la matanza de Tlatelolco, en la Plaza de las Tres Culturas?", "1968", "In what year did the Tlatelolco massacre take place in the Plaza of the Three Cultures?"],
  ["¿En qué año se jugó por primera vez un Mundial de fútbol en México?", "1970", "In what year was a FIFA World Cup played in Mexico for the first time?"],
  ["¿En qué año se estrenó en cines la primera película de Star Wars (La guerra de las galaxias)?", "1977", "In what year was the first Star Wars movie released in theaters?"],
  ["¿En qué año salió a la venta en Japón el juego Super Mario Bros. para el Nintendo clásico (NES)?", "1985", "In what year was Super Mario Bros. released in Japan for the NES?"],
  ["¿En qué año ocurrió el gran sismo del 19 de septiembre en la Ciudad de México, de magnitud 8.1?", "1985", "In what year did the great magnitude 8.1 earthquake of September 19 strike Mexico City?"],
  ["¿En qué año entró en vigor el Tratado de Libre Comercio de América del Norte (TLCAN)?", "1994", "In what year did the North American Free Trade Agreement (NAFTA) enter into force?"],
  ["¿En qué año salió a la venta en Japón la primera consola PlayStation de Sony?", "1994", "In what year was Sony's first PlayStation console released in Japan?"],
  ["¿En qué año fundaron Larry Page y Sergey Brin la empresa Google?", "1998", "In what year did Larry Page and Sergey Brin found Google?"],
  ["¿En qué año ocurrieron los atentados contra las Torres Gemelas de Nueva York?", "2001", "In what year did the attacks on New York's Twin Towers take place?"],
  ["¿En qué año lanzó Mark Zuckerberg Facebook desde la Universidad de Harvard?", "2004", "In what year did Mark Zuckerberg launch Facebook from Harvard University?"],
  ["¿En qué año se subió a YouTube su primer video, «Me at the zoo»?", "2005", "In what year was the first YouTube video, «Me at the zoo», uploaded?"],
  ["¿En qué año murió Michael Jackson, el Rey del Pop?", "2009", "In what year did Michael Jackson, the King of Pop, die?"],
  ["¿En qué año ocurrió la Noche Triste, cuando los españoles de Hernán Cortés huyeron de Tenochtitlan?", "1520", "In what year did the Noche Triste happen, when Hernán Cortés's Spaniards fled Tenochtitlan?"],
  ["¿En qué año llegó el Mayflower a Plymouth, en Norteamérica, con los peregrinos ingleses?", "1620", "In what year did the Mayflower reach Plymouth in North America with the English Pilgrims?"],
  ["¿En qué año ocurrió el Gran Incendio de Londres?", "1666", "In what year did the Great Fire of London happen?"],
  ["¿En qué año fue ejecutado en la guillotina el rey Luis XVI de Francia?", "1793", "In what year was King Louis XVI of France executed by guillotine?"],
  ["¿En qué año llegó la peste negra a Sicilia, desde donde se extendió por Europa?", "1347", "In what year did the Black Death reach Sicily, from where it spread across Europe?"],
  ["¿En qué año fundó Justo Sierra la Universidad Nacional de México, la actual UNAM?", "1910", "In what year did Justo Sierra found the National University of Mexico, today's UNAM?"],
  ["¿En qué año encontró Howard Carter la tumba de Tutankamón en Egipto?", "1922", "In what year did Howard Carter find Tutankhamun's tomb in Egypt?"],
  ["¿En qué año comenzó la Guerra Cristera en México?", "1926", "In what year did the Cristero War begin in Mexico?"],
  ["¿En qué año cruzó Charles Lindbergh el Atlántico en avión, sin escalas y solo?", "1927", "In what year did Charles Lindbergh fly solo nonstop across the Atlantic?"],
  ["¿En qué año se incendió el dirigible Hindenburg en Lakehurst, Nueva Jersey?", "1937", "In what year did the Hindenburg airship catch fire at Lakehurst, New Jersey?"],
  ["¿En qué año nació el volcán Paricutín en un campo de cultivo de Michoacán?", "1943", "In what year was the Paricutín volcano born in a cornfield in Michoacán?"],
  ["¿En qué año comenzó la Guerra de Corea?", "1950", "In what year did the Korean War begin?"],
  ["¿En qué año murió Pedro Infante en un accidente de avión en Mérida?", "1957", "In what year did Pedro Infante die in a plane crash in Mérida?"],
  ["¿En qué año ocurrió la Crisis de los misiles de Cuba?", "1962", "In what year did the Cuban Missile Crisis take place?"],
  ["¿En qué año dio Martin Luther King Jr. su discurso «Tengo un sueño» en Washington?", "1963", "In what year did Martin Luther King Jr. give his «I Have a Dream» speech in Washington?"],
  ["¿En qué año anunció Paul McCartney que se separaban los Beatles?", "1970", "In what year did Paul McCartney announce that the Beatles were breaking up?"],
  ["¿En qué año murió Elvis Presley, el Rey del Rock and Roll?", "1977", "In what year did Elvis Presley, the King of Rock and Roll, die?"],
  ["¿En qué año fue asesinado John Lennon en Nueva York?", "1980", "In what year was John Lennon murdered in New York?"],
  ["¿En qué año se jugó en México el Mundial de la «Mano de Dios» de Maradona?", "1986", "In what year was the World Cup of Maradona's «Hand of God» played in Mexico?"],
  ["¿En qué año golpeó el huracán Gilberto la península de Yucatán?", "1988", "In what year did Hurricane Gilbert hit the Yucatán Peninsula?"],
  ["¿En qué año fue asesinado Luis Donaldo Colosio en Lomas Taurinas, Tijuana?", "1994", "In what year was Luis Donaldo Colosio assassinated in Lomas Taurinas, Tijuana?"],
  ["¿En qué año murió la cantante Selena Quintanilla?", "1995", "In what year did singer Selena Quintanilla die?"],
  ["¿En qué año se estrenó Toy Story, la primera película hecha toda por computadora?", "1995", "In what year was Toy Story, the first fully computer-animated movie, released?"],
  ["¿En qué año murió Diana de Gales en un accidente de auto en París?", "1997", "In what year did Diana, Princess of Wales, die in a car crash in Paris?"],
  ["¿En qué año se publicó en el Reino Unido Harry Potter y la piedra filosofal?", "1997", "In what year was Harry Potter and the Philosopher's Stone published in the UK?"],
  ["¿En qué año ganó Vicente Fox la presidencia, terminando 71 años de gobiernos del PRI?", "2000", "In what year did Vicente Fox win the presidency, ending 71 years of PRI rule?"],
  ["¿En qué año ocurrió el gran tsunami del océano Índico del 26 de diciembre?", "2004", "In what year did the great Indian Ocean tsunami of December 26 happen?"],
  ["¿En qué año ganó Barack Obama su primera elección presidencial?", "2008", "In what year did Barack Obama win his first presidential election?"],
  ["¿En qué año fue elegido papa Jorge Mario Bergoglio, el papa Francisco?", "2013", "In what year was Jorge Mario Bergoglio elected Pope Francis?"],
  ["¿En qué año murió la reina Isabel II del Reino Unido?", "2022", "In what year did Queen Elizabeth II of the United Kingdom die?"]
]);

// Fecha de entrada al Diario para conservar las partidas del día anterior.
CC.add("historia", { anios: true, diarioDesde: "2026-12-08" }, [
  ["¿En qué año destruyeron las tropas romanas el Segundo Templo de Jerusalén?", "70", "In what year did Roman troops destroy the Second Temple in Jerusalem?"],
  ["¿En qué año sepultó el Vesubio a Pompeya?", "79", "In what year did Mount Vesuvius bury Pompeii?"],
  ["¿En qué año se inauguró la iglesia de Santa Sofía de Constantinopla reconstruida por Justiniano I?", "537", "In what year was the Hagia Sophia rebuilt by Justinian I dedicated in Constantinople?"],
  ["¿En qué año emigró Mahoma de La Meca a Medina en el viaje conocido como la Hégira?", "622", "In what year did Muhammad migrate from Mecca to Medina in the journey known as the Hijra?"],
  ["¿En qué año cruzó Tariq ibn Ziyad el estrecho de Gibraltar al frente de sus tropas?", "711", "In what year did Tariq ibn Ziyad lead his troops across the Strait of Gibraltar?"],
  ["¿En qué año coronó el papa León III a Carlomagno como emperador?", "800", "In what year did Pope Leo III crown Charlemagne emperor?"],
  ["¿En qué año se firmó el Tratado de Verdún, que dividió el Imperio carolingio entre los nietos de Carlomagno?", "843", "In what year was the Treaty of Verdun signed, dividing the Carolingian Empire among Charlemagne's grandsons?"],
  ["¿En qué año fundó el emperador Taizu la dinastía Song en China?", "960", "In what year did Emperor Taizu found the Song dynasty in China?"],
  ["¿En qué año derrotó Guillermo el Conquistador a Haroldo II en la batalla de Hastings?", "1066", "In what year did William the Conqueror defeat Harold II at the Battle of Hastings?"],
  ["¿En qué año tomaron Jerusalén los ejércitos de la Primera Cruzada?", "1099", "In what year did the armies of the First Crusade capture Jerusalem?"],
  ["¿En qué año recuperó Saladino el control de Jerusalén tras la batalla de Hattin?", "1187", "In what year did Saladin retake Jerusalem after the Battle of Hattin?"],
  ["¿En qué año fue proclamado Temuyín como Gengis Kan?", "1206", "In what year was Temüjin proclaimed Genghis Khan?"],
  ["¿En qué año adoptó Kublai Kan el nombre Yuan para su dinastía?", "1271", "In what year did Kublai Khan adopt the name Yuan for his dynasty?"],
  ["¿En qué año partió Mansa Musa, gobernante del Imperio de Malí, en peregrinación hacia La Meca?", "1324", "In what year did Mansa Musa, ruler of the Mali Empire, set out on his pilgrimage to Mecca?"],
  ["¿En qué año fue ejecutada Juana de Arco en Ruan?", "1431", "In what year was Joan of Arc executed in Rouen?"],
  ["¿En qué año promulgó el rey Sejong el alfabeto coreano conocido hoy como hangul?", "1446", "In what year did King Sejong promulgate the Korean alphabet now known as Hangul?"],
  ["¿En qué año bordeó Bartolomé Díaz el cabo de Buena Esperanza?", "1488", "In what year did Bartolomeu Dias round the Cape of Good Hope?"],
  ["¿En qué año entregó Boabdil la ciudad de Granada a los Reyes Católicos?", "1492", "In what year did Boabdil surrender the city of Granada to the Catholic Monarchs?"],
  ["¿En qué año llegó Vasco da Gama a Calicut, en la India, tras rodear África?", "1498", "In what year did Vasco da Gama reach Calicut, India, after sailing around Africa?"],
  ["¿En qué año llegó la expedición portuguesa de Pedro Álvares Cabral a la costa de Brasil?", "1500", "In what year did Pedro Álvares Cabral's Portuguese expedition reach the coast of Brazil?"],
  ["¿En qué año envió Martín Lutero sus 95 tesis al arzobispo de Maguncia?", "1517", "In what year did Martin Luther send his 95 Theses to the archbishop of Mainz?"],
  ["¿En qué año regresó Juan Sebastián Elcano a España tras completar la primera vuelta al mundo por mar?", "1522", "In what year did Juan Sebastián Elcano return to Spain after completing the first circumnavigation of the globe?"],
  ["¿En qué año fundó Francisco Pizarro la ciudad de Lima?", "1535", "In what year did Francisco Pizarro found the city of Lima?"],
  ["¿En qué año se publicó la obra de Nicolás Copérnico sobre las revoluciones de las esferas celestes?", "1543", "In what year was Nicolaus Copernicus's On the Revolutions of the Heavenly Spheres published?"],
  ["¿En qué año derrotó la Liga Santa a la flota otomana en la batalla de Lepanto?", "1571", "In what year did the Holy League defeat the Ottoman fleet at the Battle of Lepanto?"],
  ["¿En qué año promulgó el papa Gregorio XIII el calendario gregoriano?", "1582", "In what year did Pope Gregory XIII promulgate the Gregorian calendar?"],
  ["¿En qué año publicó Galileo sus observaciones sobre los satélites de Júpiter en el Sidereus Nuncius?", "1610", "In what year did Galileo publish his observations of Jupiter's moons in Sidereus Nuncius?"],
  ["¿En qué año entraron las fuerzas de la dinastía Qing en Pekín y establecieron allí su capital?", "1644", "In what year did Qing forces enter Beijing and establish their capital there?"],
  ["¿En qué año se firmaron los tratados de la Paz de Westfalia que pusieron fin a la guerra de los Treinta Años?", "1648", "In what year were the treaties of the Peace of Westphalia signed, ending the Thirty Years' War?"],
  ["¿En qué año publicó Isaac Newton la primera edición de los Principia?", "1687", "In what year did Isaac Newton publish the first edition of the Principia?"],
  ["¿En qué año ocurrió el gran terremoto de Lisboa que coincidió con el Día de Todos los Santos?", "1755", "In what year did the great Lisbon earthquake strike on All Saints' Day?"],
  ["¿En qué año estableció la Primera Flota británica una colonia penal en Sydney Cove, Australia?", "1788", "In what year did the British First Fleet establish a penal colony at Sydney Cove, Australia?"],
  ["¿En qué año se firmó el tratado por el que Estados Unidos compró Luisiana a Francia?", "1803", "In what year was the treaty for the Louisiana Purchase signed by the United States and France?"],
  ["¿En qué año declaró el Congreso de Tucumán la independencia de las Provincias Unidas en Sudamérica?", "1816", "In what year did the Congress of Tucumán declare the independence of the United Provinces in South America?"],
  ["¿En qué año se libró en Chile la batalla de Maipú durante la guerra de independencia?", "1818", "In what year was the Battle of Maipú fought during the Chilean War of Independence?"],
  ["¿En qué año vencieron las fuerzas independentistas de Simón Bolívar en la batalla de Boyacá?", "1819", "In what year did Simón Bolívar's independence forces win the Battle of Boyacá?"],
  ["¿En qué año proclamó Pedro I la independencia de Brasil en el Grito de Ipiranga?", "1822", "In what year did Pedro I proclaim Brazil's independence in the Cry of Ipiranga?"],
  ["¿En qué año derrotó el ejército de Antonio José de Sucre a las fuerzas realistas en la batalla de Ayacucho?", "1824", "In what year did Antonio José de Sucre's army defeat the royalist forces at the Battle of Ayacucho?"],
  ["¿En qué año se proclamó la independencia de Bolivia en Chuquisaca?", "1825", "In what year did Bolivia declare its independence at Chuquisaca?"],
  ["¿En qué año visitó Charles Darwin las islas Galápagos durante el viaje del Beagle?", "1835", "In what year did Charles Darwin visit the Galápagos Islands during the voyage of the Beagle?"],
  ["¿En qué año se firmó por primera vez el Tratado de Waitangi en Nueva Zelanda?", "1840", "In what year was the Treaty of Waitangi first signed in New Zealand?"],
  ["¿En qué año firmaron México y Estados Unidos el Tratado de Guadalupe Hidalgo?", "1848", "In what year did Mexico and the United States sign the Treaty of Guadalupe Hidalgo?"],
  ["¿En qué año se publicó la primera edición de El origen de las especies de Charles Darwin?", "1859", "In what year was the first edition of Charles Darwin's On the Origin of Species published?"],
  ["¿En qué año atacaron las fuerzas confederadas el Fuerte Sumter al inicio de la Guerra de Secesión?", "1861", "In what year did Confederate forces attack Fort Sumter at the start of the American Civil War?"],
  ["¿En qué año comenzó la Restauración Meiji en Japón?", "1868", "In what year did the Meiji Restoration begin in Japan?"],
  ["¿En qué año se inauguró el canal de Suez?", "1869", "In what year did the Suez Canal open?"],
  ["¿En qué año recibió Alexander Graham Bell su primera patente estadounidense del teléfono?", "1876", "In what year did Alexander Graham Bell receive his first U.S. patent for the telephone?"],
  ["¿En qué año comenzó la Conferencia de Berlín sobre la colonización de África?", "1884", "In what year did the Berlin Conference on the colonization of Africa begin?"],
  ["¿En qué año hicieron los hermanos Lumière su proyección pública de pago en el Grand Café de París?", "1895", "In what year did the Lumière brothers hold their paid public film screening at the Grand Café in Paris?"],
  ["¿En qué año derrotó Etiopía a las fuerzas italianas en la batalla de Adua?", "1896", "In what year did Ethiopia defeat Italian forces at the Battle of Adwa?"],
  ["¿En qué año publicó Albert Einstein su artículo que presentó la teoría de la relatividad especial?", "1905", "In what year did Albert Einstein publish the paper that introduced special relativity?"],
  ["¿En qué año llegó Hiram Bingham por primera vez a Machu Picchu con una expedición de Yale?", "1911", "In what year did Hiram Bingham first reach Machu Picchu with a Yale expedition?"],
  ["¿En qué año tomaron el poder los bolcheviques en la Revolución de Octubre?", "1917", "In what year did the Bolsheviks seize power in the October Revolution?"],
  ["¿En qué año se fundó oficialmente la Unión Soviética?", "1922", "In what year was the Soviet Union officially founded?"],
  ["¿En qué año se celebró en Uruguay la primera Copa Mundial de la FIFA?", "1930", "In what year did Uruguay host the first FIFA World Cup?"],
  ["¿En qué año ocurrió la sublevación militar que dio inicio a la Guerra Civil española?", "1936", "In what year did the military uprising that started the Spanish Civil War take place?"],
  ["¿En qué año invadió Polonia la Alemania nazi al inicio de la Segunda Guerra Mundial en Europa?", "1939", "In what year did Nazi Germany invade Poland at the start of World War II in Europe?"],
  ["¿En qué año obtuvo la India su independencia del Reino Unido?", "1947", "In what year did India gain independence from the United Kingdom?"],
  ["¿En qué año proclamó Mao Zedong la República Popular China?", "1949", "In what year did Mao Zedong proclaim the People's Republic of China?"],
  ["¿En qué año alcanzaron la cumbre del Everest Edmund Hillary y Tenzing Norgay?", "1953", "In what year did Edmund Hillary and Tenzing Norgay reach the summit of Mount Everest?"],
  ["¿En qué año se independizó del Reino Unido el territorio de la Costa de Oro con el nombre de Ghana?", "1957", "In what year did the Gold Coast gain independence from the United Kingdom as Ghana?"],
  ["¿En qué año huyó de Cuba Fulgencio Batista durante el triunfo de la Revolución cubana?", "1959", "In what year did Fulgencio Batista flee Cuba as the Cuban Revolution triumphed?"],
  ["¿En qué año se independizó de Bélgica el país hoy llamado República Democrática del Congo?", "1960", "In what year did the country now called the Democratic Republic of the Congo gain independence from Belgium?"],
  ["¿En qué año se convirtió Yuri Gagarin en la primera persona en viajar al espacio?", "1961", "In what year did Yuri Gagarin become the first person to travel into space?"],
  ["¿En qué año se independizó Argelia de Francia?", "1962", "In what year did Algeria gain independence from France?"],
  ["¿En qué año se inauguró el primer tramo del Metro de la Ciudad de México, entre Chapultepec y Zaragoza?", "1969", "In what year did Mexico City open its first Metro section between Chapultepec and Zaragoza?"],
  ["¿En qué año cayó Saigón en manos de las fuerzas norvietnamitas?", "1975", "In what year did Saigon fall to North Vietnamese forces?"],
  ["¿En qué año se proclamó la República Islámica de Irán tras un referéndum?", "1979", "In what year was the Islamic Republic of Iran proclaimed after a referendum?"],
  ["¿En qué año ocurrió el accidente nuclear de Chernóbil?", "1986", "In what year did the Chernobyl nuclear disaster take place?"],
  ["¿En qué año transfirió el Reino Unido la soberanía de Hong Kong a China?", "1997", "In what year did the United Kingdom transfer sovereignty over Hong Kong to China?"],
  ["¿En qué año entraron en circulación los primeros billetes y monedas de euro?", "2002", "In what year did the first euro banknotes and coins enter circulation?"],
  ["¿En qué año se independizó Sudán del Sur?", "2011", "In what year did South Sudan gain independence?"],
  ["¿En qué año se adoptó el Acuerdo de París sobre el cambio climático?", "2015", "In what year was the Paris Agreement on climate change adopted?"],
  ["¿En qué año calificó la OMS por primera vez al brote de COVID-19 como pandemia?", "2020", "In what year did the WHO first characterize the COVID-19 outbreak as a pandemic?"],
  ["¿En qué año se publicaron las primeras imágenes a todo color del telescopio espacial James Webb?", "2022", "In what year were the first full-color images from the James Webb Space Telescope released?"]
]);

var Historia = (function () {
  "use strict";

  // Desfase máximo en años, desde Nubecita hasta Hueso de Oro.
  var MARGENES = [150, 70, 50, 25, 10, 0];

  function rango(anio) {
    if (anio < 1000) return [1, 1200];
    if (anio < 1650) return [1000, 1900];
    if (anio < 1850) return [1500, 2000];
    if (anio < 1950) return [1700, 2000];
    return [1800, Math.max(2100, anio)];
  }

  function leerAnio(raw, min, max) {
    var anio = +raw;
    return /^[0-9]{1,4}$/.test(raw) && anio >= min && anio <= max ? anio : null;
  }

  function evaluar(raw, objetivo) {
    var limites = rango(objetivo);
    var intento = leerAnio(raw, limites[0], limites[1]);
    if (intento === null) return null;
    var diferencia = Math.abs(intento - objetivo);
    var tier = MARGENES.length - 1;
    while (tier >= 0 && diferencia > MARGENES[tier]) tier--;
    return { a: { name: String(intento), tier: tier }, diferencia: diferencia };
  }

  return { rango: rango, leerAnio: leerAnio, evaluar: evaluar, margenes: MARGENES };
})();
