"use strict";

const translations = {
  es: {
    description: "Resumen anual personal de Carlos Úbeda.",
    dashboard: "Resumen anual", panels: "Paneles del resumen anual", menu: "Menú",
    monthRows: "Meses del año", monthRail: "Detalle mensual", unpin: "Cerrar detalle fijado",
    months: "Meses", monthCards: "Fichas mensuales", back: "Volver a los paneles",
    previousMonth: "Mes anterior", nextMonth: "Siguiente mes",
    firstPanel: "Ir al primer panel, Correr y nadar", continue: "Desliza para continuar",
    language: "Idioma", theme: "Tema", light: "Claro", dark: "Oscuro", system: "Seguir el tema del sistema",
    intro: "Inicio", runSwim: "Correr y nadar", run: "Correr", swim: "Nadar",
    listen: "Escuchar", read: "Leer", watch: "Ver", life: "Vida",
    highlights: "Hitos del mes",
    variation: year => `Variación respecto a ${year}`,
    samePeriodVariation: year => `Variación respecto al mismo periodo de ${year}`,
    partialMonth: "Mes parcial",
    listeningCoverage: "Datos hasta el 2 de diciembre de 2026 a las 14:06 (Madrid), comparados con el mismo periodo de 2025.",
    runningCoverage: "Registro de carrera hasta el 2 de diciembre de 2026, comparado con el mismo periodo de 2025.",
    watchCoverage: "Datos hasta el 3 de diciembre de 2026, comparados con el mismo periodo de 2025. Se usan las fechas de voto en Filmaffinity o de publicación en Tumblr. Cada película o temporada completa cuenta como un título. Los minutos de «Los Simpson» se estiman a 22 por episodio y se reparten del 1 de julio al 3 de diciembre, hasta media octava temporada.",
    readingCoverage: "Goodreads hasta el 10 de noviembre de 2026, comparado con el mismo periodo de 2025. Las páginas se reparten a ritmo constante entre fechas de finalización. Los tomos de una obra cuentan como un libro y se excluyen las entradas sin fecha.",
    readingPageTotal: (pages, change, percent) => `${pages} estimadas (${change} · ${percent})`,
    noReadingData: "Sin datos de lectura",
    summary: panel => `Resumen de ${panel}`,
    meter: (panel, year) => `${panel}, posición entre los meses de ${year}`,
    meterValue: (value, quintile) => `${value} · tramo ${quintile} de 5`,
    viewMonth: (month, year) => `Ver ${month} de ${year}`,
    monthTitle: (month, year) => `${month} de ${year}`,
    units: {
      km: ["km", "km"], min: ["min", "min"], scrobbles: ["canción", "canciones"],
      pages: ["página", "páginas"], books: ["libro", "libros"], productions: ["título", "títulos"]
    },
    eventLabels: {
      "New York": "Nueva York",
      "Copenhagen": "Copenhague",
      "Copenhagen / Bornholm": "Copenhague / Bornholm",
      "Copenhagen /\nBornholm": "Copenhague /\nBornholm",
      "Longest run": "Tirada más larga",
      "Longest running streak": "Racha más larga",
      "46 years": "46 años"
    }
  },
  en: {
    description: "Carlos Úbeda’s personal annual review.",
    dashboard: "Annual review", panels: "Annual review panels", menu: "Menu",
    monthRows: "Months of the year", monthRail: "Monthly details", unpin: "Close pinned details",
    months: "Months", monthCards: "Monthly cards", back: "Back to panels",
    previousMonth: "Previous month", nextMonth: "Next month",
    firstPanel: "Go to the first panel, Run and Swim", continue: "Swipe to continue",
    language: "Language", theme: "Theme", light: "Light", dark: "Dark", system: "Follow system theme",
    intro: "Home", runSwim: "Run + Swim", run: "Run", swim: "Swim",
    listen: "Listen", read: "Read", watch: "Watch", life: "Life",
    highlights: "Highlights of the month",
    variation: year => `Change from ${year}`,
    samePeriodVariation: year => `Change from the same period in ${year}`,
    partialMonth: "Partial month",
    listeningCoverage: "Data through 2 December 2026 at 14:06 Madrid time, compared with the same period in 2025.",
    runningCoverage: "Running log through 2 December 2026, compared with the same period in 2025.",
    watchCoverage: "Data through 3 December 2026, compared with the same period in 2025. Dates come from FilmAffinity ratings or Tumblr reviews. Each film or completed season counts as one title. Viewing time for “Los Simpson” is estimated at 22 minutes per episode and spread from 1 July to 3 December, through the midpoint of season eight.",
    readingCoverage: "Goodreads through 10 November 2026, compared with the same period in 2025. Pages are spread at a steady rate between completion dates. Volumes of the same work count as one book. Undated entries are excluded.",
    readingPageTotal: (pages, change, percent) => `An estimated ${pages} (${change} · ${percent})`,
    noReadingData: "No reading data",
    summary: panel => `${panel} summary`,
    meter: (panel, year) => `${panel}, relative to other months in ${year}`,
    meterValue: (value, quintile) => `${value} · band ${quintile} of 5`,
    viewMonth: (month, year) => `View ${month} ${year}`,
    monthTitle: (month, year) => `${month} ${year}`,
    units: {
      km: ["km", "km"], min: ["min", "min"], scrobbles: ["song", "songs"],
      pages: ["page", "pages"], books: ["book", "books"], productions: ["title", "titles"]
    },
    eventLabels: {},
    summaries: {
      run: [
        "The routine stayed frequent, with shorter outings than in the earlier years of the log. Valdeza and Garabitas, both in Madrid’s Casa de Campo, were regular routes, often with Popcasting or Flor de Pasión in the background. Runs away from Madrid included the Genil in Granada, Ericeira, the Hudson in New York and Copenhagen.",
        "There were fewer runs and fewer kilometres than in the same period the previous year, with slightly longer outings and a similar pace. Discomfort was intermittent. Mileage recovered month by month after July and peaked in November. The notes from that month describe several runs that felt good."
      ],
      listen: [
        "Indie pop, singer-songwriter records and electronic music recur throughout the listening history. Their more intimate side stood out this year, with close vocals, acoustic guitar and chamber arrangements alongside danceable synth-pop. Some artists from the earliest years of the log also returned.",
        "There were fewer plays, distinct artists and discoveries. A handful of albums were played on repeat in monthly bursts, with listening picking up in early autumn. The top artists changed completely from the previous year. Grace Ives was the standout discovery, topping the artist, album and song lists."
      ],
      read: [
        "Graphic novels were central again, as they have been for much of the reading history, with returns to familiar authors such as Eisner, Delisle and Leo. Among the novels, Luisgé Martín’s La mujer de sombra stood out. Precise prose and carefully placed gaps sustain an unsettling story about desire and shifting identities.",
        "The same number of books were finished as in the equivalent period the previous year, with more pages read. Longer works accounted for more of the reading towards the end of summer, partly because of the Y: The Last Man omnibus."
      ],
      watch: [
        "Animation and family cinema were already regular features of the viewing history and set the tone again for much of the year. Amid all those franchises, “Project Hail Mary” brought humour and warmth to family science fiction.",
        "There were fewer titles than in the same period the previous year, and television took up more of the viewing from summer on with “Los Simpson”. “Altas capacidades” took a dryly funny look at class and pettiness, and “La bola negra” carried off its ambition through its staging."
      ]
    },
    notes: [
      ["January brought a drizzly run through Valdeza and a foot already making its objections known. Miki’s “industry plant” went on repeat. Anna von Hausswolff’s “Iconoclasts” found its way into the rotation too.", "“Dragman” brought some humour, and “Nuestro universo en expansión” found a way to tell a story about growing older without handing out a moral. The quiet of “Train Dreams”, with Nick Cave singing on the closing track, sat alongside the comic timing of “Uncle Buck” and “Sister Act”."],
      ["The foot gave some respite in Garabitas, and the runs grew longer. Danny L Harle’s “Cerulean” and Tyler Ballgame’s “For The First Time, Again” both had a good run.", "Enric González opened the New York trip with “Historias de Nueva York”. Eisner was already in the picture with “El cómic y el arte secuencial”, which grew out of his classes in the city. No ticket needed so far. John Candy returned in “Cool Runnings”, this time on ice and with a script that makes every scene count."],
      ["Running kept up February’s pace. Bill Callahan’s “My Days of 58” got plenty of play, and Charif Megarbane became a regular. The intimacy of Callahan’s voice chimed with a note from Bob Stanley’s “Let’s Do It” about how radio made room for softer voices.", "Eisner’s New York jumped off the page at the end of March, when a week-long trip began. In April, the Hudson would become part of the running route. On screen, the characters in “Hoppers” brought some of Pixar’s old spark back."],
      ["The first few days of April were spent in New York, with runs along the Hudson. Eisner’s “Nueva York, la vida en la gran ciudad” was finished too. The foot still made itself felt, though the year’s longest run, along the Madrid Marathon route, ended comfortably.", "Grace Ives’s “Girlfriend” led the listening, with Charif Megarbane still in rotation. In “Una fracción de segundo”, Delisle told the story of how Muybridge captured movement, and did so at quite a clip. “Arco” kept the interest in animation going with a less predictable story. The landscape and music in “Sirât” left their mark."],
      ["April’s momentum turned into the longest running streak of the year, until the ankle had its say. The next run was done with an ankle brace.", "Listening picked up with Michelle Gurevich and Lykke Li’s “The Afterparty”. Both volumes of “El día que conocí a Bin Laden” were finished. The notes singled out its account of radicalisation and imprisonment. The New York that had gone from Eisner to the Hudson came back in “In the Heights”, this time with Lin-Manuel Miranda’s songs. “Project Hail Mary” found room for an unlikely friendship, and “El encargado. Temporada 4” promised more than it delivered."],
      ["After another ankle twist, the runs grew shorter. A few days in Ericeira towards the end of June offered a change of scene without calling for long outings.", "Listening eased off from May, though The Coral’s “388” got a fair amount of play. “El mapa y el territorio” was still in progress and would be finished in July. “Little Amélie” and “Suzume” kept the animation thread going. The drawing stood out in the first and the editing in the second."],
      ["Heat and groin discomfort made this the quietest full month for running.", "The reissue of “Book of Love” brought synth-pop back into rotation. At the Teatro Real, The Divine Comedy’s songbook and Neil Hannon’s experience carried a show that fell short of what the venue offered, with uneven sound.", "“El mapa y el territorio”, started the month before, was finished. Houellebecq’s wit worked nicely with the provocation turned down a notch. “Altas capacidades” brought the bite and “Los domingos” the restraint. The choir in the latter brought Nick Cave back with “Into My Arms” after his voice closed “Train Dreams” in January. Between screenings, “Los Simpson” started from the beginning."],
      ["August opened with a couple of weeks in Copenhagen and Bornholm. The 46th birthday followed shortly after. Mileage picked up after July’s low. The groin still grumbled, though it felt better towards the end of the month. More books were finished than in any other month.", "The psychological tension of “La mujer de sombra” stood out. Alongside the pulp adventures of “Scotland” and “Amazonia”, “La estirpe fracasada” revisited the class differences of “Altas capacidades” from inside the Catalan upper class. Annika Norlin’s “Mentor” returned to rotation and Jonathan Bree’s “Don’t Call It Love” began to repeat, carrying over into September. “Los Simpson” took over from July’s screenings and went through to the third season."],
      ["The running recovery that began in August continued, with occasional complaints from the hip and lower back. Listening picked up too. Jonathan Bree stayed in rotation, joined by Roy Borland’s “La Chica del Norte”.", "August had the most finished books. September had the most pages, with “Irmina” looking at everyday complicity and “Y: The Last Man” making a decidedly unwieldy volume go by quickly. Meanwhile, Springfield was already into the fourth season of “Los Simpson”."],
      ["October kept up September’s momentum. There were more runs than in any other month, with an early warning from the adductor at Valdeza. A mid-month trip to Granada took the running shoes to the Genil. October ended with a weekend in Copenhagen.", "There was still plenty of music, from Princess Chelsea’s “Live at Studio Two” to The Avalanches’ “No Bad Memories” and Overmono’s “Pure Devotion”. After the marathon of “Y: The Last Man”, “Barrier” and “Contenta” brought the reading back to shorter distances. Santiago Lorenzo’s eye for the everyday found an echo in “La bola negra”. An interview saved on Tumblr picked out the small talk that still goes on in wartime, even in a film staged on such a scale."],
      ["After opening in Copenhagen, November capped the recovery that began in August with the year’s highest mileage and a drizzly run to Somosaguas. Listening eased off a little after a busy autumn.", "Michelle Gurevich returned to rotation and made her Madrid debut towards the end of the month at Mon Live. The guitar-and-drums setup brought out the songs closest to chanson. Matt Elliott’s “This World Is No Place for Children” got repeat plays too.", "Chanson made its way into the reading. “Corazón de sílex” takes its title from “Comment te dire adieu”, sung by Françoise Hardy. The novel portrays high society deftly and leaves little mystery in the plot. The favourite of the rewatch was season seven of “Los Simpson”, which the estimate puts finishing in November."],
      ["The running and listening logs reach only the second day of the month. There was a run through Valdeza, back on familiar ground from January, this time in fog.", "Lael Neale got the most play in that short opening stretch. The December log is still more of a prologue. By the start of the month, “Los Simpson” had reached the midpoint of season eight."]
    ]
  }
};
