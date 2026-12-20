// Banaokuch3D Admin - Customer Reviews (DM Feedback) Management

let adminReviewsCache = [];

function resetReviewForm() {
  const form = document.getElementById('review-create-form');
  if (form) form.reset();
  const imgUrlInput = document.getElementById('review-image-url');
  const previewWrap = document.getElementById('review-image-preview-wrap');
  const previewImg = document.getElementById('review-image-preview');
  const statusEl = document.getElementById('review-upload-status');
  if (imgUrlInput) imgUrlInput.value = '';
  if (previewWrap) previewWrap.style.display = 'none';
  if (previewImg) previewImg.src = '';
  if (statusEl) {
    statusEl.innerText = 'Upload customer DM screenshot or setup photo';
    statusEl.style.color = '#64748b';
  }
}

function updateReviewImagePreview(url) {
  const previewWrap = document.getElementById('review-image-preview-wrap');
  const previewImg = document.getElementById('review-image-preview');
  if (!previewWrap || !previewImg) return;
  if (url) {
    previewImg.src = getImageUrl(url);
    previewWrap.style.display = 'block';
  } else {
    previewImg.src = '';
    previewWrap.style.display = 'none';
  }
}

async function handleReviewImageUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const statusEl = document.getElementById('review-upload-status');
  const imgUrlInput = document.getElementById('review-image-url');

  if (statusEl) {
    statusEl.innerText = 'Uploading DM photo...';
    statusEl.style.color = '#2563eb';
  }

  try {
    const preparedFile = typeof convertImageToWebpFile === 'function'
      ? await convertImageToWebpFile(file)
      : file;
    const formData = new FormData();
    formData.append('file', preparedFile);
    const headers = getAdminHeaders();
    delete headers['Content-Type'];

    const res = await fetch(`${API_BASE_URL}/upload?folder=reviews`, {
      method: 'POST',
      headers,
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Upload failed');

    if (imgUrlInput) imgUrlInput.value = data.url;
    updateReviewImagePreview(data.url);
    if (statusEl) {
      statusEl.innerText = `Uploaded (${data.storage || 'ready'})`;
      statusEl.style.color = '#16a34a';
    }
    showToast('DM feedback photo uploaded!');
  } catch (err) {
    console.error('Review image upload error:', err);
    if (statusEl) {
      statusEl.innerText = err.message || 'Upload failed';
      statusEl.style.color = '#dc2626';
    }
    showToast(err.message || 'Failed to upload image', 'error');
  }
}

async function loadReviews(showLoader = true) {
  const grid = document.getElementById('reviews-list-grid');
  const countBadge = document.getElementById('reviews-count-badge');
  if (showLoader && grid) {
    grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 32px; color: #64748b; font-size: 13px;">Loading customer reviews...</div>';
  }

  try {
    const res = await fetch(`${API_BASE_URL}/reviews`, {
      headers: getAdminHeaders()
    });
    if (!res.ok) throw new Error('Failed to load reviews');
    const reviews = await res.json();
    adminReviewsCache = Array.isArray(reviews) ? reviews : [];
    if (countBadge) {
      countBadge.innerText = `${adminReviewsCache.length} Review${adminReviewsCache.length === 1 ? '' : 's'}`;
    }
    renderReviewsGrid(adminReviewsCache);
  } catch (err) {
    console.error('Load reviews error:', err);
    if (grid) {
      grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 32px; color: #dc2626; font-size: 13px;">Failed to load customer reviews.</div>';
    }
  }
}

function renderReviewsGrid(reviews) {
  const grid = document.getElementById('reviews-list-grid');
  if (!grid) return;

  if (!reviews || reviews.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px 20px; border: 1px dashed #cbd5e1; border-radius: 12px; color: #64748b;">
        <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">No DM reviews uploaded yet</div>
        <div style="font-size: 12px;">Upload a customer DM feedback photo on the left — storefront currently displays starter showcase cards until you add your first review.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = reviews.map(rev => {
    const stars = '★'.repeat(Math.max(1, Math.min(5, Number(rev.rating) || 5)));
    const imgSrc = getImageUrl(rev.image);
    return `
      <div style="border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff; display: flex; flex-direction: column; box-shadow: 0 1px 2px rgba(0,0,0,0.04);">
        <div style="position: relative; aspect-ratio: 1 / 1; background: #09090b; overflow: hidden;">
          <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(rev.name)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.src='https://placehold.co/400x400?text=DM+Review';" />
          <span style="position: absolute; top: 8px; left: 8px; background: rgba(0,0,0,0.78); color: #fcd34d; font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 3px 8px; border-radius: 999px;">
            ${escapeHTML(rev.badge || 'Verified DM')}
          </span>
          <span style="position: absolute; bottom: 8px; left: 8px; background: rgba(255,255,255,0.95); color: #0f172a; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px;">
            <span style="color: #f59e0b;">${stars}</span> (${Number(rev.rating) || 5}.0)
          </span>
        </div>
        <div style="padding: 12px; display: flex; flex-direction: column; gap: 6px; flex: 1;">
          <p style="margin: 0; font-size: 12px; color: #1e293b; font-weight: 600; line-height: 1.4;">"${escapeHTML(rev.short_review)}"</p>
          <div style="font-size: 11px; color: #0f172a; font-weight: 800; margin-top: auto; padding-top: 6px; border-top: 1px solid #f1f5f9;">
            ${escapeHTML(rev.name)} <span style="color: #64748b; font-weight: 500;">• ${escapeHTML(rev.location || 'India')}</span>
          </div>
          <div style="font-size: 11px; color: #047857; font-weight: 700;">
            ${escapeHTML(rev.product)}
          </div>
          <button
            type="button"
            onclick="handleDeleteReview('${escapeHTML(rev.id)}')"
            style="margin-top: 6px; width: 100%; background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; border-radius: 8px; padding: 6px 10px; font-size: 11px; font-weight: 700; cursor: pointer;"
          >
            Remove Review
          </button>
        </div>
      </div>
    `;
  }).join('');
}

async function handleReviewSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-submit-review');
  const name = document.getElementById('review-name')?.value.trim() || '';
  const location = document.getElementById('review-location')?.value.trim() || 'India';
  const product = document.getElementById('review-product')?.value.trim() || '';
  const badge = document.getElementById('review-badge')?.value.trim() || 'Verified DM';
  const rating = parseInt(document.getElementById('review-rating')?.value || '5', 10);
  const shortReview = document.getElementById('review-short-text')?.value.trim() || '';
  const image = document.getElementById('review-image-url')?.value.trim() || '';

  if (!image) {
    showToast('Please upload a DM screenshot / customer setup photo first', 'error');
    return;
  }
  if (!name || !product || !shortReview) {
    showToast('Please fill in customer name, product, and short review', 'error');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerText = 'Publishing...';
  }

  try {
    const res = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: getAdminHeaders(),
      body: JSON.stringify({
        name,
        location,
        product,
        badge,
        rating: isNaN(rating) ? 5 : rating,
        short_review: shortReview,
        image
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Failed to publish review');

    showToast('Customer review published to storefront!');
    resetReviewForm();
    await loadReviews(false);
  } catch (err) {
    console.error('Publish review error:', err);
    showToast(err.message || 'Failed to publish review', 'error');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerText = 'Publish Review to Storefront';
    }
  }
}

async function handleDeleteReview(reviewId) {
  if (!reviewId) return;
  if (!confirm('Remove this customer review from the storefront?')) return;

  try {
    const res = await fetch(`${API_BASE_URL}/reviews/${encodeURIComponent(reviewId)}`, {
      method: 'DELETE',
      headers: getAdminHeaders()
    });
    if (!res.ok) {
      let msg = 'Failed to delete review';
      try {
        const d = await res.json();
        if (d.detail) msg = d.detail;
      } catch (_) {}
      throw new Error(msg);
    }
    showToast('Customer review removed!');
    await loadReviews(false);
  } catch (err) {
    console.error('Delete review error:', err);
    showToast(err.message || 'Failed to remove review', 'error');
  }
}

function setupReviewsListeners() {
  const form = document.getElementById('review-create-form');
  const fileInput = document.getElementById('review-image-file');
  const urlInput = document.getElementById('review-image-url');
  const refreshBtn = document.getElementById('btn-refresh-reviews');

  if (form) form.addEventListener('submit', handleReviewSubmit);
  if (fileInput) fileInput.addEventListener('change', handleReviewImageUpload);
  if (urlInput) {
    urlInput.addEventListener('input', (e) => updateReviewImagePreview(e.target.value.trim()));
  }
  if (refreshBtn) refreshBtn.addEventListener('click', () => loadReviews(true));
}
