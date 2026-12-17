const library = document.querySelector('#library');
for (const [index, game] of games.entries()) {
  const card = document.createElement('a');
  card.className = 'game-card';
  card.href = `game.html?id=${index}`;
  const cover = document.createElement('img');
  cover.className = 'cover';
  cover.src = game.cover || '';
  cover.alt = '';
  const title = document.createElement('div');
  title.className = 'game-title';
  title.textContent = game.title || '';
  card.append(cover, title);
  library.append(card);
}
