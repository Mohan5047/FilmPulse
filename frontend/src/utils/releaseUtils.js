export function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export function normalizeReleaseDate(movieOrDate, yearFallback) {
  if (!movieOrDate && !yearFallback) {
    return `${new Date().getFullYear()}-01-01`;
  }

  if (typeof movieOrDate === 'object' && movieOrDate !== null) {
    const rawDate = movieOrDate.release_date;
    const yr = movieOrDate.release_year || yearFallback || new Date().getFullYear();
    if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate).trim())) {
      return String(rawDate).trim();
    }
    return `${yr}-01-01`;
  }

  if (typeof movieOrDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(movieOrDate.trim())) {
    return movieOrDate.trim();
  }

  return `${yearFallback || new Date().getFullYear()}-01-01`;
}

export function isMovieReleased(movie) {
  if (!movie) return true;
  const dateStr = normalizeReleaseDate(movie);
  return dateStr <= getTodayDateString();
}

export function formatReleaseDate(dateStr, yearFallback) {
  const normalized = normalizeReleaseDate(dateStr, yearFallback);
  const [y, m, d] = normalized.split('-').map(Number);
  if (!y || !m || !d) return String(yearFallback || '');
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

export function recalculateRatingStats(reviewsList) {
  const total = reviewsList.length;
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (total === 0) {
    return { avg_rating: 0, total_reviews: 0, ratingDistribution: dist };
  }
  let sum = 0;
  for (const r of reviewsList) {
    const val = Number(r.rating) || 0;
    sum += val;
    const star = Math.min(5, Math.max(1, Math.round(val)));
    dist[star] = (dist[star] || 0) + 1;
  }
  const avg = Math.round((sum / total) * 10) / 10;
  return { avg_rating: avg, total_reviews: total, ratingDistribution: dist };
}
