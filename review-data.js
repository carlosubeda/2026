const review = {
  year: 2026,
  name: "Carlos Úbeda",
  previous: { run: 2229, swim: 83, songs: 10151, books: 33, films: 39 },
  summaries: {
    run: [
      "Has corrido 2.251 km y nadado 120 km. La natación gana peso este año, sobre todo entre junio y agosto, mientras que la distancia recorrida a pie se mantiene cerca de la de 2025.",
      "Mayo es el mes con más kilómetros de carrera. En abril destaca la media maratón."
    ],
    listen: [
      "Has escuchado 10.200 canciones, casi las mismas que en 2025. Agosto y diciembre concentran el mayor volumen de escuchas.",
      "Oklou, Loaded Honey y Jens Lekman marcan tres momentos del año."
    ],
    read: [
      "Has terminado 26 libros, siete menos que el año pasado. Abril reúne cuatro lecturas terminadas y agosto es el mes con más páginas.",
      "Entre las lecturas destacadas están Los buenos modales, Dum Dum y Mermaid Project."
    ],
    watch: [
      "Has visto 42 películas, tres más que en 2025. Agosto y diciembre son los meses con más sesiones.",
      "Holy Spider, Flow y Mi tío Jacinto están entre los títulos destacados."
    ],
    life: [
      "Los viajes llevan el año de Valsaín a Hydra y Ericeira, con una ruta de verano por Helsinki, Espoo y Copenhague.",
      "En julio cumples 46 años y en agosto empiezas en BBVA."
    ]
  },
  months: [
    { name: "January", run: 211, swim: 23, songs: 920, books: 3, pages: 650, films: 2, minutes: 220,
      notes: ["El año empieza en Madrid, con 211 km de carrera y 23 de natación. Terminas tres libros y ves dos películas, entre ellas Holy Spider.", "Gonzales y Club 8 destacan entre las escuchas del mes."] },
    { name: "February", run: 160, swim: 11, songs: 730, books: 2, pages: 520, films: 4, minutes: 425,
      notes: ["Bajan los kilómetros respecto a enero y el cine gana espacio, con cuatro películas. Flow destaca entre ellas.", "Oklou marca el mes en música y terminas dos libros."] },
    { name: "March", run: 205, swim: 29, songs: 940, books: 2, pages: 662, films: 4, minutes: 460,
      notes: ["Vuelves a superar los 200 km de carrera y alcanzas el máximo mensual de natación. Hay una escapada a Valsaín a mitad de mes.", "The Apprentice destaca en un mes de cuatro películas y dos libros terminados."] },
    { name: "April", run: 192, swim: 0, songs: 1000, books: 4, pages: 700, films: 4, minutes: 465,
      notes: ["La media maratón es el hito deportivo del mes, que también incluye el viaje a Atenas e Hydra.", "Terminas cuatro libros. Entre ellos están La increíble historia de la cocina y Los buenos modales."] },
    { name: "May", run: 218, swim: 0, songs: 430, books: 0, pages: 300, films: 2, minutes: 202,
      notes: ["Mayo marca el máximo de carrera del año con 218 km. Baja el volumen de escuchas y ves dos películas.", "Avanzas 300 páginas en lecturas que continúan en junio."] },
    { name: "June", run: 156, swim: 18, songs: 700, books: 2, pages: 490, films: 3, minutes: 322,
      notes: ["Vuelves a nadar y viajas a Ericeira. Rusowsky destaca entre las escuchas.", "Terminas dos libros, entre ellos Dum Dum, y ves tres películas. Una de ellas es Bunny Lake Is Missing."] },
    { name: "July", run: 150, swim: 28, songs: 620, books: 1, pages: 450, films: 2, minutes: 205,
      notes: ["La ruta por Helsinki, Espoo y Copenhague coincide con tu cumpleaños. Nadas 28 km, casi el máximo del año.", "Loaded Honey acompaña un mes de dos películas y un libro terminado."] },
    { name: "August", run: 187, swim: 11, songs: 1140, books: 3, pages: 750, films: 5, minutes: 524,
      notes: ["Agosto concentra el máximo de páginas y de escuchas del año. Destacan Mermaid Project y Jens Lekman.", "Empiezas en BBVA y ves cinco películas."] },
    { name: "September", run: 172, swim: 0, songs: 800, books: 2, pages: 570, films: 4, minutes: 396,
      notes: ["Regresas a Valsaín y terminas el mes con una visita a Alcázar de San Juan.", "Corres 172 km, terminas dos libros y ves cuatro películas."] },
    { name: "October", run: 184, swim: 0, songs: 860, books: 2, pages: 620, films: 3, minutes: 330,
      notes: ["Suben la distancia de carrera, las páginas y las escuchas respecto a septiembre.", "Mi tío Jacinto destaca entre las tres películas del mes."] },
    { name: "November", run: 199, swim: 0, songs: 950, books: 2, pages: 660, films: 4, minutes: 420,
      notes: ["Te acercas de nuevo a los 200 km de carrera. También suben las escuchas y el tiempo dedicado al cine.", "Cierras el mes con dos libros terminados y cuatro películas."] },
    { name: "December", run: 217, swim: 0, songs: 1110, books: 3, pages: 745, films: 5, minutes: 540,
      notes: ["Diciembre cierra el año con 217 km de carrera, tres libros y 1.110 canciones.", "Ves cinco películas y alcanzas el máximo anual de minutos de cine."] }
  ],
  events: [
    { month: 0, day: 2, panel: "life", type: "place", label: "Madrid", duration: 5 },
    { month: 0, day: 10, panel: "listen", label: "Gonzales" },
    { month: 0, day: 21, panel: "listen", label: "Club 8" },
    { month: 0, day: 19, panel: "watch", label: "Holy Spider" },
    { month: 1, day: 16, panel: "listen", label: "Oklou", photo: "oklou" },
    { month: 1, day: 12, panel: "watch", label: "Flow", photo: "flow" },
    { month: 2, day: 10, panel: "watch", label: "The Apprentice", photo: "the-apprentice" },
    { month: 2, day: 17, panel: "life", type: "place", label: "Valsaín", duration: 5 },
    { month: 3, day: 2, panel: "life", type: "place", label: "Athens / Hydra", timeline: "Athens /\nHydra", duration: 13 },
    { month: 3, day: 9, panel: "read", label: "La increíble historia de la cocina" },
    { month: 3, day: 17, panel: "read", label: "Los buenos modales" },
    { month: 3, day: 22, panel: "run", label: "Half marathon" },
    { month: 5, day: 5, panel: "read", label: "Mil ojos esconde la noche. Cárcel de tinieblas" },
    { month: 5, day: 12, panel: "read", label: "Dum Dum" },
    { month: 5, day: 10, panel: "life", type: "place", label: "Ericeira", duration: 12 },
    { month: 5, day: 19, panel: "watch", label: "Bunny Lake Is Missing" },
    { month: 5, day: 22, panel: "listen", label: "Rusowsky" },
    { month: 6, day: 12, panel: "listen", label: "Loaded Honey", photo: "loaded-honey" },
    { month: 6, day: 19, panel: "life", type: "place", label: "Helsinki / Espoo / Copenhagen", timeline: "Helsinki /\nEspoo /\nCopenhagen", duration: 14 },
    { month: 6, day: 28, panel: "life", type: "milestone", label: "46 years", side: "left" },
    { month: 7, day: 5, panel: "life", type: "milestone", label: "Starting at BBVA" },
    { month: 7, day: 8, panel: "read", label: "Mermaid Project", photo: "mermaid-project" },
    { month: 7, day: 16, panel: "listen", label: "Jens Lekman", photo: "jens-lekman" },
    { month: 8, day: 12, panel: "life", type: "place", label: "Valsaín", duration: 5 },
    { month: 8, day: 27, panel: "life", type: "place", label: "Alcázar de San Juan", duration: 5 },
    { month: 9, day: 12, panel: "watch", label: "Mi tío Jacinto" }
  ]
};
