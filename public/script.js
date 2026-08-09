document.addEventListener('DOMContentLoaded', () => {
  const quoteCard = document.getElementById('quoteCard');
  const quoteText = document.getElementById('quoteText');
  const quoteAuthor = document.getElementById('quoteAuthor');
  const quoteBadge = document.getElementById('quoteBadge');
  const badgeText = document.getElementById('badgeText');

  const btnNewQuote = document.getElementById('btnNewQuote');
  const btnFavorite = document.getElementById('btnFavorite');
  const favIcon = document.getElementById('favIcon');
  const favText = document.getElementById('favText');
  const btnCopy = document.getElementById('btnCopy');

  const favoritesGrid = document.getElementById('favoritesGrid');
  const historyCount = document.getElementById('historyCount');
  const btnRefreshHistory = document.getElementById('btnRefreshHistory');
  const toastContainer = document.getElementById('toastContainer');

  let currentQuote = { quote: '', author: '', source: '' };
  let favoritesList = [];
  let isLoadingQuote = false;

  init();

  async function init() {
    setupEventListeners();
    await loadFavorites();
    await loadQuote('daily');
  }

  function setupEventListeners() {
    btnNewQuote.addEventListener('click', () => {
      loadQuote('random');
    });

    btnFavorite.addEventListener('click', () => {
      favoriteCurrentQuote();
    });

    btnCopy.addEventListener('click', () => {
      if (currentQuote.quote) {
        copyQuoteToClipboard(currentQuote.quote, currentQuote.author);
      }
    });

    btnRefreshHistory.addEventListener('click', () => {
      loadFavorites();
      showToast('Refreshed favorites history', 'success');
    });
  }

  async function loadQuote(type = 'daily') {
    if (isLoadingQuote) return;
    isLoadingQuote = true;
    
    setQuoteLoadingState(true);

    try {
      const url = type === 'random' ? '/api/quote?type=random' : '/api/quote?type=daily';
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();

      if (!data || !data.quote) {
        throw new Error('Invalid quote format received');
      }

      currentQuote = {
        quote: data.quote,
        author: data.author || 'Unknown',
        source: data.source || 'External API'
      };

      quoteText.textContent = currentQuote.quote;
      quoteAuthor.textContent = `— ${currentQuote.author}`;

      if (type === 'daily') {
        badgeText.textContent = 'Quote of the Day';
        quoteBadge.style.borderColor = 'rgba(99, 102, 241, 0.3)';
      } else {
        badgeText.textContent = 'Random Quote';
        quoteBadge.style.borderColor = 'rgba(236, 72, 153, 0.3)';
      }

      updateFavoriteButtonStatus();

    } catch (error) {
      console.error('Failed to fetch quote:', error);
      quoteText.textContent = 'Unable to load a quote. Please try again.';
      quoteAuthor.textContent = '— System Notice';
      showToast('Unable to load quote from server.', 'error');
    } finally {
      isLoadingQuote = false;
      setQuoteLoadingState(false);
    }
  }

  function setQuoteLoadingState(isLoading) {
    if (isLoading) {
      quoteText.style.opacity = '0.5';
      quoteText.textContent = 'Loading inspiring quote...';
      btnNewQuote.disabled = true;
    } else {
      quoteText.style.opacity = '1';
      btnNewQuote.disabled = false;
    }
  }

  function updateFavoriteButtonStatus() {
    const isAlreadyFavorited = favoritesList.some(
      fav => fav.quote === currentQuote.quote && fav.author === currentQuote.author
    );

    if (isAlreadyFavorited) {
      btnFavorite.classList.add('favorited');
      favIcon.textContent = '♥';
      favText.textContent = 'Favorited';
    } else {
      btnFavorite.classList.remove('favorited');
      favIcon.textContent = '♡';
      favText.textContent = 'Favorite';
    }
  }

  async function favoriteCurrentQuote() {
    if (!currentQuote.quote || currentQuote.quote.includes('Unable to load')) {
      showToast('No valid quote to save.', 'warning');
      return;
    }

    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote: currentQuote.quote,
          author: currentQuote.author,
          source: currentQuote.source
        })
      });

      const data = await response.json();

      if (response.status === 201) {
        showToast('Quote saved to favorites!', 'success');
        btnFavorite.classList.add('favorited');
        favIcon.textContent = '♥';
        favText.textContent = 'Favorited';
        await loadFavorites();
      } else if (response.status === 409) {
        showToast('Quote already exists in favorites.', 'warning');
        btnFavorite.classList.add('favorited');
        favIcon.textContent = '♥';
        favText.textContent = 'Favorited';
      } else {
        showToast(data.message || 'Unable to save this quote.', 'error');
      }
    } catch (error) {
      console.error('Error saving favorite:', error);
      showToast('Unable to connect to backend server.', 'error');
    }
  }

  async function loadFavorites() {
    try {
      const response = await fetch('/api/favorites');
      if (response.ok) {
        favoritesList = await response.json();
        renderFavorites();
        updateFavoriteButtonStatus();
      } else if (response.status === 503) {
        favoritesList = [];
        renderFavorites(true, 'Database persistence unavailable. Please configure MONGODB_URI.');
      } else {
        favoritesList = [];
        renderFavorites();
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
      favoritesList = [];
      renderFavorites();
    }
  }

  function renderFavorites(isDbUnavailable = false, customMsg = '') {
    historyCount.textContent = favoritesList.length;
    favoritesGrid.innerHTML = '';

    if (isDbUnavailable) {
      favoritesGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚠️</div>
          <h3>Database Persistence Offline</h3>
          <p>${customMsg || 'Connect MongoDB Atlas to store and view your favorite quotes.'}</p>
        </div>
      `;
      return;
    }

    if (!favoritesList || favoritesList.length === 0) {
      favoritesGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">♡</div>
          <h3>No favorite quotes yet</h3>
          <p>Click the heart button on any quote to save quotes you love to your persistent history.</p>
        </div>
      `;
      return;
    }

    favoritesList.forEach(fav => {
      const card = document.createElement('div');
      card.className = 'fav-card';

      const formattedDate = fav.favoritedAt
        ? new Date(fav.favoritedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })
        : 'Saved';

      card.innerHTML = `
        <div class="fav-card-body">
          <p class="fav-quote-text">“${escapeHtml(fav.quote)}”</p>
        </div>
        <div>
          <p class="fav-quote-author">— ${escapeHtml(fav.author)}</p>
          <div class="fav-card-footer">
            <span class="fav-date">${formattedDate}</span>
            <div class="fav-card-actions">
              <button class="btn btn-tertiary btn-sm btn-copy-fav" title="Copy to clipboard">
                📋 Copy
              </button>
              <button class="btn btn-danger-sm btn-sm btn-delete-fav" title="Remove from favorites">
                🗑️ Remove
              </button>
            </div>
          </div>
        </div>
      `;

      const copyBtn = card.querySelector('.btn-copy-fav');
      copyBtn.addEventListener('click', () => {
        copyQuoteToClipboard(fav.quote, fav.author);
      });

      const deleteBtn = card.querySelector('.btn-delete-fav');
      deleteBtn.addEventListener('click', () => {
        removeFavorite(fav._id);
      });

      favoritesGrid.appendChild(card);
    });
  }

  async function removeFavorite(id) {
    if (!id) return;

    try {
      const response = await fetch(`/api/favorites/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
        showToast('Favorite removed successfully', 'success');
        await loadFavorites();
      } else {
        showToast(data.message || 'Unable to remove favorite.', 'error');
      }
    } catch (error) {
      console.error('Failed to remove favorite:', error);
      showToast('Unable to connect to server to remove favorite.', 'error');
    }
  }

  function copyQuoteToClipboard(text, author) {
    const formatted = `"${text}" — ${author}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(formatted)
        .then(() => {
          showToast('Copied to clipboard!', 'success');
        })
        .catch(() => {
          fallbackCopyToClipboard(formatted);
        });
    } else {
      fallbackCopyToClipboard(formatted);
    }
  }

  function fallbackCopyToClipboard(text) {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        showToast('Copied to clipboard!', 'success');
      } else {
        showToast('Failed to copy text.', 'error');
      }
    } catch (err) {
      showToast('Failed to copy text.', 'error');
    }
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-fade-out');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3200);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
