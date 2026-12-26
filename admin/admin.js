(function () {
  // ----- repeaters: add / remove / move -----
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    var item = b.closest('.rep-item');
    if (b.classList.contains('add')) {
      var rep = b.closest('.rep');
      var tpl = rep.querySelector(':scope > template');
      var list = rep.querySelector(':scope > .rep-items');
      list.appendChild(tpl.content.cloneNode(true));
      var last = list.lastElementChild; var f = last && last.querySelector('input,textarea');
      if (f) f.focus();
    } else if (item && b.classList.contains('del')) {
      if (confirm('حذف هذا العنصر؟')) item.remove();
    } else if (item && b.classList.contains('up')) {
      if (item.previousElementSibling) item.parentNode.insertBefore(item, item.previousElementSibling);
    } else if (item && b.classList.contains('down')) {
      if (item.nextElementSibling) item.parentNode.insertBefore(item.nextElementSibling, item);
    }
  });

  // ----- serialize nested data-k fields into JSON -----
  function owner(d) { var p = d.parentElement; return p ? p.closest('[data-k]') : null; }
  function walk(el, isRoot) {
    var out = {};
    el.querySelectorAll('[data-k]').forEach(function (d) {
      var o = owner(d);
      if (isRoot ? o !== null : o !== el) return;
      out[d.getAttribute('data-k')] = value(d);
    });
    return out;
  }
  function value(d) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(d.tagName)) return d.value;
    if (d.classList.contains('rep')) {
      var arr = [];
      d.querySelectorAll(':scope > .rep-items > .rep-item').forEach(function (it) {
        var inner = it.querySelector('[data-k="_"]');
        arr.push(inner ? value(inner) : '');
      });
      return arr;
    }
    return walk(d, false);
  }
  document.querySelectorAll('form[data-editor]').forEach(function (form) {
    form.addEventListener('submit', function () {
      form.querySelector('[name=payload]').value = JSON.stringify(walk(form.querySelector('[data-root]'), true));
    });
  });

  // ----- logo lists -----
  document.querySelectorAll('form[data-logos]').forEach(function (form) {
    form.addEventListener('change', function (ev) {
      var inp = ev.target;
      if (inp.type !== 'file' || !inp.files || !inp.files[0]) return;
      var thumb = inp.closest('.logo-row').querySelector('.thumb');
      var url = URL.createObjectURL(inp.files[0]);
      thumb.innerHTML = ''; var img = document.createElement('img'); img.src = url; img.alt = ''; thumb.appendChild(img);
    });
    form.addEventListener('submit', function () {
      var rows = [];
      form.querySelectorAll('.rep-items > .logo-row').forEach(function (row, i) {
        var g = function (k) { return row.querySelector('[data-l="' + k + '"]'); };
        var file = g('file'); file.name = 'file_' + i;
        rows.push({ logo: g('logo').value, ar: g('ar').value, en: g('en').value, fi: i });
      });
      form.querySelector('[name=payload]').value = JSON.stringify(rows);
    });
  });

  // ----- warn before leaving with unsaved edits -----
  var dirty = false;
  document.querySelectorAll('form.editor').forEach(function (f) {
    f.addEventListener('input', function () { dirty = true; });
    f.addEventListener('click', function (e) { if (e.target.closest('.rep-tools,.add')) dirty = true; });
    f.addEventListener('submit', function () { dirty = false; });
  });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
})();
