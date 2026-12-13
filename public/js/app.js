(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatINR(amount) {
    var num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
  }

  async function requestJson(url, options) {
    var res = await fetch(url, Object.assign({
      headers: { 'Content-Type': 'application/json' }
    }, options || {}));
    var data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  }

  var GymAPI = {
    getState: function () {
      return requestJson('/api/state');
    },
    addMember: function (payload) {
      return requestJson('/api/members', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    markPaid: function (id) {
      return requestJson('/api/members/' + encodeURIComponent(id) + '/pay', {
        method: 'POST',
        body: '{}'
      });
    },
    sendReminder: function (idOrAll) {
      return requestJson('/api/members/' + encodeURIComponent(idOrAll) + '/remind', {
        method: 'POST',
        body: '{}'
      });
    },
    createOffer: function (payload) {
      return requestJson('/api/offers', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    toggleOffer: function (id) {
      return requestJson('/api/offers/' + encodeURIComponent(id) + '/toggle', {
        method: 'POST',
        body: '{}'
      });
    },
    validatePromo: function (code, planId) {
      return requestJson('/api/promo/validate', {
        method: 'POST',
        body: JSON.stringify({ code: code, planId: planId })
      });
    }
  };

  function setupDialogLightDismiss(dialogEl) {
    if (!dialogEl) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var pressedOutside = false;
      var isOutside = function (e) {
        var r = dialogEl.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialogEl.addEventListener('pointerdown', function (e) {
        pressedOutside = isOutside(e);
      });
      dialogEl.addEventListener('pointerup', function (e) {
        if (pressedOutside && isOutside(e)) {
          dialogEl.close();
        }
      });
    }
  }

  var toastTimer = null;
  function showToast(elementId, message) {
    var el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 3400);
  }

  function formatShortDate(isoDate) {
    if (!isoDate) return '';
    var d = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  }

  global.IronPulse = {
    api: GymAPI,
    escapeHtml: escapeHtml,
    formatINR: formatINR,
    formatShortDate: formatShortDate,
    setupDialogLightDismiss: setupDialogLightDismiss,
    showToast: showToast
  };
})(window);
