const postsElement = document.querySelector('#posts');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#search-input');
const postForm = document.querySelector('#post-form');
const formMessage = document.querySelector('#form-message');
let searchTimer;

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const ago = date => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'The request could not be completed.');
  return data;
}

function renderPosts(posts) {
  emptyState.hidden = posts.length > 0;
  if (!posts.length) { postsElement.innerHTML = ''; return; }
  postsElement.innerHTML = posts.map(post => `<article class="post-card" data-id="${post._id}">
    <div class="post-meta"><span class="post-author">${escapeHtml(post.author)}</span><span>${ago(post.createdAt)}</span></div>
    <h3>${escapeHtml(post.title)}</h3><p class="post-content">${escapeHtml(post.content)}</p>
    <div class="post-actions"><div><button class="like-button" data-action="like" aria-label="Like this post"><span>♥</span>${post.likes} ${post.likes === 1 ? 'like' : 'likes'}</button><button class="comment-toggle" data-action="comments">${post.comments.length} ${post.comments.length === 1 ? 'comment' : 'comments'} ↗</button></div></div>
    <div class="comments" hidden>${post.comments.map(comment => `<div class="comment"><strong>${escapeHtml(comment.user)}</strong><time>${ago(comment.date)}</time><br>${escapeHtml(comment.text)}<button class="delete-comment" data-action="delete-comment" data-comment-id="${comment._id}" aria-label="Delete comment">×</button></div>`).join('')}
      <form class="comment-form"><input name="user" maxlength="60" placeholder="Your name" aria-label="Your name" required><input class="comment-text" name="text" maxlength="1000" placeholder="Add a thought…" aria-label="Comment" required><button type="submit">Add</button></form>
    </div></article>`).join('');
}

async function loadPosts() {
  try {
    const query = searchInput.value.trim();
    const posts = await request(`/api/posts${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    renderPosts(posts);
  } catch (error) { postsElement.innerHTML = `<p class="loading">Couldn’t load posts: ${escapeHtml(error.message)}</p>`; }
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadPosts, 250);
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); searchInput.focus(); }
  if (event.key === 'Escape' && document.activeElement === searchInput) { searchInput.value = ''; searchInput.blur(); loadPosts(); }
});

postForm.addEventListener('input', event => {
  if (event.target.id === 'title') document.querySelector('#char-count').textContent = `${event.target.value.length} / 140`;
});
postForm.addEventListener('submit', async event => {
  event.preventDefault();
  const button = postForm.querySelector('button');
  button.disabled = true; formMessage.textContent = 'Sharing your thought…';
  try {
    await request('/api/posts', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(postForm))) });
    postForm.reset(); document.querySelector('#char-count').textContent = '0 / 140';
    formMessage.textContent = 'Your thought is out there. Thanks for sharing.';
    searchInput.value = ''; await loadPosts(); document.querySelector('#journal').scrollIntoView({ behavior: 'smooth' });
  } catch (error) { formMessage.textContent = error.message; }
  finally { button.disabled = false; }
});

postsElement.addEventListener('click', async event => {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const card = actionButton.closest('.post-card');
  try {
    if (actionButton.dataset.action === 'comments') {
      const comments = card.querySelector('.comments');
      comments.hidden = !comments.hidden;
    } else if (actionButton.dataset.action === 'like') {
      await request(`/api/posts/${card.dataset.id}/like`, { method: 'POST' }); await loadPosts();
    } else if (actionButton.dataset.action === 'delete-comment') {
      await request(`/api/posts/${card.dataset.id}/comments/${actionButton.dataset.commentId}`, { method: 'DELETE' }); await loadPosts();
    }
  } catch (error) { window.alert(error.message); }
});

postsElement.addEventListener('submit', async event => {
  if (!event.target.matches('.comment-form')) return;
  event.preventDefault();
  const card = event.target.closest('.post-card');
  const values = Object.fromEntries(new FormData(event.target));
  try { await request(`/api/posts/${card.dataset.id}/comments`, { method: 'POST', body: JSON.stringify(values) }); await loadPosts(); }
  catch (error) { window.alert(error.message); }
});

loadPosts();
