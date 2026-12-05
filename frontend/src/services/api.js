import axios from 'axios';
import { initialMovies, initialReviews } from './mockData';
import {
  normalizeReleaseDate,
  isMovieReleased,
  recalculateRatingStats
} from '../utils/releaseUtils';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 5000
});

const CATALOG_VERSION = `${initialMovies.length}:${initialReviews.length}:` +
  initialMovies.map(m => `${m.id}_${m.release_date || m.release_year}_${m.avg_rating}_${m.total_reviews}`).join('|');

function syncDemoCatalogVersion() {
  try {
    const current = localStorage.getItem('filmpulse_catalog_version');
    if (current !== CATALOG_VERSION) {
      localStorage.setItem('cineverse_demo_movies', JSON.stringify(initialMovies));
      localStorage.setItem('cineverse_demo_reviews', JSON.stringify(initialReviews));
      localStorage.setItem('filmpulse_catalog_version', CATALOG_VERSION);
    }
  } catch (e) {
    // Ignore storage quota/security errors
  }
}

function enrichLocalMovie(movie) {
  const releaseDate = normalizeReleaseDate(movie);
  const released = isMovieReleased({ ...movie, release_date: releaseDate });
  return {
    ...movie,
    release_date: releaseDate,
    is_released: released,
    release_status: released ? 'released' : 'upcoming',
    genres: Array.isArray(movie.genres)
      ? movie.genres
      : String(movie.genres || '').split(',').map(g => g.trim()).filter(Boolean),
    cast: Array.isArray(movie.cast)
      ? movie.cast
      : String(movie.cast || '').split(',').map(c => c.trim()).filter(Boolean)
  };
}

// Local storage helpers for static / demo deployment fallback
function getLocalMovies() {
  syncDemoCatalogVersion();
  try {
    const stored = localStorage.getItem('cineverse_demo_movies');
    if (stored) return JSON.parse(stored).map(enrichLocalMovie);
  } catch (e) {
    // Ignore
  }
  return initialMovies.map(enrichLocalMovie);
}

function saveLocalMovies(movies) {
  try {
    localStorage.setItem('cineverse_demo_movies', JSON.stringify(movies));
  } catch (e) {
    // Ignore
  }
}

function getLocalReviews() {
  syncDemoCatalogVersion();
  try {
    const stored = localStorage.getItem('cineverse_demo_reviews');
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // Ignore
  }
  return initialReviews;
}

function saveLocalReviews(reviews) {
  try {
    localStorage.setItem('cineverse_demo_reviews', JSON.stringify(reviews));
  } catch (e) {
    // Ignore
  }
}

function updateLocalMovieStats(movieId, reviews) {
  const movies = getLocalMovies();
  const movieReviews = reviews.filter(r => String(r.movie_id) === String(movieId));
  const stats = recalculateRatingStats(movieReviews);
  const updatedMovies = movies.map(m =>
    String(m.id) === String(movieId)
      ? {
          ...m,
          avg_rating: stats.avg_rating,
          total_reviews: stats.total_reviews,
          updated_at: new Date().toISOString()
        }
      : m
  );
  saveLocalMovies(updatedMovies);
  return stats;
}

function getLocalWatchlist() {
  try {
    const stored = localStorage.getItem('cineverse_demo_watchlist');
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // Ignore
  }
  return [];
}

function saveLocalWatchlist(list) {
  try {
    localStorage.setItem('cineverse_demo_watchlist', JSON.stringify(list));
  } catch (e) {
    // Ignore
  }
}

// Request interceptor to attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cineverse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: async (userData) => {
    try {
      return await api.post('/auth/register', userData);
    } catch (err) {
      const demoUser = {
        id: Date.now(),
        username: userData.username,
        email: userData.email,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        role: 'user'
      };
      localStorage.setItem('cineverse_token', 'demo_token_' + Date.now());
      localStorage.setItem('cineverse_user', JSON.stringify(demoUser));
      return {
        data: {
          success: true,
          data: { user: demoUser, token: 'demo_token' }
        }
      };
    }
  },
  login: async (credentials) => {
    try {
      return await api.post('/auth/login', credentials);
    } catch (err) {
      const demoUser = {
        id: 1,
        username: credentials.email ? credentials.email.split('@')[0] : 'cinephile',
        email: credentials.email || 'user@example.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        role: 'user'
      };
      localStorage.setItem('cineverse_token', 'demo_token_' + Date.now());
      localStorage.setItem('cineverse_user', JSON.stringify(demoUser));
      return {
        data: {
          success: true,
          data: { user: demoUser, token: 'demo_token' }
        }
      };
    }
  },
  getMe: async () => {
    try {
      return await api.get('/auth/me');
    } catch (err) {
      const stored = localStorage.getItem('cineverse_user');
      if (stored) {
        return { data: { success: true, data: JSON.parse(stored) } };
      }
      throw err;
    }
  }
};

// Movies endpoints
export const moviesAPI = {
  getAll: async (params = {}) => {
    try {
      return await api.get('/movies', { params });
    } catch (err) {
      let list = [...getLocalMovies()];
      const watchlist = getLocalWatchlist();
      list = list.map(m => ({ ...m, is_in_watchlist: watchlist.includes(m.id) }));

      if (params.search) {
        const q = params.search.toLowerCase();
        list = list.filter(m =>
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          (Array.isArray(m.cast) ? m.cast.join(' ') : m.cast).toLowerCase().includes(q)
        );
      }

      if (params.genre && params.genre !== 'All') {
        list = list.filter(m =>
          Array.isArray(m.genres)
            ? m.genres.some(g => g.toLowerCase() === params.genre.toLowerCase())
            : m.genres.toLowerCase().includes(params.genre.toLowerCase())
        );
      }

      if (params.era && params.era !== 'all') {
        if (params.era === 'previous') list = list.filter(m => m.release_year < 2020);
        else if (params.era === 'recent') list = list.filter(m => m.release_year >= 2020);
        else if (params.era === '2010s') list = list.filter(m => m.release_year >= 2010 && m.release_year <= 2019);
        else if (params.era === '2000s') list = list.filter(m => m.release_year >= 2000 && m.release_year <= 2009);
        else if (params.era === '90s') list = list.filter(m => m.release_year >= 1990 && m.release_year <= 1999);
        else if (params.era === 'vintage' || params.era === 'classic') list = list.filter(m => m.release_year < 1990);
        else if (params.era === 'upcoming') list = list.filter(m => !m.is_released);
        else if (params.era === 'released') list = list.filter(m => m.is_released);
      }

      if (params.sort === 'highest_rated') {
        list.sort((a, b) => b.avg_rating - a.avg_rating || b.total_reviews - a.total_reviews);
      } else if (params.sort === 'newest' || params.sort === 'release_year') {
        list.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || '') || b.release_year - a.release_year);
      } else if (params.sort === 'oldest') {
        list.sort((a, b) => (a.release_date || '').localeCompare(b.release_date || '') || a.release_year - b.release_year);
      } else if (params.sort === 'most_reviewed') {
        list.sort((a, b) => b.total_reviews - a.total_reviews || b.avg_rating - a.avg_rating);
      } else if (params.sort === 'title_asc' || params.sort === 'title') {
        list.sort((a, b) => a.title.localeCompare(b.title));
      }

      return {
        data: {
          success: true,
          data: list,
          pagination: {
            page: 1,
            limit: list.length,
            total: list.length,
            totalPages: 1
          }
        }
      };
    }
  },
  getPrevious: async (params = {}) => {
    try {
      return await api.get('/movies/previous', { params });
    } catch (err) {
      let list = [...getLocalMovies()].filter(m => m.release_year < 2020);
      const watchlist = getLocalWatchlist();
      list = list.map(m => ({ ...m, is_in_watchlist: watchlist.includes(m.id) }));

      if (params.era && params.era !== 'all') {
        if (params.era === '2010s') list = list.filter(m => m.release_year >= 2010 && m.release_year <= 2019);
        else if (params.era === '2000s') list = list.filter(m => m.release_year >= 2000 && m.release_year <= 2009);
        else if (params.era === '90s') list = list.filter(m => m.release_year >= 1990 && m.release_year <= 1999);
        else if (params.era === 'vintage' || params.era === 'classic') list = list.filter(m => m.release_year < 1990);
      }

      if (params.search) {
        const q = params.search.toLowerCase();
        list = list.filter(m =>
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          (Array.isArray(m.cast) ? m.cast.join(' ') : m.cast).toLowerCase().includes(q)
        );
      }

      if (params.genre && params.genre !== 'All') {
        list = list.filter(m =>
          Array.isArray(m.genres)
            ? m.genres.some(g => g.toLowerCase() === params.genre.toLowerCase())
            : m.genres.toLowerCase().includes(params.genre.toLowerCase())
        );
      }

      if (params.sort === 'highest_rated') {
        list.sort((a, b) => b.avg_rating - a.avg_rating);
      } else if (params.sort === 'oldest') {
        list.sort((a, b) => (a.release_date || '').localeCompare(b.release_date || '') || a.release_year - b.release_year);
      } else if (params.sort === 'newest') {
        list.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || '') || b.release_year - a.release_year);
      } else if (params.sort === 'most_reviewed') {
        list.sort((a, b) => b.total_reviews - a.total_reviews);
      } else if (params.sort === 'title_asc') {
        list.sort((a, b) => a.title.localeCompare(b.title));
      }

      return {
        data: {
          success: true,
          data: list,
          eraStats: {
            all: getLocalMovies().filter(m => m.release_year < 2020).length,
            '2010s': getLocalMovies().filter(m => m.release_year >= 2010 && m.release_year <= 2019).length,
            '2000s': getLocalMovies().filter(m => m.release_year >= 2000 && m.release_year <= 2009).length,
            '90s': getLocalMovies().filter(m => m.release_year >= 1990 && m.release_year <= 1999).length,
            vintage: getLocalMovies().filter(m => m.release_year < 1990).length
          },
          pagination: {
            page: 1,
            limit: list.length,
            total: list.length,
            totalPages: 1
          }
        }
      };
    }
  },
  getById: async (id) => {
    try {
      return await api.get(`/movies/${id}`);
    } catch (err) {
      const movies = getLocalMovies();
      const movie = movies.find(m => String(m.id) === String(id)) || movies[0];
      const watchlist = getLocalWatchlist();
      const movieReviews = getLocalReviews().filter(r => String(r.movie_id) === String(movie.id));
      const stats = recalculateRatingStats(movieReviews);
      const storedUser = JSON.parse(localStorage.getItem('cineverse_user') || 'null');
      const userReview = storedUser
        ? movieReviews.find(r => String(r.user_id) === String(storedUser.id)) || null
        : null;
      return {
        data: {
          success: true,
          data: {
            ...movie,
            avg_rating: movieReviews.length ? stats.avg_rating : movie.avg_rating,
            total_reviews: movieReviews.length ? stats.total_reviews : movie.total_reviews,
            ratingDistribution: stats.ratingDistribution,
            userReview,
            is_in_watchlist: watchlist.includes(movie.id)
          }
        }
      };
    }
  },
  getFeatured: async () => {
    try {
      return await api.get('/movies/featured');
    } catch (err) {
      const movies = getLocalMovies();
      const watchlist = getLocalWatchlist();
      const featured = movies[0];
      return {
        data: {
          success: true,
          data: { ...featured, is_in_watchlist: watchlist.includes(featured.id) }
        }
      };
    }
  },
  getGenres: async () => {
    try {
      return await api.get('/movies/genres');
    } catch (err) {
      const movies = getLocalMovies();
      const map = {};
      movies.forEach(m => {
        (Array.isArray(m.genres) ? m.genres : []).forEach(g => {
          map[g] = (map[g] || 0) + 1;
        });
      });
      const genresList = Object.keys(map).sort().map(name => ({ name, count: map[name] }));
      return { data: { success: true, data: genresList } };
    }
  },
  create: async (movieData) => {
    try {
      return await api.post('/movies', movieData);
    } catch (err) {
      const movies = getLocalMovies();
      const releaseDate = normalizeReleaseDate(movieData);
      const parsedYear = parseInt(releaseDate.slice(0, 4), 10) || Number(movieData.release_year);
      const newMovie = enrichLocalMovie({
        ...movieData,
        id: Date.now(),
        release_date: releaseDate,
        release_year: parsedYear,
        avg_rating: 0,
        total_reviews: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_in_watchlist: false
      });
      movies.unshift(newMovie);
      saveLocalMovies(movies);
      return { data: { success: true, data: newMovie } };
    }
  },
  update: async (id, movieData) => {
    try {
      return await api.put(`/movies/${id}`, movieData);
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw err;
      }
      const movies = getLocalMovies();
      let updatedMovie = null;
      const nextMovies = movies.map(m => {
        if (String(m.id) !== String(id)) return m;
        const releaseDate = normalizeReleaseDate(
          { release_date: movieData.release_date || m.release_date, release_year: movieData.release_year || m.release_year }
        );
        const releaseYear = parseInt(releaseDate.slice(0, 4), 10) || m.release_year;
        updatedMovie = enrichLocalMovie({
          ...m,
          ...movieData,
          release_date: releaseDate,
          release_year: releaseYear,
          updated_at: new Date().toISOString()
        });
        return updatedMovie;
      });
      if (updatedMovie) {
        saveLocalMovies(nextMovies);
        const stats = updateLocalMovieStats(id, getLocalReviews());
        updatedMovie = { ...updatedMovie, ...stats };
      }
      return {
        data: {
          success: true,
          message: 'Movie updated and ratings synchronized!',
          data: updatedMovie
        }
      };
    }
  }
};

// Reviews endpoints
export const reviewsAPI = {
  getByMovieId: async (movieId) => {
    try {
      return await api.get(`/movies/${movieId}/reviews`);
    } catch (err) {
      const storedUser = JSON.parse(localStorage.getItem('cineverse_user') || 'null');
      const reviews = getLocalReviews()
        .filter(r => String(r.movie_id) === String(movieId))
        .map(r => ({
          ...r,
          contains_spoilers: Boolean(r.contains_spoilers),
          is_own_review: storedUser ? String(r.user_id) === String(storedUser.id) : false
        }));
      return { data: { success: true, data: reviews } };
    }
  },
  create: async (movieId, reviewData) => {
    try {
      return await api.post(`/movies/${movieId}/reviews`, reviewData);
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw err;
      }
      const movies = getLocalMovies();
      const movie = movies.find(m => String(m.id) === String(movieId));
      if (movie && !isMovieReleased(movie)) {
        const gateErr = new Error(`Reviews open after release date (${movie.release_date}).`);
        gateErr.response = { data: { message: `Reviews and ratings open after the release date (${movie.release_date}).` } };
        throw gateErr;
      }

      const reviews = getLocalReviews();
      const user = JSON.parse(localStorage.getItem('cineverse_user') || '{"username":"cinephile","id":1}');
      const newReview = {
        id: Date.now(),
        movie_id: Number(movieId),
        user_id: user.id || 1,
        username: user.username || 'cinephile',
        avatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        rating: Number(reviewData.rating),
        title: reviewData.title,
        content: reviewData.content,
        contains_spoilers: Boolean(reviewData.contains_spoilers),
        likes_count: 0,
        is_own_review: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      reviews.unshift(newReview);
      saveLocalReviews(reviews);
      const movieStats = updateLocalMovieStats(movieId, reviews);
      return { data: { success: true, data: newReview, movieStats } };
    }
  },
  update: async (reviewId, reviewData) => {
    try {
      return await api.put(`/reviews/${reviewId}`, reviewData);
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw err;
      }
      const reviews = getLocalReviews();
      let updatedReview = null;
      const nextReviews = reviews.map(r => {
        if (String(r.id) !== String(reviewId)) return r;
        updatedReview = {
          ...r,
          ...reviewData,
          rating: reviewData.rating !== undefined ? Number(reviewData.rating) : r.rating,
          contains_spoilers: reviewData.contains_spoilers !== undefined ? Boolean(reviewData.contains_spoilers) : Boolean(r.contains_spoilers),
          updated_at: new Date().toISOString(),
          is_own_review: true
        };
        return updatedReview;
      });
      saveLocalReviews(nextReviews);
      const movieStats = updatedReview ? updateLocalMovieStats(updatedReview.movie_id, nextReviews) : null;
      return { data: { success: true, data: updatedReview, movieStats } };
    }
  },
  delete: async (reviewId) => {
    try {
      return await api.delete(`/reviews/${reviewId}`);
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        throw err;
      }
      const reviews = getLocalReviews();
      const target = reviews.find(r => String(r.id) === String(reviewId));
      const filtered = reviews.filter(r => String(r.id) !== String(reviewId));
      saveLocalReviews(filtered);
      const movieStats = target ? updateLocalMovieStats(target.movie_id, filtered) : null;
      return { data: { success: true, movieStats } };
    }
  },
  toggleLike: async (reviewId) => {
    try {
      return await api.post(`/reviews/${reviewId}/like`);
    } catch (err) {
      const reviews = getLocalReviews();
      const r = reviews.find(item => String(item.id) === String(reviewId));
      if (r) {
        r.likes_count = (r.likes_count || 0) + 1;
        saveLocalReviews(reviews);
      }
      return { data: { success: true, data: { likes_count: r ? r.likes_count : 1 } } };
    }
  },
  getUserReviews: async (userId) => {
    try {
      return await api.get(userId ? `/reviews/user/${userId}` : '/reviews/user/me');
    } catch (err) {
      const reviews = getLocalReviews();
      return { data: { success: true, data: reviews } };
    }
  }
};

// Watchlist endpoints
export const watchlistAPI = {
  getAll: async () => {
    try {
      return await api.get('/watchlist');
    } catch (err) {
      const watchlistIds = getLocalWatchlist();
      const movies = getLocalMovies().filter(m => watchlistIds.includes(m.id));
      return { data: { success: true, data: movies } };
    }
  },
  toggle: async (movieId) => {
    try {
      return await api.post(`/watchlist/toggle/${movieId}`);
    } catch (err) {
      let list = getLocalWatchlist();
      const numId = Number(movieId);
      let inWatchlist = false;
      if (list.includes(numId)) {
        list = list.filter(id => id !== numId);
      } else {
        list.push(numId);
        inWatchlist = true;
      }
      saveLocalWatchlist(list);
      return { data: { success: true, is_in_watchlist: inWatchlist } };
    }
  }
};

// Platform stats
export const statsAPI = {
  getStats: async () => {
    try {
      return await api.get('/stats');
    } catch (err) {
      const movies = getLocalMovies();
      const reviews = getLocalReviews();
      return {
        data: {
          success: true,
          data: {
            totalMovies: movies.length,
            totalReviews: reviews.length,
            averageRating: 4.8,
            totalUsers: 140
          }
        }
      };
    }
  }
};

export default api;
