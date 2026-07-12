const movieGenreMap = {
  Action: 28,
  Comedy: 35,
  Drama: 18,
  Horror: 27,
  'Sci-Fi': 878,
  Romance: 10749,
  Animation: 16,
  Thriller: 53
};

const tvGenreMap = {
  Action: 10759,      
  Comedy: 35,
  Drama: 18,
  Horror: 9648,        
  'Sci-Fi': 10765,      
  Romance: 10766,       
  Animation: 16,
  Thriller: 9648        
};

function populateYearOptions(){
  const yearSelect = document.querySelector('.year-select');
  const currentYear = new Date().getFullYear();
  const startYear = 1970;
  const endYear = currentYear + 2;

  for(let year = endYear; year >= startYear; year--){
    const option = document.createElement('option');
    option.textContent = year;
    yearSelect.appendChild(option);
  }
}

function setupScrollButton(section){
  const cardsDiv = section.querySelector('.cards-div');
  const leftBtn = section.querySelector('.scroll-left');
  const rightBtn = section.querySelector('.scroll-right');

  function updateButtons(){
    if(cardsDiv.scrollLeft <= 0){
      leftBtn.classList.add('hidden');
    }
    else{
      leftBtn.classList.remove('hidden');
    }

    if(cardsDiv.scrollLeft + cardsDiv.clientWidth >= cardsDiv.scrollWidth - 1){
      rightBtn.classList.add('hidden');
    }
    else{
      rightBtn.classList.remove('hidden');
    }
  }
  
  rightBtn.addEventListener('click', () => {
    cardsDiv.scrollBy({left: 600, behavior: 'smooth'});
  });

  leftBtn.addEventListener('click', () => {
    cardsDiv.scrollBy({left: -600, behavior: 'smooth'});
  });

  cardsDiv.addEventListener('scroll', updateButtons);

  updateButtons();
}

function setupWatchlistButtons(cardsDiv) {
  cardsDiv.addEventListener('click', (event) => {
    const card = event.target.closest('.movie-card');
    if (!card) return;

    const isBookmark = event.target.classList.contains('fa-bookmark');
    const isEye = event.target.classList.contains('fa-eye');
    if (!isBookmark && !isEye) return;

    const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

    const movie = {
      id: card.dataset.id,
      title: card.dataset.title,
      poster: card.dataset.poster,
      type: card.dataset.type,
      rating: card.dataset.rating,
      year: card.dataset.year,
      status: isBookmark ? 'planning' : 'watched'
    };

    const wasActive = event.target.classList.contains('active');
    const index = watchlist.findIndex((item) => { 
      return item.id === movie.id;
    });

    if (wasActive) {
      if (index !== -1) watchlist.splice(index, 1);
      event.target.classList.remove('active');
    } else {
      if (index === -1) {
        watchlist.push(movie);
      } else {
        watchlist[index].status = movie.status;
      }
    }

    localStorage.setItem('watchlist', JSON.stringify(watchlist));

    const allMatchingCards = document.querySelectorAll(`[data-id="${movie.id}"]`);

    allMatchingCards.forEach((matchingCard) => {
      const bookmarkIcon = matchingCard.querySelector('.fa-bookmark');
      const eyeIcon = matchingCard.querySelector('.fa-eye');
      
      if (wasActive) {
        bookmarkIcon.classList.remove('active');
        eyeIcon.classList.remove('active');
      } else {
        if (isBookmark) {
          bookmarkIcon.classList.add('active');
          eyeIcon.classList.remove('active');
        } else {
          eyeIcon.classList.add('active');
          bookmarkIcon.classList.remove('active');
        }
      }
    });
  })
}

async function loadTrendingMovies(){
  const response = await fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const title = movie.media_type === 'movie' ? movie.title : movie.name;
    const year = movie.media_type === 'movie' ? movie.release_date?.slice(0, 4) : movie.first_air_date?.slice(0, 4);
    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}"
        data-title="${title}" data-poster="${movie.poster_path}"
        data-type="${movie.media_type}"
        data-rating="${movie.vote_average}" data-year="${year}">

        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-trending-cards-div').innerHTML = html;
  setupScrollButton(document.querySelector('.trending-section'));
  setupWatchlistButtons(document.querySelector('.js-trending-cards-div'));
}; 

async function loadPopularMovies(){
  const response = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.release_date?.slice(0, 4);
    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';


    html += `
      <div class="movie-card" data-id="${movie.id}"
        data-title="${movie.title}" data-poster="${movie.poster_path}"
        data-type="movie" data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-popular-movies-div').innerHTML = html;
  setupScrollButton(document.querySelector('.popular-movies-section'));
  setupWatchlistButtons(document.querySelector('.js-popular-movies-div'));
}; 

async function loadPopularTVShows(){
  const response = await fetch(`https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.first_air_date?.slice(0, 4);

    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}" 
        data-title="${movie.name}" data-poster="${movie.poster_path}"
        data-type="tv" data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.name}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-popular-tv-shows-div').innerHTML = html;
  setupScrollButton(document.querySelector('.popular-tv-shows-section'));
  setupWatchlistButtons(document.querySelector('.js-popular-tv-shows-div'));
}; 

async function loadTopRatedMovies(){
  const response = await fetch(`https://api.themoviedb.org/3/movie/top_rated?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.release_date?.slice(0, 4);

    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}"
        data-title="${movie.title}"
        data-poster="${movie.poster_path}"
        data-type="movie" data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-top-rated-movies-div').innerHTML = html;
  setupScrollButton(document.querySelector('.top-rated-movies-section'));
  setupWatchlistButtons(document.querySelector('.js-top-rated-movies-div'));
}; 

async function loadTopRatedTVShows(){
  const response = await fetch(`https://api.themoviedb.org/3/tv/top_rated?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.first_air_date?.slice(0, 4);

    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}"
        data-title="${movie.name}"
        data-poster="${movie.poster_path}" data-type="tv" 
        data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.name}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-top-rated-tv-shows-div').innerHTML = html;
  setupScrollButton(document.querySelector('.top-rated-tv-shows-section'));
  setupWatchlistButtons(document.querySelector('.js-top-rated-tv-shows-div'));
}; 

async function loadUpcomingMovies(){
  const response = await fetch(`https://api.themoviedb.org/3/movie/upcoming?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.release_date?.slice(0, 4);

    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}" 
        data-title="${movie.title}"
        data-poster="${movie.poster_path}" data-type="movie"
        data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-upcoming-movies-div').innerHTML = html;
  setupScrollButton(document.querySelector('.upcoming-movies-section'));
  setupWatchlistButtons(document.querySelector('.js-upcoming-movies-div'));
}; 

async function loadActionMovies(){
  const response = await fetch(`https://api.themoviedb.org/3/discover/movie?with_genres=28&api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
    const year = movie.release_date?.slice(0, 4);

    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}"
        data-title="${movie.title}"
        data-poster="${movie.poster_path}" data-type="movie"
        data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-action-movies-div').innerHTML = html;
  setupScrollButton(document.querySelector('.action-movies-section'));
  setupWatchlistButtons(document.querySelector('.js-action-movies-div'));
}; 

async function loadAnimation(){
  const response = await fetch(`https://api.themoviedb.org/3/discover/movie?with_genres=16&api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
  
  let html = '';

  data.results.slice(0, 20).forEach((movie) => {
  const year = movie.release_date?.slice(0, 4);

  const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}" 
        data-title="${movie.title}"
        data-poster="${movie.poster_path}" data-type="movie"
        data-rating="${movie.vote_average}"
        data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${movie.title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-animation-div').innerHTML = html;
  setupScrollButton(document.querySelector('.animation-section'));
  setupWatchlistButtons(document.querySelector('.js-animation-div'));
}; 

async function loadResults(searchInput){
  const response = await fetch(`https://api.themoviedb.org/3/search/multi?&api_key=${TMDB_API_KEY}&query=${searchInput}`);
  const data = await response.json();

  return data.results;
}

function searchControls(){
  const searchInput = document.querySelector('.search-input');
  const genreSelect = document.querySelector('.genre-select');
  const yearSelect = document.querySelector('.year-select');
  const formatSelect = document.querySelector('.format-select');

  const xMarkSearch = document.querySelector('.js-clear-search');
  const xMarkGenre = document.querySelector('.js-clear-genre');
  const xMarkYear = document.querySelector('.js-clear-year');
  const xMarkFormat = document.querySelector('.js-clear-format');

  const angleDownGenre = document.querySelector('.js-angle-down-genre');
  const angleDownYear = document.querySelector('.js-angle-down-year');
  const angleDownFormat = document.querySelector('.js-angle-down-format');


  let timeout;

  searchInput.addEventListener('input', () => {
    clearTimeout(timeout);

    if(searchInput.value === ''){
      xMarkSearch.classList.add('hidden');
      updateResults();
    }
    else{
      xMarkSearch.classList.remove('hidden');
      
      timeout = setTimeout(() => {
        updateResults();
      }, 300);
    }
  });

  genreSelect.addEventListener('change', () => {
    if(genreSelect.value === 'Any'){
      xMarkGenre.classList.add('hidden');
      angleDownGenre.classList.remove('hidden');
    }
    else{
      xMarkGenre.classList.remove('hidden');
      angleDownGenre.classList.add('hidden');
    }
    updateResults();
  });

  yearSelect.addEventListener('change', () => {
    if(yearSelect.value === 'Any'){
      xMarkYear.classList.add('hidden');
      angleDownYear.classList.remove('hidden');
    }
    else{
      xMarkYear.classList.remove('hidden');
      angleDownYear.classList.add('hidden');
    }
    updateResults();
  });

  formatSelect.addEventListener('change', () => {
    if(formatSelect.value === 'Any'){
      xMarkFormat.classList.add('hidden');
      angleDownFormat.classList.remove('hidden');
    }
    else{
      xMarkFormat.classList.remove('hidden');
      angleDownFormat.classList.add('hidden');
    }
    updateResults();
  });

  xMarkSearch.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
  });

  xMarkGenre.addEventListener('click', () => {
    genreSelect.value = 'Any';
    genreSelect.dispatchEvent(new Event('change'));
  });

  xMarkYear.addEventListener('click', () => {
    yearSelect.value = 'Any';
    yearSelect.dispatchEvent(new Event('change'));
  });

  xMarkFormat.addEventListener('click', () => {
    formatSelect.value = 'Any';
    formatSelect.dispatchEvent(new Event('change'));
  });
}

async function loadDiscoverResults(){
  const pageCount = 15;
  const moviePromises = [];
  const tvPromises = [];

  for(let page = 1; page <= pageCount; page++){
    moviePromises.push(
      fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&sort_by=popularity.desc&page=${page}`)
    );
    tvPromises.push(
      fetch(`https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&sort_by=popularity.desc&page=${page}`)
    );
  }

  const allResponses = await Promise.all([...moviePromises, ...tvPromises]);

  const allData = await Promise.all( //second promise call because of .json
    allResponses.map((response) => {
      return response.json()
    })
  );

  const movieDataArray = allData.slice(0, pageCount);
  const tvDataArray = allData.slice(pageCount);

  let combinedResults = [];

  movieDataArray.forEach((pageData) => {
    pageData.results.forEach((movie) => {
      movie.media_type = 'movie';
    });
    combinedResults = combinedResults.concat(pageData.results);
  });

  tvDataArray.forEach((pageData) => {
    pageData.results.forEach((tv) => {
      tv.media_type = 'tv';
    });
    combinedResults = combinedResults.concat(pageData.results);
  });

  return combinedResults;
}

function filterResults(results){
  let formatValue = document.querySelector('.format-select').value;
  const yearValue = document.querySelector('.year-select').value;
  const genreValue = document.querySelector('.genre-select').value;

  if(formatValue === 'Movie'){
    formatValue = 'movie';
  }
  else if(formatValue === 'Series'){
    formatValue = 'tv';
  }

  const filtered = results.filter((item) => {
    const itemYear = item.media_type === 'movie'
      ? item.release_date?.slice(0, 4) 
      : item.first_air_date?.slice(0, 4);

    const itemGenre = item.media_type === 'movie'
      ? item.genre_ids.includes(movieGenreMap[genreValue])
      : item.genre_ids.includes(tvGenreMap[genreValue]);

    const formatMatches = formatValue === 'Any' || item.media_type === formatValue;
    const yearMatches = yearValue === 'Any' || itemYear === yearValue;
    const genreMatches = genreValue === 'Any' || itemGenre;

    return formatMatches && yearMatches && genreMatches;
  });

  return filtered;
}

function renderCards(list){
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
  let html = '';

  list.forEach((movie) => {
    const title = movie.media_type === 'movie' ? movie.title : movie.name;
    const year = movie.media_type === 'movie' ? movie.release_date?.slice(0, 4) : movie.first_air_date?.slice(0, 4);

    if(!movie.poster_path) return;
    const saved = watchlist.find((item) => {
      return item.id == movie.id;
    });
    const bookmarkActive = saved && saved.status === 'planning' ? 'active' : '';
    const eyeActive = saved && saved.status === 'watched' ? 'active' : '';

    html += `
      <div class="movie-card" data-id="${movie.id}" 
        data-title="${title}"
        data-poster="${movie.poster_path}" data-type="${movie.media_type}" 
        data-rating="${movie.vote_average}" data-year="${year}">
        <img class="movie-poster" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="Movie Poster">
        <div class="movie-name">${title}</div>
        <div class="card-overlay">
          <i class="fa-solid fa-eye ${eyeActive}"></i>
          <i class="fa-solid fa-bookmark ${bookmarkActive}"></i>
        </div>
      </div>
    `;
  });

  document.querySelector('.js-results-section').innerHTML = html;
}

async function updateResults(){
  const searchValue = document.querySelector('.search-input').value;
  const formatValue = document.querySelector('.format-select').value;
  const yearValue = document.querySelector('.year-select').value;
  const genreValue = document.querySelector('.genre-select').value;

  const searchResultsElement = document.querySelector('#search-results');
  const movieGridElement = document.querySelector('.movie-grid');

  const noFiltersActive = formatValue === 'Any' && yearValue === 'Any' && genreValue === 'Any';

  if(searchValue === '' && noFiltersActive){
    searchResultsElement.classList.add('hidden');
    movieGridElement.classList.remove('hidden');
    return;
  }

  searchResultsElement.classList.remove('hidden');
  movieGridElement.classList.add('hidden');

  let baseList;

  if(searchValue !== ''){
    baseList = await loadResults(searchValue);
  }
  else{
    baseList = await loadDiscoverResults();
  }

  const filtered = filterResults(baseList);
  renderCards(filtered);
}

populateYearOptions();
searchControls();setupWatchlistButtons(document.querySelector('.js-results-section'));
loadTrendingMovies();
loadPopularMovies();
loadPopularTVShows();
loadTopRatedMovies();
loadTopRatedTVShows();
loadUpcomingMovies();
loadActionMovies();
loadAnimation();