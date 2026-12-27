/*
 * Registre des espoirs fictifs, par code de fédération.
 * Le séparateur préserve les prénoms composés et les particules des noms.
 * Chaque pays contient deux listes indépendantes [prénoms, patronymes].
 */
const NAME_BANK = {
  SUI: [
    'Luca|Noah|Louis|Marco|Raphaël|Florian|Marc|Matteo|Léo|Sacha|Yann|Jonas|Jan|Samuel|Nils|Elias|Reto|Nico|David|Sandro|Théo|Julien|Diego|Loïc|Gaël|Simon|Léon|Adrian|Alain|Arnaud'.split('|'),
    'Müller|Meier|Schmid|Keller|Weber|Schneider|Roth|Fischer|Favre|Martin|Dubois|Blanc|Moret|Rochat|Girard|Meyer|Bianchi|Bernasconi|Rossi|Kunz|Schmidlin|Perrin|Monnier|Dufour|Berger|Perret|Moser|Wyss|Steiner|Frei'.split('|')
  ],
  MON: [
    'Louis|Gabriel|Arthur|Andrea|Charles|Lorenzo|Enzo|Thomas|Pierre|Nicolas|Quentin|Lucas|Mattéo|Hugo|Baptiste|Axel|Paul|Léo|Émile|Jean|Raphaël|Julien|Édouard|Théo|Romain|Victor'.split('|'),
    'Rossi|Ferrari|Roux|Costa|Blanc|Moretti|Pastor|Martin|Bernard|Durand|Michel|Rinaldi|Lorenzi|Petit|Fontana|Aubert|Bertolini|Colombo|Leroy|Brun|Fabre|Martini|Roche|Garnier|Simon|Bianchi'.split('|')
  ],
  FRA: [
    'Louis|Gabriel|Arthur|Nathan|Éliott|Léon|Hugo|Nolan|Noah|Mathis|Jules|Alexis|Martin|Maxence|Valentin|Paul|Léo|Raphaël|Maël|Antoine|Tom|Clément|Quentin|Enzo|Romain|Antton|Andoni|Iban|Eneko|Gorka|Baptiste|Achille|Matéo|Sacha|Damien|Mathieu|Lucas|Félix|Robin|Yanis|Ibrahim|Adem|Ismaël|Sofiane|Malo|Tanguy|Bastien|Gaël|Pierre|Evan|Victor|Noé|Nino|Naël|Amadou|Timothé|Esteban|Diego|Lilian|Ethan|Simon|Léandre|Gaspard|Axel|Rémi|Théo|Luka|Lenny|Dorian|Mickaël|Pierre-Louis|Jean-Baptiste|Mohamed|Sébastien|Thomas|Émile|Charles|Kylian|Maxime|Lucien|Tiago|Julien|Édouard|Nicolas|Thibault|Corentin|Antonin|Rémy|Timéo|Benjamin|Isaac|Adrien|Oscar|Marc|Samuel|Aymeric|Gabin|Henri|Élie|Marceau'.split('|'),
    'Barrau|Dumas|Lacombe|Delmas|Larrieu|Da Silva|Monteil|Martin|Lopez|Dubois|Bernard|Blanc|Morin|Moreau|Renaud|Roux|Lefèvre|Faure|Guérin|Petit|Robert|Lambert|García|Roussel|Giraud|Belin|Cazorla|Marques|Fourcade|Doumbia|Rivière|Perrin|Brun|Bouchet|Diarra|Carrière|Masson|Lefebvre|Roland|Dufour|Pujol|Vidal|Buisson|Moulin|Delpech|Tournier|Barbier|Marchand|Chevalier|Pasquier|Roche|Marty|Coste|Vial|Boyer|Bonnet|Gallet|Soulier|Charpentier|Navarro|Pons|Forestier|Ferreira|Carpentier|Descamps|Benoît|Camara|Ndiaye|Lafargue|Rigal|Sabatier|Boulay|Le Gall|Le Goff|Kerjean|Caradec|Poulain|Escande|Picard|Cissé|Joubert|Cazeneuve|Fofana|Lafon|Maurel|Traoré|Bertrand|Lasserre|Laffitte|Delaunay|Benali|Lacroix|Fontaine|Marin|Bousquet|Teixeira|Perret|Fournier|Pouget|Bourdon|Rodriguez|Sanchez|Delorme|Léger|Chauvin|Gautier|Fleury|Bègue|Lebrun|Ménard|Etcheverry|Lartigue|Durand|Lacaze|Aguerre|Elissalde|Larralde|Bidegain|Azéma|Mourad|Aubert|Garnier|Cambon|Taurua|Taufana|Faletau|Lauga|Muller|Tisserand|Bonneton|Barthélémy|Baron|Collet|Renard|Belkacem|Ollivier|Lacoste|Berger|Haouari|Castel|Vasseur|Mallet|Gayraud|Diallo|Gonzalez|Gimenez|Gomes|Prévost|André|Bazin|Millot|Girard|Abadie|Duhamel|Demoulin|Laborde|Gomez|Fernandez|Lagarde|Ferrand|Guillet|Duclos|Gillet|Pardo|Arnaud|Lesage|Clerc|Chabalier'.split('|')
  ],
  ENG: [
    'Oliver|George|Archie|Rory|Billy|Harry|Samuel|Nathan|Jack|Daniel|Finn|Callum|Max|Oscar|Jacob|Charlie|James|Toby|Alfie|Joe|Tom|Henry|Noah|Leo|William|Theo|Liam|Harvey|Morgan|Aaron|Lewis|Isaac|Marcus|Elliot|Ethan|Ben|Freddie|Louis|Will|Alex|Luke|Arthur|Dylan|Sam|Harrison|Henry-James|Finley|Jude|Joseph|Jayden|Adam|Mason|Reuben|Jamie|Ralph|Ollie|Matthew|Miles|Zak|Eddie|Connor|Manny|Edward|Jake|Josh|Tobi|Cameron|Riley|Ashton|Zachary|Felix|Albert|Tyler|Gabriel|Kieran|Owen|Omar|Jasper|Ryan|Sebastian'.split('|'),
    'Smith|Walton|Rhodes|Wood|Wilson|Shaw|Mason|Cook|Watson|Palmer|Davis|Johnson|Jackson|Taylor|Walker|Webb|Wright|Atkinson|Bradley|Simmons|Stone|Grant|Phillips|Bailey|Austin|Harper|Campbell|Fletcher|Ellis|Adams|Reynolds|Clark|Thompson|Reed|Spencer|Abbott|Pearson|Bennett|Moore|Wells|Hughes|Bradshaw|Harris|Carter|Robinson|Allen|Brown|Dixon|Baker|Collins|Cooper|Andrews|Kelly|Khan|Rose|Obi|Benton|Barnes|Noble|Harvey|Adebayo|Tuilagi|Tucker|Henderson|Wilkinson|Edwards|Burton|Miller|Marshall|Parker|Murphy|Blake|Bishop|Cunningham|Holt|Howard|Brooks|Sutherland|Dawson|Wade|Cox|Gardner|Ward|Knox|Evans|Hayes|Barker|McKenzie|Rogers|Miles|Stewart|Gill|Harrison|James|Okafor|Richardson|Coleman|Turner|Simpson|Ellison|Woodward|Hunt|Morgan|Foster|West|King|Hawkins|Burrows|Young|Archer|Sanderson|Cross|Lawrence|Davies|Clarke|Jenkins|Fuller|Barton|Hammond'.split('|')
  ],
  WAL: [
    'Dafydd|Jac|Rhys|Dewi|Wyn|Iestyn|Gareth|Lloyd|Gethin|Osian|Morgan|Dylan|Aled|Owen|Ieuan|Steffan|Ellis|Ollie|Ethan|Evan|Ioan|Tomos|Carwyn|Owain|Harri|Bryn|Rhodri|Taine|Kian|Macsen|Cai|Ifan|Hywel|Iwan|Geraint|Gruff|Celyn|Liam|Will|Huw|Cameron|Emyr|Leon|Callum|Guto|Joe|Ryan|Eifion|Iolo|Sion|Sam|Harrison'.split('|'),
    'Jones|Davies|Williams|Evans|Morgan|Thomas|Edwards|Jenkins|Hughes|Lewis|Parry|Morris|Owen|James|Griffiths|Roberts|Phillips|Pritchard|Rees|Richards|Lloyd|Llewellyn|Bowen|Powell|Ford|Howells|Price|Francis|Tucker|Bevan|Vaughan|Harries|Walters|George|Ellis|Pearce|Watkins|Rogers|Meredith|John|Harris|Wynne|Lake|Watts|Oakes|Robinson|Bennett|Samuels|Wainwright|Martin|Rowlands|Williams-Jones|Mathias|Webb|Probert|James-Davies|Fox|Lewis-Hughes|Baker|Griffin|Meadows|Lowe|Bailey|Hinton|Stevens|Warren|Hopkins|Owens|Yates'.split('|')
  ],
  SCO: [
    'Lewis|Finlay|Fraser|Alasdair|Hamish|Archie|Jamie|James|Gregor|Callum|Calum|Scott|Rory|Blair|Finn|Lachlan|Harris|Ross|Jack|Arran|Cameron|Euan|Magnus|Angus|Stuart|Ben|Charlie|Duncan|Robbie|Max|Ewan|Aidan|Logan|Innes|Adam|Alistair|Alexander|Ruaridh|Dougal|Zander|Matthew|Fergus|Ally|Oliver|Brodie|Murray|Kyle|Gavin|Sam|Keir|Connor|Tom'.split('|'),
    'Campbell|MacLeod|Wilson|Gray|MacDonald|Brown|Ritchie|Hogg|Forbes|Stewart|Fraser|Hunter|Henderson|Allan|Clark|Morrison|Paterson|Craig|Scott|MacKenzie|Walker|Watson|Thomson|Rutherford|Graham|McLean|McIntyre|Murray|Cameron|Reid|Sutherland|Ferguson|MacKay|Miller|Duncan|Grant|MacGregor|Robertson|Anderson|Kennedy|Lindsay|Gibson|White|Kerr|Johnstone|Dawson|Gordon|Hutchison|Barclay|Douglas|Milne|MacRae|McArthur|Wallace|Sinclair|Maitland|McGregor|Williamson|McCallum|McFarlane|Livingstone|Chapman|Hardie|Logan|Laidlaw|Hamilton|Mackie|MacArthur|Shepherd|McLaren|Forrest|Fleming|Bruce'.split('|')
  ],
  IRL: [
    'Conor|Seán|Tadhg|Cian|Ciarán|Finn|Jack|Rory|Oisín|Ben|Charlie|Darragh|Patrick|Eoin|Ronan|Ryan|Fionn|Daniel|Cathal|Dylan|James|Tom|Liam|Peter|Cillian|Shane|Niall|Ruairí|Jacob|Sam|Luke|Hugo|Michael|Pádraig|Killian|Jamie|Caoimhín|Andy|Callum|Andrew|Robert|Josh|Eoghan|Jackie|Donnacha|Gavin|Tomás|Ciaran|Alex|Eamon|Dara|Aidan|Lorcan|Diarmuid|Caoilfhionn|Karl|Garry|Paddy|Craig|Nathan|Paul|Oscar'.split('|'),
    'Murphy|Walsh|Kelly|Byrne|Doyle|Quinn|Byers|Nolan|Boyle|Sweeney|O’Connor|Ryan|O’Brien|Wilson|O’Sullivan|Keane|Henderson|Stewart|O’Neill|Murray|Connolly|Lynch|O’Reilly|Halpin|Duffy|Fitzgerald|Kennedy|Hayes|Kavanagh|McCarthy|O’Donnell|O’Mahony|Gallagher|Dunne|Farrell|Flynn|Hogan|McGrath|Fitzpatrick|Sheehan|Carey|O’Connell|Moran|Brennan|Gibson|McCann|Keenan|Buckley|O’Leary|White|Maguire|Hughes|Brown|McKenna|Reid|McCabe|Ferris|McLoughlin|McCloskey|Kearney|Malloy|Healy|Gleeson|Conway|Crowley|Barry|Cullen|Higgins|Moore|Clarke|Daly|Cronin|Hickey|Reilly|Hamilton|Dalton|Casey|Donnelly|McNamara|Burns|O’Shea|Purcell|Carroll|Griffin|Delaney|Coleman|McGuinness|Power|Mitchell|Doherty|McBride|Baird|Dunlop|Boland|McGuire'.split('|')
  ],
  ITA: [
    'Alessandro|Andrea|Leonardo|Francesco|Marco|Lorenzo|Giacomo|Matteo|Edoardo|Federico|Davide|Giovanni|Simone|Niccolò|Jacopo|Emanuele|Tommaso|Paolo|Luca|Ettore|Diego|Alberto|Filippo|Daniele|Gabriele|Alessio|Nicolò|Riccardo|Enrico|Sebastiano|Giorgio|Bruno|Mattia|Pietro|Gianluca|Giulio|Samuel|Angelo|Guido|Raffaele|Roberto|Massimo|Giuseppe|Carlo|Luigi|Michele|Vittorio|Antonio|Pasquale|Cristian|Manuel|Giacinto|Elia|Mauro|Gioele|Mirko'.split('|'),
    'Bianchi|Rossi|Colombo|Ricci|Bellucci|Esposito|Galli|Ferrari|Conti|Marini|Costa|Romano|Martini|Bruni|Rizzo|Lombardi|Fontana|Sala|Gallo|Barbieri|Rinaldi|De Luca|Caruso|Ferri|Zorzi|Barbato|Sartori|Zanetti|De Rossi|Basile|Rossiello|Pellegrini|Moretti|Ferraro|Mariotti|Fabbri|D’Angelo|Bertolini|Marchetti|Martelli|Caputo|Cattaneo|Giacometti|Parisi|Benvenuti|Villa|Pavan|Russo|Silvestri|Franco|Mancini|Riva|Trevisan|Furlan|Pozzi|Grassi|Bianco|Rossetti|Rizzi|Moro|Corsi|De Santis|Zanini|Verdi|Gatti|Rossetto|Santi|Bellini|Bassi|Pagani|Bortolami|Bernardi|Leone|Farina|Marcon|Greco|Cavalli|Lucchesi|Bruno'.split('|')
  ],
  ARG: [
    'Tomás|Santiago|Facundo|Juan Martín|Gonzalo|Nicolás|Ignacio|Mateo|Matías|Bautista|Luciano|Francisco|Juan Cruz|Joaquín|Patricio|Jerónimo|Lucas|Julián|Agustín|Pedro|Lautaro|Sebastián|Martín|Santino|Ramiro|Marcos|Valentín|Federico|Felipe|Juan Manuel|Ezequiel|Guido|Manuel|Simón|Bruno|Rafael|Lorenzo|Rodrigo|Germán|Benjamín|Franco|Javier|José María|Leandro|Luca|Pablo|Emiliano|Alejo|Esteban|Enzo|Francesco|Juan Pablo|Máximo|Bernardo|Diego|Gaspar'.split('|'),
    'Fernández|Pérez|Sánchez|González|Gómez|Benítez|Ruiz|Rodríguez|Silva|López|Castro|Martínez|García|Medina|Romero|Herrera|Giménez|Miranda|Cabrera|Ortiz|Sosa|Díaz|Torres|Molina|Aguirre|Álvarez|Méndez|Méndez Paz|Acosta|Gutiérrez|Zapata|Moyano|Cordero|Pereyra|García Luna|Moretti|Rossi|Figueroa|Díaz Bonilla|Ledesma|Ponce|González Díaz|Núñez|Ortega|Domínguez|Campos|Lamas|de la Fuente|Villalba|Leiva|Roldán|Alonso|Ibarra|Paz|Fernández Rivas|Arce|Gallardo|Correa|Moreno|Martín|Peralta|Navarro|Varela|Luna|Suárez|Rivero|Vázquez|Escobar|Morales|Aguilar|Villanueva|Molinari|Castillo|Aguado|Giraudo|Carreras|Gallo|Lozano|Cáceres'.split('|')
  ],
  RSA: [
    'Pieter|Jan|Frans|Siyabonga|Eben|Johannes|Ruan|Lukhanyo|Lwazi|André|Johan|Thabo|Cameron|Jordan|Aphelele|Sibusiso|Andre|Cheslin|Jaden|Dewald|Kurt-Lee|Jaco|Franco|Willem|Handré|Manie|Steven|Jean|Herschel|Gerrit|Daniel|Hendrik|Marcell|Warrick|Jasper|Liam|Sebastian|Morne|Sanele|Kabelo|Lutho|Damian|Luyanda|Mzwandile|Siya|Tiaan|Luan|Corné|Tyrone|Ruben|Shane|Bryan|Lunga|Mpho|Trevor|Thomas|Dylan|Bongi|Sikhumbuzo|Luke|Quan|Cobus|Henko|Wian|Jacques|Cayden|Kyle|Sacha|Grant|Ziyanda|Boeta|Ryno|Ethan|Lourens'.split('|'),
    'Botha|Dlamini|de Villiers|van Wyk|van der Merwe|Smith|Steyn|Williams|van Zyl|Jacobs|Nel|Ndlovu|Petersen|du Toit|Coetzee|le Roux|Kruger|Nkosi|Simelane|Swanepoel|Fourie|Mthembu|Naidoo|Smit|Malherbe|Mokoena|Jantjies|Meyer|Mapimpi|Roux|van der Westhuizen|Hendricks|Booysen|van Niekerk|van Rooyen|du Preez|Louw|Mkhize|Adams|Pretorius|Engelbrecht|Mostert|Daniels|Mahlangu|Grobler|Kriel|Venter|Vermeulen|Visser|Vos|Boshoff|du Plessis|Schoeman|Maseko|Khanyile|Pienaar|van den Berg|Jansen|Burger|Groenewald|Swart|Hadebe|van Heerden|Swartz|van Tonder|Strydom|Brits|Hugo|Venter-Smit|Gouws|Olivier|Erasmus|Strauss|Bester|Isaacs|Solomons|Khumalo|Malan|September|Marais|Mbonambi|Willemse|Fortuin|Sithole|Rabie|Mpofu|Xaba|Goosen|Jordaan|van der Walt|Badenhorst|Kekana|Mbeki|Odendaal|Smeda|Pienaar-Jacobs|Muller|Ntuli|Lewis|Abrahams|Bosch'.split('|')
  ],
  AUS: [
    'Lachlan|Angus|Cooper|Noah|Oliver|Thomas|Jack|Ethan|Josh|Max|Will|Riley|Jake|James|Harry|Hunter|Ben|Tom|Sam|Eddie|Liam|Tate|Isaac|Toby|Jock|Finn|Luke|Brodie|Jesse|Jai|Rory|Dylan|Charlie|Zane|Luca|Flynn|Mason|Hayden|Caleb|Archie|Blake|Harrison|Charlie-Jack|Joseph|Hamish|Oscar|Harry-James|William|Louis|Harryson|Corey|Billy|Carter|Ned|Kai|Nick|Tane|Sebastian|Len|Sione|Felix|Ted|Taj|Daniel|Connor|Xavier|Jordan|Reece|Darcy|Kane|Ollie|Harry-Lee|Mitchell|Matt'.split('|'),
    'Smith|Williams|Davis|Wilson|McDermott|Gordon|Murray|Hunt|Jones|King|Collins|Tucker|Harris|Anderson|Nguyen|Mitchell|Freeman|Miller|Cook|Johnson|O’Connor|Taylor|Murphy|Brown|Bell|McKenzie|McDonald|Holloway|Watson|Cooper|Gibson|Wright|Roberts|Campbell|Stewart|White|Harrison|Jackson|Clark|Thompson|Scott|Fisher|Martin|Burns|McCarthy|Howard|Vella|Leota|Feleti|Koroibete|Hodges|Henry|Potter|Ferguson|Stevens|Yates|Alexander|Marshall|McLean|Richardson|Green|Matthews|Tupou|Samu|Fa’amausili|Latu|Kaufusi|Tualima|Henderson|Tuipulotu|Patterson|Hughes|Mafi|Tuilagi|Sorovi|Bryant|Douglas|Gilbert|Tuala|Morgan|Sanders|Carr|Walker|Lawson|Simpson|Carter|Graham|Kennedy|Brooks|O’Neill|Phillips|Grant|Ryan|Thomas|Kearney'.split('|')
  ],
  NZL: [
    'Caleb|Rieko|Ethan|Oliver|Noah|Will|Reiko|Beau|George|Luke|Samuel|Josh|Sevu|Tupou|Tom|Asafo|Jake|Levi|Cameron|James|Aidan|Jack|Zac|Cody|Peter|Tomasi|Sione|Sam|Tāne|Tyrel|Liam|Ardie|Lachlan|Joseph|Finlay|Isaiah|Jordan|Kauri|Te Ariki|Nikora|Mason|Emoni|Patrick|Taylor|Damian|Hamish|Anton|Wiremu|Taufa|Maia|Ryan|Quinn|Billy|Oliver-James|Rory|Benjamin|Nathan|Tama|Kieran|Max|Brodie|Lewis|Dallas|Jesse|Harry|Jackson|Manaia|Arlo|Toby|Samisoni|Hunter|Logan|Ari|Jerome|Riley|Matene|Isaac|Joshia'.split('|'),
    'Smith|Tuipulotu|Rangi|Wright|Harris|Thompson|Jones|Wilson|Ioane|Papali’i|Taylor|Clarke|Brown|King|Williams|Robinson|Roberts|Murray|Walker|Latu|Kerr|McKenzie|Fainga’anuku|Tele’a|Tuivasa|Stevenson|Te Whata|Anderson|Campbell|Collins|Ropata|Tui|Vaa’i|Moala|Te Rangi|Morgan|Lienert|Kingi|Williams-Taylor|Koroheke|Jackson|Ngarimu|Baker|Hemi|Ngatai|Mātene|Tupou|Savea|Reid|Marshall|McLean|Parker|Talakai|Jacobson|Cooper|Watson|Jordan|Tupaea|Black|Mikaere|Aho|Tamati|Hopkins|Cruden|Reynolds|Toomaga|McMillan|Vailea|Toleafoa|Taukei’aho|Edwards|Wihongi|Taranaki|Carter|McGregor|McDonald|Martin|Clark|Turner|Taylor-Smith|Knight|Henderson|Robertson|Webb|Leota|Hunt|Evans|Taumua|Perenara|Te Aho|Rika|Sullivan|Tuala|Moli|Paewai|Aumua|Ah Kuoi|Faumuina|Barrett|McLeod|Lilo|Stewart|Reece|Sopoaga|Matenga|Whare|Davis|Te Kani'.split('|')
  ],
  FJI: [
    'Josua|Semi|Setareki|Waisea|Kini|Kalaveti|Jone|Viliame|Filipe|Ratu|Samisoni|Peceli|Rusiate|Mesulame|Timoci|Iosefo|Pita|Apenisa|Eroni|Tevita|Samuela|Simione|Aisea|Apisai|Livai|Josefa|Iowane|Meli|Sevuloni|Manasa|Sireli|Isaia|Josaia|Luke|Seremaia|Jope|Jale|Mikaele|Nemani|Peni|Anare|Alivereti|Epeli|Joni|Jese|Vilimoni|Sakiusa|Seru|Ropate|Malakai|Waisale|Gabiriele|Suliasi|Iliesa'.split('|'),
    'Naiqama|Tamanivalu|Vakaloloma|Saukuru|Derenalagi|Nasoko|Radradra|Nasilasila|Mata|Nakosi|Yato|Botia|Vunivalu|Nawaqanitawase|Tuisova|Roqara|Koroibete|Dakuwaqa|Ravouvou|Taliga|Nakarawa|Ravutaumada|Waqa|Waqaniburotu|Nayacalevu|Kunatani|Daugunu|Rokobaro|Latui|Tuwai|Nacewa|Rokoduguni|Matawalu|Nadolo|Nacuqu|Vakacegu|Habosi|Lomani|Sau|Qera|Mawi|Bota|Sotutu|Serevi|Vunibaka|Volavola|Ratuva|Nayaga|Tuicuvu|Tikoirotuma|Delaibatiki|Duituturaga|Balekana|Cawanibuka|Rokocoko|Ragogo|Kuruvoli|Matavesi|Ligairi|Vucago|Ratu|Talebula|Veiqanitu|Bai|Seniloli|Navidi|Mataitoga|Tawake|Saumaki|Vuli|Ravula|Vakaloloma-Smith|Koroiduadua|Tikoisuva'.split('|')
  ],
  SAM: [
    'Manu|Taleni|Samu|Tusi|D’Angelo|Afa|Fa’atoina|Jordan|Alofa|Alapati|John|Tumua|Lima|Taine|Alesana|Brian|Ioane|Seilala|Luteru|Motu|Theo|Joe|Andy|Samoa|Melani|Neria|Viliamu|Sione|Paul|Lolagi|Junior|Michael|Tima|Milani|Latiume|Siaosi|Tavita|Iosefa|Issac|Lalomilo|Toa|Auvasa|Leka|Tuala|Steve|Levi|Siaosi-Luke|Joseph|Alafoti|TJ|Fa’amanu|Taito'.split('|'),
    'Faumuina|Sefo|Tuala|Leota|Aumua|Pisi|Ah Sam|Toomaga|Tagaloa|Sopoaga|Taumua|Mauga|Faiumu|Afoa|Paia’aua|Tuilagi|Sa’u|Mauger|Tua|Nanai|Lee|Pule|Fa’asalele|Ioane|Mulipola|Fonotia|Toala|Tupai|Fa’amausili|Taulagi|Samoa|Latu|Lemalu|Taufua|Mapu|Tuifua|Toleafoa|Faasalele|Leuia|Alaalatoa|Sapolu|Va’a|Tiatia|Tautua|Lilo|Tuigamala|Papali’i|Lavae|Moala|Lafaele|Matavao|Fatialofa|Taulelei|Mika|Aiono|Vui|Laulala|Sio|Taula|Taavao|Sauni|Fa’auli|Tuimaleali’ifano|Savea|Moana|Faletagoai|Leilua|Seumanufagai|Vaea|Mailata'.split('|')
  ],
  TON: [
    'Sione|Tane|Vaea|Viliami|Ben|Tonga|Tolu|Samisoni|Pita|Loni|Manu|Solomone|William|Siua|Malakai|Samiuela|Vili|Viliame|Tupou|Siaosi|Ofa|Tevita|Paula|Lopeti|Kali|Viliamu|Atieli|Taniela|Aisea|Latu|Amanaki|Meleki|Hosea|Viliami-Junior|Sonatane|Folau|Isileli|Samuela|Siale|Tomasi|Ma’afu|Semisi|Tatafu|Moses|Lisala|Siosiua|Alipate|Finau|Peni|Uilisi|Kitione'.split('|'),
    'Tuitavake|Tupou|Fa’aofo|Latu|Kefu|Fifita|Palu|Taione|Kaufusi|Fotu|Halaifonua|Tameifuna|Piutau|Taumoepenu|Taumoepeau|Katoa|Fonua|Lea’aetoa|Faleafa|Hingano|Vunipola|Fakatava|Tu’ungafasi|Havili|Finau|Koloamatangi|Tu’ipulotu|Mafi|Tonga|Taufo’ou|Fakatou|Pulu|Tuitupou|Maka|Ma’afu|Tonga’uiha|Moala|Hopoate|Havili-Kaufusi|Lolohea|Tu’ihalangingie|Talia’uli|Tofua|Naufahu|Kolo|Taukafa|Lilo|Tukia|Tatafu|Kata|Hufanga|Vaipulu|Tui|Taufa|Tu’ipolotu|Fekitoa|Fukofuka|Vea|Taukolo|Saumaki|Taumalolo|Tuliaki|Kelemete|Taukei’aho|Uluakiola|Afeaki'.split('|')
  ],
  GEO: [
    'Giorgi|Davit|Luka|Nika|Levan|Gela|Giorgi-Luka|Sandro|Beka|Vasil|Tornike|Irakli|Zurab|Mikheil|Shalva|Tamaz|Shota|Lasha|Akaki|Mate|Aleksandre|Dato|Nikoloz|Vano|Ilia|Giga|Saba|Otar|Givi|Guram|Giorgi-Gela|Vakhtang|Kakhaber|Nodar|Vaja|Revaz|Demur|Goga|Temuri|Avtandil|Merab|Giorgi-Saba|Koba|Nugzar|Grigol|Soso'.split('|'),
    'Gogoladze|Giorgadze|Abashidze|Chikovani|Bregvadze|Kapanadze|Gorgadze|Mchedlidze|Maisuradze|Beridze|Kobakhidze|Tkhilaishvili|Nadiradze|Dzneladze|Kacharava|Japaridze|Kvirikashvili|Lobzhanidze|Kveseladze|Gvelesiani|Tsereteli|Chilachava|Dvalishvili|Kveselava|Svanidze|Gelashvili|Niniashvili|Chkaidze|Aptsiauri|Aprasidze|Gigashvili|Kamaladze|Todua|Lomidze|Kavtaradze|Giorgashvili|Kvaratskhelia|Kiknadze|Melikidze|Tabidze|Javakhishvili|Tsiklauri|Nozadze|Tkeshelashvili|Gagnidze|Modebadze|Kharatishvili|Khutsishvili|Mikautadze|Tchitchinadze|Kalandadze|Burduli|Abuladze|Natsarashvili|Papidze|Mgeladze|Kirtadze|Gachechiladze|Tsutskiridze|Gugushvili'.split('|')
  ],
  JPN: [
    'Haruto|Ren|Kenji|Sota|Yuto|Takumi|Daichi|Yuki|Kaisei|Riku|Minato|Kenta|Koki|Keita|Naoto|Ryo|Kazuki|Sora|Hayato|Hiroto|Kaito|Hikaru|Shota|Kota|Ryota|Shuhei|Yuta|Ryusei|Takuya|Koji|Haru|Keisuke|Akira|Hiroki|Yusuke|Naoki|Shunsuke|Masaki|Taiki|Ryohei|Ayumu|Yudai|Yamato|Yoshiki|Issei|Taiga|Reo|Eito|Shingo|Yoshito|Rui|Takeshi|Toma|Shin|Asahi|Itsuki|Yuma|Masato|Yuito|Riki|Hitoshi|Yoshikazu|Tatsuya|Shogo|Kentaro|Yoshihiro|Shu|Rintaro'.split('|'),
    'Sato|Suzuki|Takahashi|Tanaka|Watanabe|Ito|Yamamoto|Nakamura|Kobayashi|Kato|Yoshida|Yamada|Sasaki|Yamaguchi|Matsumoto|Inoue|Kimura|Hayashi|Shimizu|Yamazaki|Mori|Abe|Ikeda|Hashimoto|Yamashita|Ishikawa|Nakajima|Maeda|Fujita|Ogawa|Goto|Okada|Hasegawa|Murakami|Kondo|Ishii|Saito|Sakamoto|Endo|Aoki|Fukuda|Nishimura|Ota|Miura|Fujiwara|Okamoto|Matsuda|Nakagawa|Nakano|Ono|Takeuchi|Kaneko|Wada|Nishida|Ueda|Taguchi|Tani|Otsuka|Nagai|Imai|Uchida|Nakayama|Matsui|Kojima|Miyazaki|Takahara|Yokoyama|Miyamoto|Yamanaka|Hori|Toyoda|Kotani|Kitagawa|Arai|Oshima|Kubo|Horie|Hara|Matsushima|Fujii|Taniguchi|Ishida|Shibata|Tsuchiya|Machida|Nakamichi|Inagaki|Yokota|Iwasaki|Takeuchi-King|Koga|Honda|Ishihara|Noda'.split('|')
  ],
  ESP: [
    'Javier|Iker|Álvaro|Manuel|Gonzalo|David|Alejandro|Diego|Jaime|Hugo|Daniel|Aleix|Tomás|Juan|Ignacio|Raúl|Rafael|Óscar|Pablo|Jorge|Nicolás|Ander|Jon|Adrián|Sergio|Carlos|Fernando|Jordi|Miguel|Guillermo|Luis|Santiago|Francisco|Enrique|Rubén|Martín|Sergi|Marc|Bruno|Rodrigo|Víctor|Ángel|Marcos|Andrés|Mateo|Gorka|Mikel|Unai|Lucas|Alberto|Mario|Héctor'.split('|'),
    'García|Fernández|Pérez|Sánchez|Ruiz|Gómez|Castro|Ortega|Martín|Jiménez|Núñez|Moreno|Ortiz|Rodríguez|González|García Ruiz|Iglesias|Ibáñez|Serrano|Santos|Prieto|Muñoz|Alonso|Pascual|Cano|Torres|Vázquez|Gil|Castillo|Suárez|Herrero|Domínguez|Ramos|López|Ramírez|Álvarez|Molina|Navarro|Gómez Pérez|López Díaz|Pujol|Vega|Soto|Campos|Soler|Sanz|Gutiérrez|Martínez|Rojo|Vidal|Vargas|Pardo|Pons|Bermejo|Etxebarria|Aguirre|Puig|Giménez|Díaz|Sáez|Vila|Cabrera|Romero|Castellanos|Vera'.split('|')
  ],
  POR: [
    'Duarte|Gonçalo|Pedro|Tomás|Tiago|António|João|Martim|Afonso|Santiago|José|André|Manuel|Rafael|Guilherme|Gabriel|Lucas|Vicente|Luís|Francisco|Rodrigo|Bernardo|Miguel|Diogo|Vasco|Henrique|Salvador|Simão|Joaquim|Daniel|Paulo|Ricardo|Nuno|Gustavo|Eduardo|Rui|João Pedro|Pedro Henrique|Frederico|Vítor|Bruno|Hugo|Filipe|Leonardo|João Miguel|Sebastião|Dinis|Lourenço'.split('|'),
    'Silva|Santos|Ferreira|Pereira|Oliveira|Costa|Rodrigues|Gomes|Martins|Sousa|Fernandes|Carvalho|Ribeiro|Almeida|Lopes|Lourenço|Pinto|Correia|Marques|Soares|Alves|Monteiro|Moreira|Raposo|Teixeira|Nunes|Vieira|Cruz|Reis|Ramos|Rocha|Neves|Faria|Maia|Mendes|Sampaio|Barros|Andrade|Pires|Coelho|Figueiredo|Fidalgo|Pacheco|Miranda|Dias|Fonseca|Dias Lopes|Cardoso|Machado|Esteves|Neto|Castro|Barbosa|Leite|Guedes|Campos|Amaral|Tavares|Freitas|Garcia|Vaz|Torres|de Sousa|Vasconcelos|Duarte'.split('|')
  ],
  URU: [
    'Santiago|Facundo|Martín|Tomás|Joaquín|Ignacio|Mateo|Lucas|Rodrigo|Franco|Sebastián|Andrés|Diego|Nicolás|Felipe|Maximiliano|Juan Manuel|Bautista|Manuel|Valentín|Agustín|Gonzalo|Gastón|Guillermo|Marcos|Julián|Felipe Andrés|Juan Ignacio|Pablo|Hernán|Ramiro|Bruno|Pedro|Federico|Rafael|Matías|Juan Pedro|Germán|Javier|Mauricio|Lorenzo|Enzo|José Ignacio|Francisco|Emiliano'.split('|'),
    'Rodríguez|González|Fernández|García|Pérez|Martínez|Silva|López|Sosa|Díaz|Olivera|Cabrera|Ramos|Suárez|Pereira|Núñez|Pintos|Torres|Gómez|Acosta|Sánchez|Rivas|Gutiérrez|Castro|Santos|Villalba|Méndez|Romero|Curbelo|Bravo|Bordaberry|Ortega|Delgado|Berchesi|Fernández Silva|Rivera|Moreno|Mieres|Ponce|Benítez|Moreira|Lemos|da Silva|Duarte|Vázquez|Cortés|Flores|Costa|Gamboa|Medina|Machado|Rossi|Cardozo|Sierra|Lima|Velásquez|Soto|Castillo|de León|Tejera'.split('|')
  ],
  CHI: [
    'Martín|Diego|Matías|Diego Andrés|José Manuel|Santiago|Javier|Joaquín|Leonardo|Juan Pablo|Alonso|Felipe|Nicolás|Benjamín|Agustín|Gabriel|Vicente|Lucas|Francisco|Simón|Sebastián|Emilio|Cristóbal|Tomás|Ignacio|Maximiliano|Gonzalo|Alfonso|Ricardo|Pedro|Pablo|Andrés|José Tomás|Rodrigo|Fernando|Patricio|Manuel|Marco|Raimundo|Guillermo|Franco|Domingo'.split('|'),
    'González|Muñoz|Rojas|Díaz|Pérez|Soto|Vargas|Silva|Martínez|Sepúlveda|Morales|Rodríguez|López|Fuentes|Torres|Araya|Flores|Espinoza|Valenzuela|García|Tapia|Cortés|Contreras|Fernández|Castillo|Carvajal|Vega|Figueroa|Gutiérrez|Navarro|Castro|Ruiz|Hernández|Alarcón|Molina|Castillo Ruiz|Salazar|Pizarro|Orellana|Riquelme|Vera|Sánchez|Abarca|Moreno|Saavedra|Bravo|Garrido|Álvarez|Medina|Rivas|Cáceres|Reyes|Campos|Poblete|Delgado|Parra|Sanhueza|Ramos|Urrutia|Maldonado'.split('|')
  ],
  CAN: [
    'Liam|Noah|Lucas|Benjamin|Olivier|Ethan|Mason|Thomas|Jack|Leo|William|Logan|Jacob|James|Owen|Nathan|Émile|Justin|Xavier|Raphaël|Félix|Antoine|Finn|Mathis|Ismaël|Brett|Henry|Dylan|Sam|Gabriel|Matthew|Ryan|Samuel|Luke|Tyler|Brock|Adam|Tristan|Aidan|Jaden|Hayden|Josh|Theo|Nolan|Pierre-Luc|Oskar|Roman|Carter|Jackson|Jordan|Simon|Luca|Alexis|Evan|Declan|Connor|Léo|Caleb|Riley'.split('|'),
    'Smith|Brown|Tremblay|Roy|Williams|Miller|Walker|Bell|Clarke|Wilson|Singh|Campbell|Thompson|Côté|Gagnon|Martin|Tucker|Ouellet|Nguyen|Young|Martel|Harris|Gordon|Stone|Hunt|Davis|Chan|Boucher|Morin|Lavoie|Khan|Mercier|Gagné|Morrison|Ross|Sullivan|Bélanger|Pelletier|Lefebvre|Leclerc|Stewart|Mitchell|Terry|Wright|Graham|Anderson|Gauthier|Patel|Doyle|Cameron|Thomas|King|Van Dijk|Collins|Beaulieu|White|Grant|Kerr|Reid|Langlois|Li|Simpson|Blanchard|Ferguson|Taylor|Johnson|Jones|Evans|O’Brien|Bennett|Murray|Hunter|Hayes|Leduc|Murphy|Hughes|McDonald'.split('|')
  ],
  USA: [
    'Caleb|Wyatt|Samuel|Jackson|Isaiah|Jordan|Aiden|Grayson|Owen|Connor|Diego|Matthew|Tate|Antonio|Mason|James|Jalen|Kaleb|Lucas|Patrick|Marcus|Carter|Anthony|Devin|Malik|Chase|Eli|Luke|Dylan|Bryce|Cameron|Roman|Tyler|Gabriel|Andrew|Tanner|Nathan|Ethan|Elijah|Sebastian|Ryan|Tristan|Jacob|Ezra|Josh|Levi|Micah|Knox|Cole|Trey|Benjamin|Miles|Leo|Austin|Jason|Alex'.split('|'),
    'Smith|Davies|Martin|Taufete’e|Nguyen|Davis|Parker|Williams|Washington|Harris|García|López|Anderson|Robinson|Gonzalez|Reynolds|Phillips|Johnson|Jackson|Lewis|Fitzgerald|Campbell|Thompson|Miller|Wright|Moore|Lee|Baker|Nelson|Alvarez|Reyes|Walker|Bryant|Gibson|Thomas|Brooks|Taylor|Walker-Smith|Howard|Flores|Latu|McCarthy|White|Daniels|Bennett|Mitchell|Murphy|Lynch|Doyle|Brown|Jones|King|Hernandez|Martinez|Tuiasosopo|Jordan|Vargas|Olsen|Hall|O’Neill|Foster|Randall|Bishop'.split('|')
  ],
  ROU: [
    'Andrei|Ștefan|David|Alexandru|Matei|Florin|Ion|Vlad|Șerban|Bogdan|Mihai|Octavian|Cosmin|Victor|Cătălin|Marius|Rareș|Daniel|Claudiu|Robert|Cristian|Radu|Denis|Darius|Tudor|Marian|Ionuț|Alexandru-Ioan|Sebastian|Gabriel|Costin|Vasile|Luca|Dorin|Filip|Adrian'.split('|'),
    'Popescu|Munteanu|Stoica|Tudor|Dumitrescu|Ilie|Pavel|Marin|Bucur|Iacob|Cristea|Barbu|Popa|Ionescu|Păun|Pop|Zamfir|Enache|Oprea|Matei|Radu|Florea|Șerban|Preda|Iancu|Tănase|Badea|Dinu|Stan|Moldovan|Mihăilescu|Ene|Georgescu|Nistor|Lungu|Neagu|Petrescu|Dumitru|Mocanu|Ungureanu|Diaconu|Ciobanu|Dumitran|Roșu|Manea|Costache|Apetrei|Dragomir'.split('|')
  ],
  NAM: [
    'Johan|Petrus|Willem|David|Denzel|Janco|Jaden|Johann|Tiaan|Lukas|Desmond|Jean-Paul|Samuel|Erastus|Joshua|Hendrik|Elton|Theuns|Eugene|Riaan|Tjipuka|Abraham|Jacques|George|Wian|Heinrich|Nicolas|Quinton|André|Dylan|Eben|Emmanuel'.split('|'),
    'Smit|Shikongo|Kisting|Pretorius|Namaseb|Gertze|Windstaan|Mouton|Swartbooi|Kotze|van Wyk|Brandt|de Klerk|Kahuure|Diergaardt|Katjivena|Rossouw|van der Westhuizen|Hansen|Jacobs|Engelbrecht|Smith|Steenkamp|Kavari|Coetzee|Haufiku|Nghipandulwa|Koch|Botha|Dreyer|Beukes|Uutoni|Cloete|Grobler|van Zyl|Petersen|Prinsloo|Hamutenya|Pienaar|Kandjii'.split('|')
  ],
  ZIM: [
    'Tendai|Kudakwashe|Tawanda|Takudzwa|Simbarashe|Tinashe|Tavonga|Tatenda|Rumbidzai|Blessing|Dylan|Farai|Panashe|Brandon|Tafadzwa|Denzel|Michael|Nyasha|Luke|Liam|Victor|Ngoni|Tapiwa|Tanaka|Munyaradzi|Emmanuel|Kieran|Brian|Jordan|Connor|Siyabonga|Thabo'.split('|'),
    'Moyo|Sibanda|Ncube|Chikore|Gumbo|Banda|Matongo|Dube|Tshuma|Chigumbura|Madziva|Madondo|Mufudza|Makoni|Mangwende|Chauke|Mpofu|Mangoma|Mushore|Mutasa|Marufu|Nyoni|Masuku|Mutizwa|Musekiwa|Mhlanga|James|Munyoro|Parker|Brown|Marechera|Mukwena|Mugisha|Peters|Ndlovu|Nyathi|Hove|Muzenda'.split('|')
  ],
  GER: [
    'Maximilian|Leon|Felix|Niklas|Noah|Jonas|Anton|Paul|Lukas|Leonard|Jakob|Ben|Tim|Timo|Julian|Jan|Luca|Johannes|Robin|Mats|Oskar|Jannik|Malik|Tobias|Moritz|Oliver|Finn|Simon|Lennart|Nico|David|Theo|Luis|Jonathan|Emil|Florian'.split('|'),
    'Müller|Schmidt|Weber|Schneider|Fischer|Schäfer|Hoffmann|Becker|Koch|Schulz|Richter|Hofmann|Weiß|Vogel|Peters|Krause|Lorenz|Lange|Neumann|Keller|Bauer|Wolf|König|Meyer|Brandt|Braun|Krüger|Walter|Schwarz|Wagner|Zimmermann|Lehmann|Scholz|Klein|Martin|Ludwig|Stein|Fuchs|Winkler|Seidel|Bergmann|Yılmaz|Demir|Kowalski'.split('|')
  ],
  BEL: [
    'Eliott|Arthur|Nathan|Victor|Maxime|Stijn|Kobe|Noah|Axel|Lars|Lowie|Simon|Louis|Théo|Léon|Yanis|Jules|Florian|Thibault|Tom|Matthias|Théo-Paul|Baptiste|Tobias|Loïc|Raphaël|Milan|Thomas|Sacha|Pierre|Hugo|Lucas'.split('|'),
    'Leclercq|Dubois|Lambert|Peeters|Janssens|Maes|Dupont|Martin|Claes|Lejeune|Van Damme|Mertens|Lefebvre|Henry|Dumont|Jacobs|Piette|Declercq|Willems|De Smet|Gilson|Bertrand|Simon|Renard|Delcourt|Laurent|Michel|Denis|De Vos|Vermeulen|Van den Broeck|Collard|De Wilde|Legrand|Dufour|Goossens|Dewitte|Lemaire|Leroy|Van Acker'.split('|')
  ],
  HKG: [
    'Ka Ho|Chun Kit|Tsz Fung|Pak Hei|Lok Yin|Long Hei|Wing Ho|Ka Chun|Wai Man|Tsz Hin|Ho Yin|Hin Lok|Chi Ho|Wai Kit|Cheuk Hei|Chun Hei|Oscar|Adrian|Nathan|Aaron|Jason|Hugo|Max|Daniel|Ryan|Samuel|Alexander|Jack|Chris|Joshua|Calvin|Gabriel'.split('|'),
    'Wong|Chan|Chung|So|Lee|Chow|Li|Yip|Cheung|Lam|Yeung|Kwok|Chiu|Tse|Au|Lai|Choi|Yuen|Leung|Cheung-Kwok|Lau|Lui|Ho|Man|Lo|Tang|Hui|Tsang|Cheng|Fong|Loong|Tsui|Wai|Wong-Ting|Chau|Chu|Mak|Ng|Kwan|Huang'.split('|')
  ],
  KEN: [
    'Brian|Collins|Ian|Samuel|John|Francis|Patrick|David|William|Daniel|Oscar|Nelson|Dennis|Felix|Michael|Eric|Kevin|Victor|Mark|Charles|Edwin|Peter|Joshua|Joseph|Vincent|Benjamin|Billy|Paul|Alex|Emmanuel|Andrew|Jacob|George|Wilson'.split('|'),
    'Otieno|Mwangi|Omondi|Kiptoo|Onyango|Wanjala|Kariuki|Wekesa|Njoroge|Mutua|Odhiambo|Musyoka|Kiprotich|Ochieng|Otieno-Kimani|Kibet|Githinji|Wambua|Ndegwa|Wafula|Kiplagat|Kamau|Oduor|Maina|Okoth|Ouma|Owino|Okello|Odera|Kinyua|Simiyu|Were|Muriithi|Mugambi|Karanja|Nyaga|Omolo|Kipchoge|Mburu|Muthoni'.split('|')
  ],
  NED: [
    'Sem|Noah|Mees|Floris|Lars|Finn|Bram|Daan|Pieter|Ruben|Sven|Max|Wouter|Luuk|Jorrit|Jasper|Timo|Jesse|Jens|Teun|Siem|Stijn|Koen|Lucas|Jan|Thomas|Jip|Rik|Julian|Bas|Tim|Hugo|Levi|Sam|Maarten|Niels'.split('|'),
    'de Jong|Jansen|de Vries|Bakker|Visser|van Dijk|de Boer|Mulder|Peters|Smit|Bos|van den Berg|Hendriks|Kuipers|de Bruin|Vink|van der Meer|Dekker|Meijer|de Groot|van der Laan|Dijkstra|Bosman|de Wit|van der Linden|Schouten|van Vliet|Vos|Martens|Willems|Postma|Roos|Jacobs|Huisman|van der Heijden|Verhoeven|Verbeek|van Leeuwen|de Graaf|Vermeulen|Kok|Molenaar'.split('|')
  ],
  BRA: [
    'Gabriel|Lucas|Matheus|João|Felipe|Henrique|Pedro|Davi|João Pedro|Vitor|Enzo|Rafael|Caio|Guilherme|Vinícius|Murilo|Thiago|Bernardo|Leonardo|Gustavo|Miguel|Daniel|Bruno|André|Arthur|Antônio|Carlos Eduardo|Samuel|Ricardo|Diego|Pedro Henrique|Luiz Felipe|José|Francisco'.split('|'),
    'Silva|Santos|Ferreira|Costa|Alves|Lima|Oliveira|Rocha|Pereira|Carvalho|Rodrigues|Gomes|Ribeiro|Barbosa|Machado|Teixeira|Sousa|Ramos|Vieira|Almeida|Azevedo|Correia|Moreira|Soares|Araújo|Nascimento|de Souza|Pinto|Moraes|Cunha|Monteiro|da Silva|Castro|dos Santos|Martins|Freitas|Araújo Lima|Costa Filho|Lopes|Melo|Cardoso|Silveira'.split('|')
  ],
  PNG: [
    'Joshua|David|Moses|Isaac|Noah|Samuel|Nelson|Peter|Michael|John|Jacob|Ezra|Joseph|Paul|Elijah|Jayden|Matthew|Liam|Luke|Daniel|Marcus|Gabriel|Jordan|Emmanuel|Junior|William|Jacobson|Thomas|Elias|James'.split('|'),
    'Kila|Peni|Tepend|Wara|Bai|Gima|Arua|Vagi|Toma|Malo|Lahui|Kumul|Kora|Ase|Sina|Olam|Boga|Yalu|Simbu|Aiya|Laka|Wari|Ipi|Kini|Dika|Koraia|Agi|Kuman|Lohia|Mai|Dagi|Numa|Kama|Eremas|Poi|Vele|Kua'.split('|')
  ],
  RUS: [
    'Ivan|Maksim|Nikita|Artem|Aleksandr|Dmitri|Matvei|Pavel|Sergei|Yegor|Andrei|Mikhail|Daniil|Kirill|Arseniy|Roman|Aleksei|Nikolai|Vladimir|Denis|Konstantin|Ruslan|Timur|Anton|Fyodor|Ilya|Yaroslav|Bogdan|Boris|Gleb|Semyon|Stepan'.split('|'),
    'Ivanov|Petrov|Sidorov|Smirnov|Kuznetsov|Popov|Volkov|Sokolov|Fedorov|Morozov|Zaitsev|Kozlov|Novikov|Orlov|Alekseev|Semenov|Andreev|Vasilev|Lebedev|Borisov|Krylov|Belov|Makarov|Titov|Nikolaev|Stepanov|Egorov|Antonov|Vinogradov|Zhukov|Pavlov|Kiselev|Romanov|Sergeev|Karpov|Ponomarev|Savin|Tarasov|Alexandrov|Mikhailov'.split('|')
  ],
  KOR: [
    'Min-jun|Ji-ho|Seo-jun|Hyun-woo|Do-yun|Jun-seo|Si-woo|Ji-hun|Seung-min|Jin-woo|Ji-won|Dong-hyun|Tae-yang|Jun-ho|Sung-min|Young-ho|Ye-jun|Hyun-jun|Jae-min|Min-jae|Sung-ho|Joon-young|Woo-jin|Jung-woo|Jun-young|In-ho|Jae-hyun|Su-ho|Ha-jun|Jun-hyuk|Seung-ho|Tae-hyun|Hyun-soo|Seong-jun|Jin-ho|Chan-woo'.split('|'),
    'Kim|Lee|Park|Choi|Kang|Jung|Jeong|Yoon|Jang|Han|Lim|Shin|Seo|Kwon|Hwang|Ahn|Song|Ryu|Hong|Oh|Moon|Yang|Bae|Son|Baek|Heo|Nam|No|Ha|Koo|Min|Jin|Jeon|Cha|Yu|Ko|Joo|Woo|Sim|Yoo'.split('|')
  ]
};

// Les fiches du jeu affichent partout le prénom puis le nom de famille.
// Le tirage dépend du générateur de la sauvegarde, sans état supplémentaire.
function localName(nat, random) {
  const [first, last] = Object.prototype.hasOwnProperty.call(NAME_BANK, nat)
    ? NAME_BANK[nat] : NAME_BANK.ENG;
  const given = first[Math.floor(random() * first.length)];
  let index = Math.floor(random() * last.length);
  if (last[index] === given) index = (index + 1) % last.length;
  return given + ' ' + last[index];
}
