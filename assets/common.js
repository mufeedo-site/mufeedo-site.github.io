window.$ = function (id) { return document.getElementById(id); };
window.toast = function (m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); };
window.copyText = function (s) { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(function () { toast('تم النسخ'); }, function () { var a = document.createElement('textarea'); a.value = s; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast('تم النسخ'); } catch (e) { } a.remove(); }); };
window.fmt = function (n, d) { if (!isFinite(n)) return '—'; return Number(n).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); };
window.fmtBytes = function (b) { if (b < 1024) return b + ' B'; if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'; return (b / 1048576).toFixed(2) + ' MB'; };
window.download = function (blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
window.kv = function (rows) { return rows.map(function (r) { return '<div class="kv"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''); };

/* Mufeedo tool-use tracking (Umami events) */
(function () {
    try {
          var TOOLS = ['age-calculator','bmi-calculator','date-difference','hijri-date','image-compressor','images-to-pdf','loan-calculator','merge-pdf','number-to-words-arabic','password-generator','percentage-calculator','pregnancy-due-date','qr-code-generator','remove-tashkeel','unit-converter','vat-calculator-egypt','word-counter','zakat-calculator','zakhrafa-asm'];
          var parts = location.pathname.replace(/^\/+|\/+$/g, '').split('/');
          var i = parts[0] === 'en' ? 1 : 0;
          var name = parts[i] || '';
          if (TOOLS.indexOf(name) === -1) return;
          var slug = name.replace(/-/g, '_');
          var done = false;
          function fire(action) {
                  if (done) return;
                  done = true;
                  try { if (window.umami && typeof window.umami.track === 'function') window.umami.track('tool_use_' + slug, { action: action }); } catch (e) {}
          }
          window.mufeedoTrackUse = fire;
          function chrome(el) { return !!(el && el.closest && el.closest('header, nav, footer, .site-header, .site-footer, .topbar')); }
          document.addEventListener('click', function (e) {
                  var el = e.target && e.target.closest ? e.target.closest('button, .btn, [role="button"], input[type="submit"]') : null;
                  if (!el || chrome(el)) return;
                  fire('click');
          }, true);
          document.addEventListener('change', function (e) {
                  var t = e.target;
                  if (t && t.tagName === 'INPUT' && t.type === 'file' && !chrome(t)) fire('file');
          }, true);
          document.addEventListener('input', function (e) {
                  var t = e.target;
                  if (t && t.tagName === 'INPUT' && /^(number|text|range)$/.test(t.type) && t.value && !chrome(t)) fire('input');
          }, true);
          var dl = window.download;
          if (typeof dl === 'function') window.download = function () { fire('download'); return dl.apply(this, arguments); };
          var cp = window.copyText;
          if (typeof cp === 'function') window.copyText = function () { fire('copy'); return cp.apply(this, arguments); };
    } catch (e) {}
})();
