const bcrypt = require('bcryptjs');
const { db, updateMovieRating, initializeDatabase } = require('../config/db');

const usersData = [
  {
    username: 'cinephile',
    email: 'cinephile@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    role: 'admin'
  },
  {
    username: 'sarah_watches',
    email: 'sarah@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'user'
  },
  {
    username: 'alex_critic',
    email: 'alex@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    role: 'user'
  },
  {
    username: 'elena_rodriguez',
    email: 'elena@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    role: 'user'
  }
];

const moviesData = [
  // Modern / Recent Releases (2020+)
  {
    title: 'Dune: Part Two',
    tagline: 'Long live the fighters.',
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family, facing a choice between love and the fate of the universe.',
    release_year: 2024,
    release_date: '2024-03-01',
    duration: 166,
    director: 'Denis Villeneuve',
    cast: 'Timothée Chalamet, Zendaya, Rebecca Ferguson, Javier Bardem, Austin Butler',
    genres: 'Sci-Fi, Adventure, Action',
    poster_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=Way9Dexny3w'
  },
  {
    title: 'Oppenheimer',
    tagline: 'The world forever changes.',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
    release_year: 2023,
    release_date: '2023-07-21',
    duration: 180,
    director: 'Christopher Nolan',
    cast: 'Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr., Florence Pugh',
    genres: 'Biography, Drama, History',
    poster_url: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=uYPbbksJxIg'
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    tagline: 'It\'s how you wear the mask that matters.',
    description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
    release_year: 2023,
    release_date: '2023-06-02',
    duration: 140,
    director: 'Joaquim Dos Santos, Kemp Powers, Justin K. Thompson',
    cast: 'Shameik Moore, Hailee Steinfeld, Oscar Isaac, Daniel Kaluuya',
    genres: 'Animation, Action, Sci-Fi',
    poster_url: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=cqGjhVJWtEg'
  },

  // 2010s Modern Classics (Previous Era)
  {
    title: 'Parasite',
    tagline: 'Act like you own the place.',
    description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    release_year: 2019,
    release_date: '2019-05-30',
    duration: 132,
    director: 'Bong Joon Ho',
    cast: 'Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong, Choi Woo-shik, Park So-dam',
    genres: 'Thriller, Drama, Comedy',
    poster_url: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=5xH0RzeSojI'
  },
  {
    title: 'Interstellar',
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.',
    release_year: 2014,
    release_date: '2014-11-07',
    duration: 169,
    director: 'Christopher Nolan',
    cast: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain, Michael Caine',
    genres: 'Sci-Fi, Adventure, Drama',
    poster_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=zSWdZVtXT7E'
  },
  {
    title: 'Whiplash',
    tagline: 'The road to greatness can take you to the edge.',
    description: 'A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student\'s potential.',
    release_year: 2014,
    release_date: '2014-10-10',
    duration: 107,
    director: 'Damien Chazelle',
    cast: 'Miles Teller, J.K. Simmons, Paul Reiser, Melissa Benoist',
    genres: 'Drama, Music',
    poster_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=7d_jQycdQGo'
  },
  {
    title: 'Inception',
    tagline: 'Your mind is the scene of the crime.',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
    release_year: 2010,
    release_date: '2010-07-16',
    duration: 148,
    director: 'Christopher Nolan',
    cast: 'Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy, Ken Watanabe',
    genres: 'Sci-Fi, Action, Thriller',
    poster_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=YoHD9XEInc0'
  },

  // 2000s Golden Era Classics (Previous Era)
  {
    title: 'The Dark Knight',
    tagline: 'Why so serious?',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    release_year: 2008,
    release_date: '2008-07-18',
    duration: 152,
    director: 'Christopher Nolan',
    cast: 'Christian Bale, Heath Ledger, Aaron Eckhart, Michael Caine, Maggie Gyllenhaal',
    genres: 'Action, Crime, Drama',
    poster_url: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=EXeTwQWrcwY'
  },
  {
    title: 'The Lord of the Rings: The Fellowship of the Ring',
    tagline: 'One ring to rule them all.',
    description: 'A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.',
    release_year: 2001,
    release_date: '2001-12-19',
    duration: 178,
    director: 'Peter Jackson',
    cast: 'Elijah Wood, Ian McKellen, Viggo Mortensen, Orlando Bloom, Sean Astin',
    genres: 'Adventure, Fantasy, Action',
    poster_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=V75dMMIW2B4'
  },
  {
    title: 'Spirited Away',
    tagline: 'Nothing that happens is ever forgotten, even if you can\'t remember it.',
    description: 'During her family\'s move to the suburbs, a 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.',
    release_year: 2001,
    release_date: '2001-07-20',
    duration: 125,
    director: 'Hayao Miyazaki',
    cast: 'Rumi Hiiragi, Miyu Irino, Mari Natsuki, Takashi Naito',
    genres: 'Animation, Adventure, Fantasy',
    poster_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=ByXuk9QqQkk'
  },
  {
    title: 'Gladiator',
    tagline: 'A hero will rise.',
    description: 'A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.',
    release_year: 2000,
    release_date: '2000-05-05',
    duration: 155,
    director: 'Ridley Scott',
    cast: 'Russell Crowe, Joaquin Phoenix, Connie Nielsen, Oliver Reed',
    genres: 'Action, Adventure, Drama',
    poster_url: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=owK1qxDselE'
  },

  // 1990s Revolution & Masterpieces (Previous Era)
  {
    title: 'The Matrix',
    tagline: 'Welcome to the Real World.',
    description: 'When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.',
    release_year: 1999,
    release_date: '1999-03-31',
    duration: 136,
    director: 'Lana Wachowski, Lilly Wachowski',
    cast: 'Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss, Hugo Weaving',
    genres: 'Sci-Fi, Action',
    poster_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=vKQi3bBA1y8'
  },
  {
    title: 'Fight Club',
    tagline: 'Mischief. Mayhem. Soap.',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    release_year: 1999,
    release_date: '1999-10-15',
    duration: 139,
    director: 'David Fincher',
    cast: 'Brad Pitt, Edward Norton, Helena Bonham Carter, Meat Loaf',
    genres: 'Drama, Thriller',
    poster_url: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=qtRKdV9EIJU'
  },
  {
    title: 'Titanic',
    tagline: 'Nothing on Earth could come between them.',
    description: 'A seventeen-year-old aristocrat falls in love with a kind but poor artist aboard the luxurious, ill-fated R.M.S. Titanic.',
    release_year: 1997,
    release_date: '1997-12-19',
    duration: 195,
    director: 'James Cameron',
    cast: 'Leonardo DiCaprio, Kate Winslet, Billy Zane, Kathy Bates, Bill Paxton',
    genres: 'Drama, Romance',
    poster_url: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=2e-eXJ6HgkQ'
  },
  {
    title: 'The Shawshank Redemption',
    tagline: 'Fear can hold you prisoner. Hope can set you free.',
    description: 'Over the course of several years, two convicts form a friendship, seeking consolation and, eventually, redemption through basic compassion.',
    release_year: 1994,
    release_date: '1994-09-23',
    duration: 142,
    director: 'Frank Darabont',
    cast: 'Tim Robbins, Morgan Freeman, Bob Gunton, William Sadler',
    genres: 'Drama',
    poster_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=PLl99DlL6b4'
  },
  {
    title: 'Pulp Fiction',
    tagline: 'Just because you are a character doesn\'t mean you have character.',
    description: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    release_year: 1994,
    release_date: '1994-10-14',
    duration: 154,
    director: 'Quentin Tarantino',
    cast: 'John Travolta, Uma Thurman, Samuel L. Jackson, Bruce Willis',
    genres: 'Crime, Drama',
    poster_url: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=s7EdQ4FqbhY'
  },
  {
    title: 'Forrest Gump',
    tagline: 'The world will never be the same once you\'ve seen it through the eyes of Forrest Gump.',
    description: 'The history of the United States from the 1950s to the \'70s unfolds from the perspective of an Alabama man with an IQ of 75, who yearns to be reunited with his childhood sweetheart.',
    release_year: 1994,
    release_date: '1994-07-06',
    duration: 142,
    director: 'Robert Zemeckis',
    cast: 'Tom Hanks, Robin Wright, Gary Sinise, Sally Field',
    genres: 'Drama, Romance',
    poster_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=bLvqoHBptjg'
  },
  {
    title: 'Jurassic Park',
    tagline: 'An adventure 65 million years in the making.',
    description: 'A pragmatic paleontologist touring an almost complete theme park on an island in Central America is tasked with protecting a couple of kids after a power failure causes the park\'s cloned dinosaurs to run loose.',
    release_year: 1993,
    release_date: '1993-06-11',
    duration: 127,
    director: 'Steven Spielberg',
    cast: 'Sam Neill, Laura Dern, Jeff Goldblum, Richard Attenborough',
    genres: 'Sci-Fi, Adventure, Action',
    poster_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=lc0UehYemQA'
  },
  {
    title: 'Goodfellas',
    tagline: 'Three Decades of Life in the Mafia.',
    description: 'The story of Henry Hill and his life in the mafia, covering his relationship with his wife Karen and his mob partners Jimmy Conway and Tommy DeVito.',
    release_year: 1990,
    release_date: '1990-09-19',
    duration: 145,
    director: 'Martin Scorsese',
    cast: 'Robert De Niro, Ray Liotta, Joe Pesci, Lorraine Bracco',
    genres: 'Crime, Drama, Biography',
    poster_url: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=qo5jJpHtTX8'
  },

  // Vintage Classics (Pre-90s)
  {
    title: 'The Godfather',
    tagline: 'An offer you can\'t refuse.',
    description: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
    release_year: 1972,
    release_date: '1972-03-24',
    duration: 175,
    director: 'Francis Ford Coppola',
    cast: 'Marlon Brando, Al Pacino, James Caan, Robert Duvall, Diane Keaton',
    genres: 'Crime, Drama',
    poster_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=sY1S34973zA'
  },

  // 2025–2026 Releases & Upcoming
  {
    title: 'Sinners',
    tagline: 'Dance with the devil.',
    description: 'Trying to leave their troubled lives behind, twin brothers return to their Mississippi hometown to start again, only to discover an even greater evil waiting to welcome them back.',
    release_year: 2025,
    release_date: '2025-04-18',
    duration: 137,
    director: 'Ryan Coogler',
    cast: 'Michael B. Jordan, Hailee Steinfeld, Miles Caton, Jack O\'Connell, Delroy Lindo',
    genres: 'Horror, Drama, Music',
    poster_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=bKGxHflevuk'
  },
  {
    title: 'Mission: Impossible – The Final Reckoning',
    tagline: 'Our lives are the sum of our choices.',
    description: 'Ethan Hunt and his IMF team race against time across land, sea, and sky to stop the rogue AI known as the Entity from triggering global catastrophe.',
    release_year: 2025,
    release_date: '2025-05-23',
    duration: 169,
    director: 'Christopher McQuarrie',
    cast: 'Tom Cruise, Hayley Atwell, Ving Rhames, Simon Pegg, Angela Bassett',
    genres: 'Action, Thriller, Adventure',
    poster_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=fsQgc9pCyDU'
  },
  {
    title: 'Superman',
    tagline: 'Look up.',
    description: 'Clark Kent reconciles his Kryptonian heritage with his human upbringing as a Daily Planet reporter while confronting Lex Luthor’s schemes in a world that questions old-fashioned kindness.',
    release_year: 2025,
    release_date: '2025-07-11',
    duration: 129,
    director: 'James Gunn',
    cast: 'David Corenswet, Rachel Brosnahan, Nicholas Hoult, Edi Gathegi, Nathan Fillion',
    genres: 'Action, Adventure, Sci-Fi',
    poster_url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=uhUht6vAsMY'
  },
  {
    title: 'One Battle After Another',
    tagline: 'Some fights never end.',
    description: 'When their former nemesis resurfaces after sixteen years, a band of ex-revolutionaries reunites to rescue one of their own daughters across a volatile desert borderland.',
    release_year: 2025,
    release_date: '2025-09-26',
    duration: 162,
    director: 'Paul Thomas Anderson',
    cast: 'Leonardo DiCaprio, Sean Penn, Benicio del Toro, Regina Hall, Teyana Taylor',
    genres: 'Action, Thriller, Drama',
    poster_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=feOQFKv2Lw4'
  },
  {
    title: 'Project Hail Mary',
    tagline: 'Save the sun. Save us all.',
    description: 'Science teacher Ryland Grace wakes up alone on a spacecraft light-years from Earth with fragmented memories and must piece together his mission—and forge an unlikely alien alliance—to save humanity from a dying sun.',
    release_year: 2026,
    release_date: '2026-03-20',
    duration: 156,
    director: 'Phil Lord, Christopher Miller',
    cast: 'Ryan Gosling, Sandra Hüller, James Ortiz, Lionel Boyce',
    genres: 'Sci-Fi, Adventure, Drama',
    poster_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=m08TxIsFbtU'
  },
  {
    title: 'The Odyssey',
    tagline: 'Defy the gods. Return home.',
    description: 'Following the fall of Troy, Greek hero Odysseus braves sirens, monsters, and the wrath of Poseidon on a perilous ten-year sea voyage back to Ithaca and his wife Penelope.',
    release_year: 2026,
    release_date: '2026-07-17',
    duration: 172,
    director: 'Christopher Nolan',
    cast: 'Matt Damon, Tom Holland, Anne Hathaway, Robert Pattinson, Zendaya',
    genres: 'Adventure, Action, Drama',
    poster_url: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=Mzw2ttJD2qQ'
  },
  {
    title: 'Dune: Part Three',
    tagline: 'Every empire casts a shadow.',
    description: 'Years after ascending the Golden Lion Throne, Emperor Paul Atreides confronts escalating galactic jihad, political conspiracies on Arrakis, and the prophetic burden of Dune Messiah.',
    release_year: 2026,
    release_date: '2026-12-18',
    duration: 150,
    director: 'Denis Villeneuve',
    cast: 'Timothée Chalamet, Zendaya, Florence Pugh, Anya Taylor-Joy, Jason Momoa',
    genres: 'Sci-Fi, Adventure, Drama',
    poster_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=Way9Dexny3w'
  },
  {
    title: 'Avengers: Doomsday',
    tagline: 'Doom arrives.',
    description: 'As the multiverse fractures across colliding timelines, Earth’s mightiest heroes and new alliances must unite against Doctor Victor von Doom before all reality collapses.',
    release_year: 2026,
    release_date: '2026-12-18',
    duration: 150,
    director: 'Anthony Russo, Joe Russo',
    cast: 'Robert Downey Jr., Pedro Pascal, Vanessa Kirby, Joseph Quinn, Chris Hemsworth',
    genres: 'Action, Sci-Fi, Adventure',
    poster_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=TcMBFSGVi1c'
  },
  {
    title: 'Michael',
    tagline: 'The story behind the music.',
    description: 'An intimate cinematic portrait tracing the life, groundbreaking choreography, and global musical legacy of Michael Jackson from the Jackson 5 years to solo superstardom.',
    release_year: 2026,
    release_date: '2026-04-24',
    duration: 127,
    director: 'Antoine Fuqua',
    cast: 'Jaafar Jackson, Juliano Valdi, Nia Long, Laura Harrier, Miles Teller, Colman Domingo',
    genres: 'Biography, Drama, Music',
    poster_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=5r44k4vX7sI'
  },
  {
    title: 'Star Wars: The Mandalorian and Grogu',
    tagline: 'A new quest across the Outer Rim.',
    description: 'Mandalorian bounty hunter Din Djarin and his Force-sensitive apprentice Grogu embark on a high-stakes New Republic mission against lingering Imperial warlords across the galaxy.',
    release_year: 2026,
    release_date: '2026-05-22',
    duration: 132,
    director: 'Jon Favreau',
    cast: 'Pedro Pascal, Jeremy Allen White, Sigourney Weaver, Jonny Coyne',
    genres: 'Sci-Fi, Adventure, Action',
    poster_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=aOC8E8z_ifw'
  },
  {
    title: 'Toy Story 5',
    tagline: 'Playtime meets the screen age.',
    description: 'Woody, Buzz Lightyear, Jessie, and the gang face their biggest challenge yet when a sleek high-tech smart tablet captures Bonnie’s attention, testing what playtime means in the digital era.',
    release_year: 2026,
    release_date: '2026-06-19',
    duration: 102,
    director: 'Andrew Stanton, Kenna Harris',
    cast: 'Tom Hanks, Tim Allen, Joan Cusack, Greta Lee, Conan O\'Brien',
    genres: 'Animation, Adventure, Comedy',
    poster_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=vC7C6t2lD6Q'
  },
  {
    title: 'Spider-Man: Brand New Day',
    tagline: 'Every shadow in New York knows his mask, not his name.',
    description: 'Now completely anonymous after the world forgot Peter Parker, Spider-Man navigates gritty street-level threats across Manhattan alongside new allies and volatile vigilantes.',
    release_year: 2026,
    release_date: '2026-07-31',
    duration: 145,
    director: 'Destin Daniel Cretton',
    cast: 'Tom Holland, Zendaya, Sadie Sink, Jacob Batalon, Jon Bernthal, Florence Pugh, Mark Ruffalo',
    genres: 'Action, Adventure, Sci-Fi',
    poster_url: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80',
    backdrop_url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    trailer_url: 'https://www.youtube.com/watch?v=JfVOs4VSpmA'
  }
];

const sampleReviews = [
  {
    movieIndex: 0, // Dune Part Two
    userIndex: 2,
    rating: 5,
    title: 'A monumental sci-fi epic for the ages',
    content: 'Denis Villeneuve delivers our generation’s Lord of the Rings. The sound design rattles your teeth, the cinematography by Greig Fraser is divine, and Austin Butler is downright chilling.',
    spoilers: 0,
    likes: 27,
    created_at: '2024-03-05 12:00:00'
  },
  {
    movieIndex: 0, // Dune Part Two
    userIndex: 1,
    rating: 4.5,
    title: 'Visually seismic and deeply tragic',
    content: 'Villeneuve expands Arrakis into a thunderous operatic spectacle. The monochrome Giedi Prime arena sequence is pure big-screen perfection.',
    spoilers: 0,
    likes: 19,
    created_at: '2024-03-18 19:30:00'
  },
  {
    movieIndex: 1, // Oppenheimer
    userIndex: 3,
    rating: 5,
    title: 'Haunting, visceral, and a masterclass in tension',
    content: 'Cillian Murphy’s piercing gaze conveys decades of internal torment. The Trinity test sequence is sheer cinematic wizardry without a single drop of CGI.',
    spoilers: 0,
    likes: 35,
    created_at: '2023-07-26 14:20:00'
  },
  {
    movieIndex: 1, // Oppenheimer
    userIndex: 0,
    rating: 4.8,
    title: 'Relentless biographical drama driven by thunderous sound',
    content: 'Nolan turns courtroom transcripts and physics equations into a ticking-clock thriller. Robert Downey Jr. delivers a career-best supporting turn.',
    spoilers: 0,
    likes: 24,
    created_at: '2023-08-10 20:00:00'
  },
  {
    movieIndex: 2, // Across the Spider-Verse
    userIndex: 1,
    rating: 4.5,
    title: 'Every frame is a canvas of breathtaking art',
    content: 'The blending of watercolor aesthetics for Gwen\'s world and the gritty India/Mumbattan look is astonishing. It sets an impossibly high bar for animation storytelling.',
    spoilers: 0,
    likes: 22,
    created_at: '2023-06-06 16:45:00'
  },
  {
    movieIndex: 2, // Across the Spider-Verse
    userIndex: 2,
    rating: 5,
    title: 'Ambitious multiverse sequel with pure kinetic heart',
    content: 'Gwen Stacy’s opening arc and Daniel Pemberton’s experimental score elevate animated superhero storytelling to museum-worthy heights.',
    spoilers: 0,
    likes: 29,
    created_at: '2023-06-19 21:10:00'
  },
  {
    movieIndex: 3, // Parasite
    userIndex: 3,
    rating: 5,
    title: 'A razor-sharp satire that transforms seamlessly into a thriller',
    content: 'Bong Joon Ho crafted an airtight script with unforgettable production design. The way the architecture reflects the socio-economic division is genius. The mid-movie shift will leave your jaw on the floor.',
    spoilers: 0,
    likes: 31,
    created_at: '2019-06-14 15:00:00'
  },
  {
    movieIndex: 3, // Parasite
    userIndex: 0,
    rating: 4.8,
    title: 'Architectural storytelling and blistering social tension',
    content: 'Every stair, window, and basement frame reinforces Bong Joon Ho’s biting class allegory without ever slowing the pulse.',
    spoilers: 0,
    likes: 23,
    created_at: '2019-10-18 19:15:00'
  },
  {
    movieIndex: 4, // Interstellar
    userIndex: 0,
    rating: 5,
    title: 'Emotional, cosmic, and profoundly moving',
    content: 'The docking scene with Zimmer’s organ score "No Time for Caution" is one of the most heart-stopping sequences ever put to film. It combines theoretical physics with the raw human condition.',
    spoilers: 0,
    likes: 38,
    created_at: '2014-11-12 15:30:00'
  },
  {
    movieIndex: 4, // Interstellar
    userIndex: 3,
    rating: 4.8,
    title: 'Relativity and parental grief woven across black holes',
    content: 'Hoyte van Hoytema’s 70mm space sequences and Anne Hathaway’s quiet speeches give Interstellar an immortal soul.',
    spoilers: 0,
    likes: 26,
    created_at: '2014-11-28 20:40:00'
  },
  {
    movieIndex: 5, // Whiplash
    userIndex: 0,
    rating: 5,
    title: 'Exhausting, electrifying, and utterly relentless',
    content: 'Miles Teller and J.K. Simmons produce pure lightning. The final 10 minutes (Caravan solo) is one of the greatest climaxes in modern cinema. Not quite my tempo!',
    spoilers: 0,
    likes: 40,
    created_at: '2014-10-15 17:00:00'
  },
  {
    movieIndex: 5, // Whiplash
    userIndex: 2,
    rating: 4.6,
    title: 'Edited like a drum solo from the first snare hit',
    content: 'J.K. Simmons turns psychological intimidation into pure screen electricity while Miles Teller leaves blood on the cymbals.',
    spoilers: 0,
    likes: 28,
    created_at: '2014-10-29 21:05:00'
  },
  {
    movieIndex: 6, // Inception
    userIndex: 0,
    rating: 5,
    title: 'A towering cinematic triumph that demands repeat viewings',
    content: 'Christopher Nolan orchestrates a breathtaking symphony of narrative layers, mind-bending visual effects, and emotional weight. Hans Zimmer’s iconic score gives every scene an impossible level of tension and grandeur.',
    spoilers: 0,
    likes: 24,
    created_at: '2010-07-20 18:10:00'
  },
  {
    movieIndex: 6, // Inception
    userIndex: 1,
    rating: 4.6,
    title: 'Rotating hallway choreography meets tragic noir intimacy',
    content: 'Joseph Gordon-Levitt’s zero-gravity fight remains a practical effects marvel, anchored by Marion Cotillard’s haunting shadow over Cobb.',
    spoilers: 0,
    likes: 18,
    created_at: '2010-08-03 20:25:00'
  },
  {
    movieIndex: 7, // The Dark Knight
    userIndex: 2,
    rating: 5,
    title: 'Heath Ledger redefined the superhero genre forever',
    content: 'Heath Ledger’s Joker is an electric, terrifying presence from his very first frame. The philosophical tug-of-war between chaos and order elevates this beyond standard action cinema into a modern tragedy.',
    spoilers: 0,
    likes: 45,
    created_at: '2008-07-22 18:45:00'
  },
  {
    movieIndex: 7, // The Dark Knight
    userIndex: 0,
    rating: 4.8,
    title: 'Relentless crime saga anchored by IMAX scale and moral weight',
    content: 'From the opening bank heist to Harvey Dent’s tragedy, Nolan crafts a taut Michael Mann-style crime epic that never lets go.',
    spoilers: 0,
    likes: 33,
    created_at: '2008-08-05 22:15:00'
  },
  {
    movieIndex: 8, // The Lord of the Rings
    userIndex: 1,
    rating: 5,
    title: 'The gold standard of epic fantasy filmmaking',
    content: 'Howard Shore’s Shire theme brings an instant wave of emotion. Peter Jackson created an immersive fantasy world with practical effects and breathtaking landscapes that still hold up flawlessly today.',
    spoilers: 0,
    likes: 42,
    created_at: '2001-12-23 17:30:00'
  },
  {
    movieIndex: 8, // The Lord of the Rings
    userIndex: 0,
    rating: 4.8,
    title: 'Breathtaking world-building anchored by tactile craft',
    content: 'From Bag End to Moria, Howard Shore’s melodies and New Zealand’s vistas forge an unforgettable mythic quest.',
    spoilers: 0,
    likes: 29,
    created_at: '2002-01-05 19:00:00'
  },
  {
    movieIndex: 9, // Spirited Away
    userIndex: 1,
    rating: 5,
    title: 'Hand-drawn wonder brimming with heart and quiet awe',
    content: 'Miyazaki and Joe Hisaishi conjure a bathhouse realm where every spirit feels alive and Chihiro’s quiet courage shines.',
    spoilers: 0,
    likes: 37,
    created_at: '2001-07-28 16:00:00'
  },
  {
    movieIndex: 9, // Spirited Away
    userIndex: 3,
    rating: 4.8,
    title: 'Timeless coming-of-age folklore in animation',
    content: 'The ocean train sequence alone captures nostalgia, wonder, and bittersweet growing up better than almost any film ever made.',
    spoilers: 0,
    likes: 25,
    created_at: '2001-08-14 19:20:00'
  },
  {
    movieIndex: 10, // Gladiator
    userIndex: 2,
    rating: 5,
    title: 'Arena spectacle with mythic fury and tragic soul',
    content: 'Russell Crowe commands every colosseum battle while Hans Zimmer and Lisa Gerrard give Maximus’s vengeance timeless weight.',
    spoilers: 0,
    likes: 34,
    created_at: '2000-05-12 19:00:00'
  },
  {
    movieIndex: 10, // Gladiator
    userIndex: 0,
    rating: 4.6,
    title: 'Classic sword-and-sandal epic forged with grit',
    content: 'Joaquin Phoenix’s scheming Commodus provides a chilling foil to Maximus’s honor and restraint.',
    spoilers: 0,
    likes: 21,
    created_at: '2000-06-03 15:40:00'
  },
  {
    movieIndex: 11, // The Matrix
    userIndex: 0,
    rating: 5,
    title: 'Revolutionized action cinema and sci-fi philosophy',
    content: 'Bullet time, leather trench coats, and questions about simulated reality that still resonate today. Keanu Reeves was born to play Neo.',
    spoilers: 0,
    likes: 39,
    created_at: '1999-04-04 10:15:00'
  },
  {
    movieIndex: 11, // The Matrix
    userIndex: 2,
    rating: 4.8,
    title: 'Cyberpunk kineticism that still looks decades ahead',
    content: 'From the lobby shootout to Morpheus’s red pill speech, every frame exudes razor-sharp style and mythic conviction.',
    spoilers: 0,
    likes: 28,
    created_at: '1999-04-21 19:00:00'
  },
  {
    movieIndex: 12, // Fight Club
    userIndex: 2,
    rating: 5,
    title: 'Razor-sharp satire dressed in bruised leather',
    content: 'David Fincher’s feverish pacing and Edward Norton’s dry voiceover deliver one of the most audacious late-90s portraits of alienation.',
    spoilers: 0,
    likes: 32,
    created_at: '1999-10-20 22:00:00'
  },
  {
    movieIndex: 12, // Fight Club
    userIndex: 3,
    rating: 4.6,
    title: 'Wickedly dark, impeccably edited, and endlessly quotable',
    content: 'The Dust Brothers’ pounding score and Brad Pitt’s electric charisma reward every second viewing after the twist lands.',
    spoilers: 0,
    likes: 24,
    created_at: '1999-11-08 18:15:00'
  },
  {
    movieIndex: 13, // Titanic
    userIndex: 1,
    rating: 5,
    title: 'Unforgettable romance wrapped in monumental disaster spectacle',
    content: 'James Cameron builds breathtaking scale around Kate Winslet and Leonardo DiCaprio’s effortless chemistry and James Horner’s haunting strings.',
    spoilers: 0,
    likes: 41,
    created_at: '1997-12-26 15:10:00'
  },
  {
    movieIndex: 13, // Titanic
    userIndex: 3,
    rating: 4.6,
    title: 'Relentless second-half tension with classic Hollywood heart',
    content: 'Once the iceberg hits, the pacing and miniature effects create palpable dread alongside bittersweet sacrifice.',
    spoilers: 0,
    likes: 29,
    created_at: '1998-01-12 20:00:00'
  },
  {
    movieIndex: 14, // The Shawshank Redemption
    userIndex: 3,
    rating: 5,
    title: 'The ultimate tale of patience, friendship, and hope',
    content: 'Morgan Freeman’s narration and Tim Robbins’ quiet resilience make this one of the most heartwarming and uplifting cinema experiences ever created.',
    spoilers: 0,
    likes: 50,
    created_at: '1994-10-02 18:00:00'
  },
  {
    movieIndex: 14, // The Shawshank Redemption
    userIndex: 0,
    rating: 5,
    title: 'Roger Deakins’ amber glow meets Frank Darabont’s tender patience',
    content: 'Few endings in cinema history feel as deeply earned as Red walking along Zihuatanejo’s shore.',
    spoilers: 0,
    likes: 44,
    created_at: '1994-10-25 14:40:00'
  },
  {
    movieIndex: 15, // Pulp Fiction
    userIndex: 2,
    rating: 5,
    title: 'Nonlinear storytelling at its sharpest and coolest',
    content: 'Quentin Tarantino scrambles time into pure adrenaline, pairing Samuel L. Jackson’s Ezekiel monologue with unforgettable surf-rock needle drops.',
    spoilers: 0,
    likes: 36,
    created_at: '1994-10-21 20:15:00'
  },
  {
    movieIndex: 15, // Pulp Fiction
    userIndex: 0,
    rating: 4.6,
    title: 'Dialogue that crackles like live wire across every vignette',
    content: 'Uma Thurman, John Travolta, and Bruce Willis glide through razor-witted set pieces that reinvented 90s independent cinema.',
    spoilers: 0,
    likes: 27,
    created_at: '1994-11-11 19:00:00'
  },
  {
    movieIndex: 16, // Forrest Gump
    userIndex: 1,
    rating: 5,
    title: 'Bittersweet Americana brimming with warmth and quiet grace',
    content: 'Tom Hanks makes every historical detour deeply personal while Gary Sinise’s Lieutenant Dan provides an aching emotional core.',
    spoilers: 0,
    likes: 34,
    created_at: '1994-07-12 17:20:00'
  },
  {
    movieIndex: 16, // Forrest Gump
    userIndex: 3,
    rating: 4.6,
    title: 'Silvestri’s feather motif lifts decades of memory into magic',
    content: 'A sweeping journey across music, heartbreak, and perseverance anchored by earnest performances.',
    spoilers: 0,
    likes: 22,
    created_at: '1994-08-01 19:45:00'
  },
  {
    movieIndex: 17, // Jurassic Park
    userIndex: 0,
    rating: 5,
    title: 'Awe-inspiring blockbuster magic that still breathes',
    content: 'Spielberg’s marriage of Stan Winston animatronics and ILM dinosaurs makes the first Brachiosaurus reveal and T-Rex rainstorm sequence untouchable.',
    spoilers: 0,
    likes: 43,
    created_at: '1993-06-15 16:30:00'
  },
  {
    movieIndex: 17, // Jurassic Park
    userIndex: 2,
    rating: 4.8,
    title: 'Jeff Goldblum’s chaos theory meets surgical suspense',
    content: 'Every set piece builds from pure wonder to taut kitchen-cupboard survival horror without losing its sense of scientific curiosity.',
    spoilers: 0,
    likes: 30,
    created_at: '1993-07-04 20:10:00'
  },
  {
    movieIndex: 18, // Goodfellas
    userIndex: 2,
    rating: 5,
    title: 'Propulsive Scorsese masterpiece fueled by pure dread',
    content: 'From the Copacabana tracking shot to Ray Liotta’s manic third-act paranoia, Scorsese turns mob allure into a breathless cautionary fever dream.',
    spoilers: 0,
    likes: 38,
    created_at: '1990-09-25 21:00:00'
  },
  {
    movieIndex: 18, // Goodfellas
    userIndex: 0,
    rating: 4.8,
    title: 'Joe Pesci and Lorraine Bracco anchor a dazzling ensemble',
    content: 'Needle-sharp editing by Thelma Schoonmaker makes three decades fly past in a flash.',
    spoilers: 0,
    likes: 27,
    created_at: '1990-10-12 18:30:00'
  },
  {
    movieIndex: 19, // The Godfather
    userIndex: 2,
    rating: 5,
    title: 'The undisputed benchmark of dramatic storytelling',
    content: 'Marlon Brando and Al Pacino deliver career-defining performances. Nino Rota’s haunting score and Gordon Willis’ shadowed cinematography are pure cinema royalty.',
    spoilers: 0,
    likes: 48,
    created_at: '1972-03-30 14:00:00'
  },
  {
    movieIndex: 19, // The Godfather
    userIndex: 1,
    rating: 5,
    title: 'Operatic family tragedy bathed in chiaroscuro shadow',
    content: 'Every gesture from Brando and Al Pacino’s chilling transformation in the final baptism montage earns its place in film history.',
    spoilers: 0,
    likes: 35,
    created_at: '1972-04-14 19:30:00'
  },
  {
    movieIndex: 20, // Sinners
    userIndex: 2,
    rating: 5,
    title: 'Blues, blood, and Southern Gothic soul on fire',
    content: 'Ryan Coogler turns 1932 Mississippi into a pulsing musical-horror fever dream anchored by Michael B. Jordan’s magnetic dual performance.',
    spoilers: 0,
    likes: 31,
    created_at: '2025-04-22 20:15:00'
  },
  {
    movieIndex: 20, // Sinners
    userIndex: 1,
    rating: 4.8,
    title: 'An unforgettable juke-joint centerpiece for the ages',
    content: 'Ludwig Göransson’s blues guitar score weaves past and future together in one of the wildest theater experiences of 2025.',
    spoilers: 0,
    likes: 24,
    created_at: '2025-05-03 18:40:00'
  },
  {
    movieIndex: 21, // Mission: Impossible – The Final Reckoning
    userIndex: 0,
    rating: 4.8,
    title: 'Death-defying practical stuntwork on an operatic scale',
    content: 'Tom Cruise’s submarine plunge and biplane finale push big-screen tension past every conceivable limit.',
    spoilers: 0,
    likes: 29,
    created_at: '2025-05-26 19:00:00'
  },
  {
    movieIndex: 21, // Mission: Impossible – The Final Reckoning
    userIndex: 3,
    rating: 4.4,
    title: 'A fittingly tense farewell to Ethan Hunt and the IMF',
    content: 'While dense with franchise mythology, the sheer physicality of McQuarrie’s set pieces keeps every minute gripping.',
    spoilers: 0,
    likes: 18,
    created_at: '2025-06-08 21:15:00'
  },
  {
    movieIndex: 22, // Superman
    userIndex: 1,
    rating: 4.8,
    title: 'Luminous warmth, comic-book joy, and heartfelt sincerity',
    content: 'David Corenswet embodies earnest kindness from his first flight while Rachel Brosnahan’s sharp Lois Lane keeps Metropolis grounded and alive.',
    spoilers: 0,
    likes: 33,
    created_at: '2025-07-14 17:30:00'
  },
  {
    movieIndex: 22, // Superman
    userIndex: 2,
    rating: 4.4,
    title: 'James Gunn restores optimism and color to the big blue boy scout',
    content: 'Nicholas Hoult’s venomous Lex Luthor gives the bright, fast-moving reboot real dramatic bite.',
    spoilers: 0,
    likes: 22,
    created_at: '2025-07-29 20:00:00'
  },
  {
    movieIndex: 23, // One Battle After Another
    userIndex: 2,
    rating: 5,
    title: 'Propulsive political thriller with PTA’s signature eccentric pulse',
    content: 'Leonardo DiCaprio and Sean Penn lock horns in a kinetic, darkly funny American odyssey propelled by Jonny Greenwood’s restless score.',
    spoilers: 0,
    likes: 34,
    created_at: '2025-09-30 21:00:00'
  },
  {
    movieIndex: 23, // One Battle After Another
    userIndex: 0,
    rating: 4.8,
    title: 'VistaVision scale meets razor-sharp ensemble chemistry',
    content: 'Benicio del Toro and Regina Hall bring fierce humanity to every desert chase and backroom confrontation.',
    spoilers: 0,
    likes: 25,
    created_at: '2025-10-14 19:20:00'
  },
  {
    movieIndex: 24, // Project Hail Mary
    userIndex: 0,
    rating: 5,
    title: 'Heartfelt cosmic friendship anchored by Ryan Gosling',
    content: 'Lord and Miller balance clever orbital problem-solving with genuine warmth as Ryland Grace’s first contact with Rocky steals every scene.',
    spoilers: 0,
    likes: 37,
    created_at: '2026-03-24 19:30:00'
  },
  {
    movieIndex: 24, // Project Hail Mary
    userIndex: 1,
    rating: 4.8,
    title: 'Joyful hard sci-fi that turns survival science into pure spectacle',
    content: 'Greig Fraser’s deep-space cinematography and Sandra Hüller’s sharp flashbacks make two-and-a-half hours fly by.',
    spoilers: 0,
    likes: 28,
    created_at: '2026-04-06 18:10:00'
  },
  {
    movieIndex: 25, // The Odyssey
    userIndex: 2,
    rating: 5,
    title: 'Mythic IMAX odyssey forged in Mediterranean salt and steel',
    content: 'Christopher Nolan shoots Homer’s epic with towering practical ships, weathered storms, and Matt Damon’s haunted resolve.',
    spoilers: 0,
    likes: 39,
    created_at: '2026-07-21 20:30:00'
  },
  {
    movieIndex: 25, // The Odyssey
    userIndex: 3,
    rating: 4.8,
    title: 'Anne Hathaway and Tom Holland give legend a fierce beating heart',
    content: 'Between Penelope’s quiet defiance in Ithaca and the Cyclops cavern tension, Nolan balances thunder with yearning.',
    spoilers: 0,
    likes: 27,
    created_at: '2026-08-02 18:15:00'
  },
  {
    movieIndex: 26, // Dune: Part Three
    userIndex: 2,
    rating: 4.5,
    title: 'Linus Sandgren’s desert lenses and Zimmer’s score cast a tragic spell',
    content: 'Timothée Chalamet and Anya Taylor-Joy bring chilly prophetic weight to Emperor Paul’s final reckoning on Arrakis.',
    spoilers: 0,
    likes: 32,
    created_at: '2026-12-19 20:15:00'
  },
  {
    movieIndex: 26, // Dune: Part Three
    userIndex: 1,
    rating: 4.3,
    title: 'Visually operatic, even when Dune Messiah’s political leaps move fast',
    content: 'At 150 minutes, the shortest entry packs dense palace intrigue while preserving the trilogy’s hypnotic sensory scale.',
    spoilers: 0,
    likes: 21,
    created_at: '2026-12-22 18:40:00'
  },
  {
    movieIndex: 27, // Avengers: Doomsday
    userIndex: 0,
    rating: 3.5,
    title: 'Spectacular multiverse collisions powered by Robert Downey Jr.’s Doom',
    content: 'The early Fox X-Men and Fantastic Four crossovers deliver genuine theater jolts, anchored by Downey’s theatrical villainy.',
    spoilers: 0,
    likes: 26,
    created_at: '2026-12-19 22:00:00'
  },
  {
    movieIndex: 27, // Avengers: Doomsday
    userIndex: 3,
    rating: 2.5,
    title: 'Crowded nostalgia leaves too many heroes fighting for scraps of plot',
    content: 'Despite strong opening momentum, exposition-heavy multiverse jumps bury cohesive character arcs across its 150-minute runtime.',
    spoilers: 0,
    likes: 19,
    created_at: '2026-12-23 19:10:00'
  },
  {
    movieIndex: 28, // Michael
    userIndex: 1,
    rating: 4.2,
    title: 'Electric concert choreography anchors a glossy musical biopic',
    content: 'Jaafar Jackson captures iconic stage poise and vocal cadence, while Colman Domingo commands every scene as Joe Jackson.',
    spoilers: 0,
    likes: 24,
    created_at: '2026-04-28 19:45:00'
  },
  {
    movieIndex: 28, // Michael
    userIndex: 3,
    rating: 3.8,
    title: 'Soaring Motown and Thriller soundscapes outshine safe framing',
    content: 'The musical recreations dazzle in surround sound, even when the biographical script smooths over sharper tensions.',
    spoilers: 0,
    likes: 17,
    created_at: '2026-05-10 17:30:00'
  },
  {
    movieIndex: 29, // The Mandalorian and Grogu
    userIndex: 0,
    rating: 4.2,
    title: 'Old-school Star Wars pulp adventure back on the big screen',
    content: 'Pedro Pascal and Grogu shine in breezy practical-creature dogfights, buoyed by Ludwig Göransson’s rousing big-screen brass.',
    spoilers: 0,
    likes: 28,
    created_at: '2026-05-25 18:30:00'
  },
  {
    movieIndex: 29, // The Mandalorian and Grogu
    userIndex: 2,
    rating: 3.8,
    title: 'Warm father-and-foundling charm carries a brisk galactic mission',
    content: 'While the stakes feel modestly scaled, Sigourney Weaver and crisp pacing deliver a crowd-pleasing theatrical ride.',
    spoilers: 0,
    likes: 20,
    created_at: '2026-06-05 20:10:00'
  },
  {
    movieIndex: 30, // Toy Story 5
    userIndex: 1,
    rating: 4.6,
    title: 'Witty Pixar warmth meets modern screen-time anxiety',
    content: 'Andrew Stanton reunites Woody, Buzz, and Jessie against a sleek tablet menace with sharp humor and genuine emotional payoff.',
    spoilers: 0,
    likes: 31,
    created_at: '2026-06-23 16:40:00'
  },
  {
    movieIndex: 30, // Toy Story 5
    userIndex: 3,
    rating: 4.4,
    title: 'Conan O’Brien’s Smarty Pants steals every room-temperature laugh',
    content: 'Playful, brisk, and surprisingly tender, proving classic playtime imagination still holds magic.',
    spoilers: 0,
    likes: 23,
    created_at: '2026-07-02 14:20:00'
  },
  {
    movieIndex: 31, // Spider-Man: Brand New Day
    userIndex: 2,
    rating: 4.8,
    title: 'Street-level web-swinging brilliance with bruising emotional weight',
    content: 'Destin Daniel Cretton grounds Tom Holland’s lonely Peter Parker in tactile rooftop choreography alongside Jon Bernthal’s fierce Punisher.',
    spoilers: 0,
    likes: 38,
    created_at: '2026-08-04 20:00:00'
  },
  {
    movieIndex: 31, // Spider-Man: Brand New Day
    userIndex: 0,
    rating: 4.6,
    title: 'Fresh New York energy anchored by Tom Holland and Sadie Sink',
    content: 'Returning Peter to street-level heroics restores sharp stakes, kinetic action, and real heart.',
    spoilers: 0,
    likes: 29,
    created_at: '2026-08-18 19:15:00'
  }
];

async function seed() {
  console.log('🌱 Starting FilmPulse Database Seeding...');
  await initializeDatabase();

  // Clear existing records to ensure fresh state
  db.exec(`
    DELETE FROM review_likes;
    DELETE FROM watchlist;
    DELETE FROM reviews;
    DELETE FROM movies;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);

  // 1. Seed Users
  console.log('Inserting demo users...');
  const userIds = [];
  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password, avatar, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const user of usersData) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(user.password, salt);
    const res = insertUser.run(user.username, user.email, hash, user.avatar, user.role);
    userIds.push(res.lastInsertRowid);
  }

  // 2. Seed Movies
  console.log(`Inserting ${moviesData.length} movies...`);
  const movieIds = [];
  const insertMovie = db.prepare(`
    INSERT INTO movies (
      title, tagline, description, release_year, release_date, duration,
      director, cast, genres, poster_url, backdrop_url, trailer_url, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);

  for (const movie of moviesData) {
    const releaseDate = movie.release_date || `${movie.release_year}-01-01`;
    const res = insertMovie.run(
      movie.title,
      movie.tagline,
      movie.description,
      movie.release_year,
      releaseDate,
      movie.duration,
      movie.director,
      movie.cast,
      movie.genres,
      movie.poster_url,
      movie.backdrop_url,
      movie.trailer_url
    );
    movieIds.push(res.lastInsertRowid);
  }

  // 3. Seed Reviews
  console.log('Inserting sample reviews & calculating ratings...');
  const insertReview = db.prepare(`
    INSERT INTO reviews (
      movie_id, user_id, rating, title, content, contains_spoilers, likes_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP))
  `);

  for (const review of sampleReviews) {
    const movieId = movieIds[review.movieIndex];
    const userId = userIds[review.userIndex];
    if (movieId && userId) {
      insertReview.run(
        movieId,
        userId,
        review.rating,
        review.title,
        review.content,
        review.spoilers,
        review.likes,
        review.created_at || null,
        review.updated_at || review.created_at || null
      );
    }
  }

  // 4. Update aggregated movie ratings
  for (const movieId of movieIds) {
    updateMovieRating(movieId);
  }

  // 5. Seed sample watchlist items
  console.log('Inserting sample watchlist entries...');
  const insertWatchlist = db.prepare(`
    INSERT INTO watchlist (user_id, movie_id) VALUES (?, ?)
  `);
  // Add some movies to cinephile's watchlist (user 0)
  if (movieIds.length > 5) {
    insertWatchlist.run(userIds[0], movieIds[4]); // Interstellar
    insertWatchlist.run(userIds[0], movieIds[0]); // Dune Part Two
    insertWatchlist.run(userIds[0], movieIds[11]); // The Matrix
  }

  console.log('✅ FilmPulse database seeded successfully!');
  console.log(`   - Users: ${userIds.length}`);
  console.log(`   - Movies: ${movieIds.length}`);
  console.log(`   - Reviews: ${sampleReviews.length}`);
}

if (require.main === module) {
  seed().catch(err => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = { seed };
