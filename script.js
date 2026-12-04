
// Selectors

const form = document.getElementById('form');
const search = document.getElementById('search');
const result = document.getElementById('result');
const more = document.getElementById('more');

const apiURL = 'https://api.lyrics.ovh';


// Display a message

function showMessage(message) {
  result.replaceChildren();
  more.replaceChildren();

  const paragraph = document.createElement('p');
  paragraph.textContent = message;

  result.appendChild(paragraph);
}


// Fetch data from the API

async function fetchData(url) {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }

  return await res.json();
}


// Search by song or artist

async function searchSongs(term) {
  showMessage('Searching for songs...');

  try {
    const data = await fetchData(
      `${apiURL}/suggest/${encodeURIComponent(term)}`
    );

    console.log(data);

    showDataSafe(data);

  } catch (error) {
    console.error(error);

    showMessage(
      'Unable to retrieve songs. Please try again later.'
    );
  }
}


// Display song and artist results safely

function showDataSafe(lyrics) {
  result.replaceChildren();
  more.replaceChildren();

  if (!Array.isArray(lyrics.data) || lyrics.data.length === 0) {
    showMessage('No songs found. Try another search.');
    return;
  }

  const ul = document.createElement('ul');
  ul.className = 'songs';

  lyrics.data.forEach((song) => {

    const li = document.createElement('li');

    const span = document.createElement('span');

    const strong = document.createElement('strong');
    strong.textContent = song.artist.name;

    span.appendChild(strong);

    span.appendChild(
      document.createTextNode(` - ${song.title}`)
    );

    li.appendChild(span);

    // Get Lyrics button

    const button = document.createElement('button');

    button.className = 'btn';
    button.textContent = 'Get Lyrics';

    button.dataset.artist = song.artist.name;
    button.dataset.songtitle = song.title;

    li.appendChild(button);
    ul.appendChild(li);
  });

  result.appendChild(ul);


  // Previous button

  if (lyrics.prev) {
    const prevButton = document.createElement('button');

    prevButton.className = 'btn';
    prevButton.textContent = 'Prev';

    prevButton.addEventListener('click', () => {
      getMoreSongs(lyrics.prev);
    });

    more.appendChild(prevButton);
  }


  // Next button

  if (lyrics.next) {
    const nextButton = document.createElement('button');

    nextButton.className = 'btn';
    nextButton.textContent = 'Next';

    nextButton.addEventListener('click', () => {
      getMoreSongs(lyrics.next);
    });

    more.appendChild(nextButton);
  }
}


// Get additional song results

async function getMoreSongs(url) {
  showMessage('Loading more songs...');

  try {
    const pageURL = new URL(url, apiURL);

    // Use the lyrics API for Deezer pagination links

    const match = pageURL.pathname.match(
      /^\/search(?:\/track)?\/?$/
    );

    if (pageURL.hostname === 'api.deezer.com' && match) {
      const term = pageURL.searchParams.get('q') || '';

      const newURL = new URL(
        `${apiURL}/suggest/${encodeURIComponent(term)}`
      );

      pageURL.searchParams.forEach((value, key) => {
        if (key !== 'q') {
          newURL.searchParams.set(key, value);
        }
      });

      const data = await fetchData(newURL.href);
      showDataSafe(data);

    } else {
      pageURL.protocol = 'https:';

      const data = await fetchData(pageURL.href);
      showDataSafe(data);
    }

  } catch (error) {
    console.error(error);

    showMessage(
      'Unable to load more songs. Please search again.'
    );
  }
}


// Get lyrics for a selected song

async function getLyricsSafe(artist, songTitle) {
  showMessage('Loading lyrics...');

  try {
    const data = await fetchData(
      `${apiURL}/v1/${encodeURIComponent(artist)}/${encodeURIComponent(songTitle)}`
    );

    result.replaceChildren();
    more.replaceChildren();

    if (data.error || !data.lyrics) {
      showMessage('Lyrics are not available for this song.');
      return;
    }

    // Create the artist and song heading

    const heading = document.createElement('h2');

    const strong = document.createElement('strong');
    strong.textContent = artist;

    heading.append(strong, ` - ${songTitle}`);

    result.appendChild(heading);


    // Display lyrics safely

    const lyricsBlock = document.createElement('div');

    lyricsBlock.className = 'lyrics';
    lyricsBlock.textContent = data.lyrics;

    result.appendChild(lyricsBlock);

  } catch (error) {
    console.error(error);

    showMessage(
      'Lyrics could not be retrieved. Try another song or try again later.'
    );
  }
}


// Search form event listener

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const searchTerm = search.value.trim();

  if (!searchTerm) {
    alert('Please type in a search term');

  } else {
    searchSongs(searchTerm);
  }
});


// Get Lyrics button event listener

result.addEventListener('click', (e) => {
  const clickedEl = e.target.closest(
    'button[data-artist][data-songtitle]'
  );

  if (clickedEl) {

    const artist = clickedEl.dataset.artist;
    const songTitle = clickedEl.dataset.songtitle;

    getLyricsSafe(artist, songTitle);
  }
});
