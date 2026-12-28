// Jeden řádek = oblast | jazyk | druh | témata oddělená středníkem.
// Druhy: obor, slovo, spojeni, zkratka, tema. Nové téma stačí připsat na správný řádek.
const SOURCE = `
z ekonomie|cs|zkratka|HDP;DPH;ČNB;RPSN;OSVČ;EET
z ekonomie|cs|slovo|Inflace;Deflace;Stagflace;Arbitráž;Dluhopis;Dividenda;Hedging;Kartel;Monopson;Insolvence;Amortizace;Merkantilismus
z ekonomie|cs|spojeni|Neviditelná ruka trhu;Černá labuť;Mezní užitek;Náklady obětované příležitosti;Kvantitativní uvolňování;Zlatý standard;Platební bilance;Morální hazard
z ekonomie|cs|obor|Behaviorální ekonomie;Ekonometrie;Pojistná matematika
z ekonomie|cs|tema|Velká hospodářská krize;Tulipánová horečka;Kuponová privatizace;Brettonwoodský systém;Finanční krize 2008;Měnová reforma 1953
z ekonomie|en|zkratka|ETF;IPO;EBITDA;ROI;IMF;OPEC;P/E ratio
z ekonomie|en|spojeni|Short selling;Sunk cost fallacy;Venture capital;Leveraged buyout;Tragedy of the commons;Yield curve;Dead cat bounce;Supply chain
z ekonomie|en|obor|Game theory
z byznysu|cs|slovo|Franšíza;Akvizice;Fúze;Prokura
z byznysu|cs|spojeni|Studie proveditelnosti;Ganttův diagram;Paretovo pravidlo
z byznysu|en|zkratka|SWOT;KPI;OKR;B2B;SaaS;CRM;ERP;MVP;NDA;ESG
z byznysu|en|spojeni|Due diligence;Lean manufacturing;Product-market fit;Blue ocean strategy;Unique selling proposition;Eisenhower matrix;Golden parachute;Planned obsolescence
z byznysu|en|slovo|Kanban;Kaizen;Scrum;Greenwashing;Bootstrapping
z informatiky|cs|slovo|Algoritmus;Kryptografie;Kompilátor;Virtualizace;Rekurze;Steganografie
z informatiky|cs|spojeni|Umělá neuronová síť;Turingův stroj;Relační databáze;Asymetrické šifrování;Dvojková soustava;Strojové učení
z informatiky|cs|obor|Bioinformatika;Kybernetika
z informatiky|cs|tema|Enigma;Problém roku 2000;Historie internetu;Mooreův zákon
z informatiky|en|zkratka|API;DNS;HTTP;TCP/IP;SQL;GPU;LLM;VPN;RAID;CAPTCHA;NFC;QR code
z informatiky|en|spojeni|Open source;Zero-day exploit;Man-in-the-middle attack;Edge computing;Quantum computing;Technical debt;Dark web;Big data;Digital twin;Social engineering
z informatiky|en|slovo|Blockchain;Phishing;Ransomware;Firmware;Kubernetes;Cache;Botnet;Middleware
z informatiky|en|tema|Stuxnet;Halting problem;Dead Internet theory
z fyziky|cs|slovo|Entropie;Supravodivost;Kavitace;Difrakce;Plazma;Izotop;Neutrino;Viskozita;Piezoelektřina
z fyziky|cs|spojeni|Temná hmota;Kvantové provázání;Dopplerův jev;Absolutní nula;Schrödingerova kočka;Princip neurčitosti;Archimédův zákon;Poločas rozpadu;Higgsův boson
z fyziky|cs|obor|Termodynamika;Akustika;Optika;Krystalografie;Kvantová mechanika
z fyziky|cs|tema|Projekt Manhattan;Speciální teorie relativity;Jaderná fúze
z fyziky|en|zkratka|CERN;ITER;LASER
z fyziky|en|spojeni|Double-slit experiment;String theory;Butterfly effect;Three-body problem;Standard Model
z chemie|cs|slovo|Katalyzátor;Destilace;Polymer;Oxidace;Chromatografie;Galvanizace;Sublimace;Aerogel
z chemie|cs|spojeni|Periodická tabulka;Vzácné plyny;Haberův–Boschův proces;Vzácné zeminy;Kovalentní vazba
z chemie|cs|obor|Biochemie;Metalurgie
z chemie|cs|tema|Alchymie
z chemie|en|zkratka|PFAS;pH;PVC;TNT
z astronomie|cs|slovo|Kvazar;Pulsar;Supernova;Exoplaneta;Parsek;Ekliptika;Magnetar
z astronomie|cs|spojeni|Černá díra;Oortův oblak;Kuiperův pás;Reliktní záření;Sluneční vítr;Polární záře;Rudý posuv
z astronomie|cs|obor|Kosmologie;Astrobiologie
z astronomie|cs|tema|Program Apollo;Voyager 1;Fermiho paradox;Kesslerův syndrom
z astronomie|en|zkratka|SETI;ESA;JWST;ISS;NASA
z astronomie|en|spojeni|Goldilocks zone;Event horizon;Lagrange point;Drake equation;Dyson sphere;Gravitational lensing
z biologie|cs|slovo|Fotosyntéza;Symbióza;Mitochondrie;Mykorhiza;Osmóza;Mimikry;Bioluminiscence;Želvuška;Prion;Archea
z biologie|cs|spojeni|Přirozený výběr;Potravní řetězec;Invazní druh;Konvergentní evoluce;Krebsův cyklus;Kambrická exploze
z biologie|cs|obor|Etologie;Mykologie;Ornitologie;Entomologie;Epigenetika;Taxonomie;Paleontologie;Dendrologie;Lichenologie
z biologie|cs|tema|Mendelovy zákony;Hromadná vymírání;Ovce Dolly
z biologie|en|zkratka|DNA;RNA;CRISPR;ATP;GMO;LUCA
z biologie|en|spojeni|Keystone species;Gut microbiome;Red Queen hypothesis;Circadian rhythm;Selfish gene
z medicíny|cs|slovo|Placebo;Anestezie;Antibiotika;Sepse;Trombóza;Autofagie;Homeostáza;Synestezie;Triáž
z medicíny|cs|spojeni|Bloudivý nerv;Krevní skupiny;Autoimunitní onemocnění;Hematoencefalická bariéra;Kolektivní imunita;Fantomová bolest;Hippokratova přísaha
z medicíny|cs|obor|Epidemiologie;Onkologie;Endokrinologie;Farmakologie;Gerontologie;Imunologie;Neurologie
z medicíny|cs|tema|Španělská chřipka;Objev penicilinu;Černá smrt;Vymýcení neštovic
z medicíny|en|zkratka|MRI;ECG;BMI;ADHD;PTSD;WHO;AED;REM
z medicíny|en|spojeni|Heimlich maneuver;Double-blind trial;Antimicrobial resistance;Brain death
z psychologie|cs|slovo|Introverze;Konformita;Prokrastinace;Resilience;Apofenie;Pareidolie
z psychologie|cs|spojeni|Kognitivní disonance;Maslowova pyramida;Stockholmský syndrom;Syndrom vyhoření;Naučená bezmocnost;Pavlovův reflex;Efekt přihlížejícího;Konfirmační zkreslení
z psychologie|cs|obor|Psychoanalýza;Logoterapie;Neuropsychologie
z psychologie|cs|tema|Stanfordský vězeňský experiment;Milgramův experiment
z psychologie|en|zkratka|IQ;CBT;MBTI
z psychologie|en|spojeni|Impostor syndrome;Halo effect;Dunning–Kruger effect;Flow state;Attachment theory;Survivorship bias;Big Five;Uncanny valley;Marshmallow test
z psychologie|en|slovo|Gaslighting;Priming;Nudge
z filozofie|cs|slovo|Stoicismus;Nihilismus;Existencialismus;Utilitarismus;Solipsismus;Hédonismus;Epikureismus;Dialektika;Sofisma;Determinismus
z filozofie|cs|spojeni|Kategorický imperativ;Occamova břitva;Společenská smlouva;Platónova jeskyně;Theseova loď;Sókratovská metoda
z filozofie|cs|obor|Epistemologie;Ontologie;Etika;Estetika;Hermeneutika
z filozofie|en|spojeni|Trolley problem;Straw man;Veil of ignorance;Slippery slope;Chinese room;Simulation hypothesis;Hanlon's razor;Paradox of tolerance
z historie|cs|slovo|Defenestrace;Kolonialismus;Feudalismus;Renesance;Osvícenství;Husitství;Samizdat;Hanza;Reconquista;Kolektivizace
z historie|cs|spojeni|Studená válka;Železná opona;Zlatá bula sicilská;Hedvábná stezka;Marshallův plán;Mnichovská dohoda;Pražské jaro;Bitva na Bílé hoře;Sametová revoluce;Vestfálský mír
z historie|cs|obor|Archeologie;Heraldika;Numismatika;Genealogie;Paleografie
z historie|cs|tema|Operace Anthropoid;Pád Konstantinopole;Karibská krize;Reformy Meidži;Rosettská deska;Československé legie;Berlínská zeď;Rozpad Jugoslávie;Apartheid;Akce K;Pád římské říše;Mongolská říše
z historie|en|zkratka|KGB;SALT
z historie|en|spojeni|D-Day;Industrial Revolution;Boston Tea Party;Magna Carta;Domino theory;Opium Wars;Prohibition era;Cargo cult;Bronze Age collapse
z politiky|cs|slovo|Populismus;Lobbing;Federace;Subsidiarita;Oligarchie;Ombudsman;Suverenita;Secese
z politiky|cs|spojeni|Dělba moci;Ústavní soud;Občanská společnost;Schengenský prostor;Měkká síla;Poměrný volební systém;Nepodmíněný základní příjem
z politiky|cs|obor|Geopolitika;Politologie;Diplomacie
z politiky|cs|zkratka|NATO;OSN;OBSE;NKÚ
z politiky|cs|tema|Brexit;Visegrádská skupina;Politický status Tchaj-wanu;Arabské jaro
z politiky|en|zkratka|BRICS;NGO;ASEAN;WTO;GDPR
z politiky|en|slovo|Gerrymandering;Realpolitik
z politiky|en|spojeni|Checks and balances;Overton window;Deep state;Electoral College;Banana republic;Failed state;Thucydides Trap
z práva|cs|slovo|Precedens;Promlčení;Exekuce;Kasace;Judikát;Amnestie
z práva|cs|spojeni|Presumpce neviny;Habeas corpus;Útrpné právo;Věcné břemeno;Nutná obrana;Římské právo;Duševní vlastnictví;Hromadná žaloba
z práva|cs|obor|Kriminalistika;Kriminologie
z práva|en|spojeni|Fair use;Plea bargain;Creative Commons;Power of attorney;Common law
z geografie|cs|slovo|Atol;Fjord;Meandr;Enkláva;Tsunami;Permafrost;Gejzír;Kras;Laguna;Monzun
z geografie|cs|spojeni|Desková tektonika;Golfský proud;Ohnivý kruh;Mariánský příkop;Panamský průplav;Pobaltské státy;Datová hranice
z geografie|cs|obor|Kartografie;Demografie;Seismologie;Speleologie;Meteorologie;Vulkanologie;Geomorfologie
z geografie|cs|tema|Aralské jezero;Antarktický smluvní systém;Suezský průplav;Pangea
z geografie|en|zkratka|GPS;GIS;UTC
z geografie|en|spojeni|El Niño;Urban heat island;Point Nemo;Coriolis effect;Jet stream;Carbon footprint;Climate tipping point
z techniky|cs|slovo|Turbína;Ložisko;Tranzistor;Gyroskop;Servomotor;Rekuperace;Diferenciál;Setrvačník;Pantograf
z techniky|cs|spojeni|Tepelné čerpadlo;Spalovací motor;Předpjatý beton;Přečerpávací elektrárna;Fotovoltaický článek;Střídavý proud;Větrný tunel;Malý modulární reaktor
z techniky|cs|obor|Mechatronika;Aerodynamika;Robotika;Nanotechnologie;Geodézie;Ergonomie
z techniky|cs|tema|Válka proudů;Černobylská havárie;Concorde;Jaderná elektrárna Temelín
z techniky|en|zkratka|LED;CNC;HVAC;LiDAR;ABS;PLC;MOSFET
z techniky|en|spojeni|Fly-by-wire;Six Sigma;Smart grid;Reverse engineering;Maglev train;Carbon capture;Solid-state battery
z matematiky|cs|slovo|Derivace;Fraktál;Prvočíslo;Logaritmus;Matice;Medián;Asymptota
z matematiky|cs|spojeni|Zlatý řez;Normální rozdělení;Fibonacciho posloupnost;Möbiova páska;Gödelovy věty o neúplnosti;Imaginární jednotka;Bayesova věta;Směrodatná odchylka
z matematiky|cs|obor|Topologie;Kombinatorika;Statistika;Teorie grafů;Teorie chaosu
z matematiky|cs|tema|Velká Fermatova věta;Problém čtyř barev;Sedm mostů města Královce
z matematiky|en|spojeni|Monty Hall problem;Simpson's paradox;Birthday paradox;Travelling salesman problem;Monte Carlo method;Prisoner's dilemma;Riemann hypothesis;Correlation vs. causation
z výtvarného umění|cs|slovo|Kubismus;Impresionismus;Dadaismus;Freska;Šerosvit;Sgrafito;Kaligrafie;Surrealismus;Perspektiva;Kýč
z výtvarného umění|cs|spojeni|Slovanská epopej;Abstraktní expresionismus;Camera obscura
z výtvarného umění|cs|tema|Tapiserie z Bayeux;Krádež Mony Lisy
z výtvarného umění|en|spojeni|Pop art;Land art;Negative space
z výtvarného umění|en|slovo|Readymade
z architektury|cs|slovo|Funkcionalismus;Brutalismus;Gotika;Baroko;Akvadukt;Klenba;Pagoda
z architektury|cs|spojeni|Opěrný systém;Panelové sídliště;Dórský sloup
z architektury|cs|obor|Urbanismus;Památková péče
z architektury|cs|tema|Vila Tugendhat;Sagrada Família;Baťovský Zlín
z architektury|en|slovo|Bauhaus;Gentrification;Skyscraper
z hudby|cs|slovo|Synkopa;Kontrapunkt;Leitmotiv;Fuga;Kadence;Dodekafonie;Ragtime;Libreto
z hudby|cs|spojeni|A cappella;Absolutní sluch;Kvintový kruh;Gregoriánský chorál;Symfonická báseň
z hudby|cs|obor|Muzikologie;Dirigování
z hudby|cs|tema|Novosvětská symfonie;Woodstock 1969
z hudby|en|zkratka|MIDI;EDM;BPM
z hudby|en|spojeni|Delta blues;Loudness war;Wall of Sound;Call and response
z literatury|cs|slovo|Haiku;Epos;Metafora;Satira;Antiutopie;Alegorie;Oxymóron;Hexametr
z literatury|cs|spojeni|Magický realismus;Vnitřní monolog;Prokletí básníci;Rukopisy královédvorský a zelenohorský;Epos o Gilgamešovi
z literatury|cs|tema|R.U.R.;Homérova Odyssea;Božská komedie;Kafkova Proměna
z literatury|en|spojeni|Chekhov's gun;Unreliable narrator;Hero's journey;Beat Generation;Deus ex machina
z filmu a médií|cs|slovo|Dokudrama;Dabing;Cenzura;Propaganda
z filmu a médií|cs|spojeni|Československá nová vlna;Veřejnoprávní média;Německý expresionismus;Laterna magika
z filmu a médií|en|spojeni|Film noir;Fourth wall;Method acting;Kuleshov effect;Dolly zoom;Echo chamber;Streisand effect
z filmu a médií|en|slovo|MacGuffin;Deepfake;Clickbait;Storyboard;Foley
z filmu a médií|en|zkratka|CGI;IMAX;HDR
z jazykovědy|cs|slovo|Palindrom;Esperanto;Etymologie;Eufemismus;Pleonasmus;Akronym;Idiom;Hantec
z jazykovědy|cs|spojeni|Mrtvý jazyk;Znakový jazyk;Indoevropské jazyky;Falešní přátelé;Hlaholice a cyrilice
z jazykovědy|cs|obor|Fonetika;Sémantika;Sémiotika;Pragmatika
z jazykovědy|en|spojeni|Lingua franca;Sapir–Whorf hypothesis;Universal grammar;Great Vowel Shift
z náboženství|cs|slovo|Reformace;Karma;Ramadán;Ekumenismus;Agnosticismus;Kabala;Šintoismus;Konkláve;Animismus;Nirvána
z náboženství|cs|spojeni|Velké schizma;Svitky od Mrtvého moře;Pět pilířů islámu;Tridentský koncil;Sunnité a šíité
z náboženství|cs|obor|Teologie;Religionistika
z náboženství|en|spojeni|Zen Buddhism;Pascal's wager;Protestant work ethic
z mytologie|cs|slovo|Ragnarök;Golem;Minotaurus;Fénix;Perun;Valhalla
z mytologie|cs|spojeni|Achillova pata;Pandořina skříňka;Sisyfovská práce;Gordický uzel;Augiášův chlév;Danajský dar;Damoklův meč
z gastronomie|cs|slovo|Umami;Fermentace;Emulze;Šafrán;Kvásek;Pasterizace;Sommelier
z gastronomie|cs|spojeni|Maillardova reakce;Molekulární gastronomie;Michelinská hvězda;Spodní kvašení
z gastronomie|en|slovo|Sous-vide;Terroir;Kombucha
z gastronomie|en|zkratka|IPA;MSG;HACCP
ze sportu|cs|slovo|Ofsajd;Peloton;Doping;Paralympiáda;Curling;Biatlon;Catenaccio
ze sportu|cs|spojeni|Laktátový práh;Moderní pětiboj;Sicilská obrana
ze sportu|en|zkratka|VAR;DRS;UFC;VO2 max;HIIT
ze sportu|en|spojeni|NBA draft;Moneyball;Fosbury flop;Hail Mary pass;Grand slam;Elo rating
ze společnosti|cs|slovo|Feminismus;Subkultura;Etnocentrismus;Sekularizace;Meritokracie;Matriarchát;Kasta
ze společnosti|cs|spojeni|Generační smlouva;Sociální kapitál;Skleněný strop;Dunbarovo číslo;Šest stupňů odloučení
ze společnosti|cs|obor|Sociologie;Kulturní antropologie;Etnografie
ze společnosti|en|zkratka|FOMO;NIMBY;DINK;UNESCO
ze společnosti|en|spojeni|Attention economy;Fifteen-minute city;Baby boomers;Cancel culture;Effective altruism;Tall poppy syndrome;Keeping up with the Joneses
ze společnosti|en|slovo|Hygge;Ikigai;Zeitgeist;Meme
`;

export const TOPICS = SOURCE.trim().split('\n').flatMap((line) => {
  const [area, lang, kind, items] = line.split('|');
  return items.split(';').map((text) => ({ id: `${lang}:${text}`, text, area, lang, kind }));
});
