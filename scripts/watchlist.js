function loadWatchlistPage(){
  const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  let completedHTML = '';
  let planningHTML = '';

  watchlist.forEach((movie) => {
    const ratingNum = Number(movie.rating);
    const rating = ratingNum > 0 ? ratingNum.toFixed(1) : '-';

    const type = movie.type === 'tv' ? 'TV' : movie.type.charAt(0).toUpperCase() + movie.type.slice(1);    
    
    const html = `
      <tr>
        <td class="title-row">
          <div class="poster-popup">
            <img src="https://image.tmdb.org/t/p/w500${movie.poster}" alt="Movie Poster Popup">
          </div>
          <img class="poster-thumb" src="https://image.tmdb.org/t/p/w500${movie.poster}" alt="Movie Poster">
          <span>${movie.title}</span>
        </td>
        <td class="col-stats">${rating}</td>
        <td class="col-stats">${movie.year}</td>
        <td class="col-stats">${type}</td>
      </tr>
    `;

    if(movie.status === 'watched'){
      completedHTML += html;
    }
    else{
      planningHTML += html;
    }
  });

  document.querySelector('.js-completed-tbody').innerHTML = completedHTML;
  document.querySelector('.js-planning-tbody').innerHTML = planningHTML;
}

loadWatchlistPage();