const id = Number(new URLSearchParams(location.search).get('id'));
const game = Number.isInteger(id) ? games[id] : null;
if (game) {
  document.title = `${game.title || 'Игра'} — PC HUB`;
  document.querySelector('#detail-title').textContent = game.title || '';
  const cover = document.querySelector('#detail-cover');
  cover.src = game.cover || '';
  cover.alt = game.title || '';
  const description = document.querySelector('#detail-description');
  description.textContent = game.description || '';
  const fileLink = document.querySelector('#file-link');
  if (game.file) {
    fileLink.href = game.file;
    fileLink.hidden = false;
  }
  document.querySelector('#game-detail').hidden = false;
}
