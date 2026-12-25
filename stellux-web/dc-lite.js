/* dc-lite: a tiny renderer for the STELLUX static preview pages.
   Reads <template id="dc">, the <script type="text/x-dc"> Component, and renders into #dc-root. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { Object.assign(this.state, typeof p === 'function' ? p(this.state) : p); schedule(); }
    forceUpdate() { schedule(); }
  }
  window.DCLogic = DCLogic;

  const SVG = 'http://www.w3.org/2000/svg';
  const tpl = document.getElementById('dc');
  const root = document.getElementById('dc-root');
  const code = document.querySelector('script[type="text/x-dc"]').textContent;
  const Component = new Function('DCLogic', code + '\nreturn Component;')(DCLogic);
  const inst = new Component({});

  const helmet = tpl.content.querySelector('helmet');
  if (helmet) {
    Array.from(helmet.childNodes).forEach(function (n) {
      if (n.nodeType !== 1) return;
      if (n.localName === 'style') { const s = document.createElement('style'); s.textContent = n.textContent; document.head.appendChild(s); }
      else if (n.localName === 'link') { const l = document.createElement('link'); Array.from(n.attributes).forEach(function (a) { l.setAttribute(a.name, a.value); }); document.head.appendChild(l); }
    });
    helmet.remove();
  }

  function get(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
  }
  function interp(str, scope) {
    const whole = str.match(/^\s*\{\{([^}]+)\}\}\s*$/);
    if (whole) return get(whole[1], scope);
    return str.replace(/\{\{([^}]+)\}\}/g, function (_, p) { const v = get(p, scope); return v == null ? '' : v; });
  }
  function holePath(v) { return v.replace(/[{}]/g, ''); }

  function build(node, scope, out) {
    if (node.nodeType === 3) {
      const v = interp(node.nodeValue, scope);
      out.appendChild(document.createTextNode(v == null ? '' : String(v)));
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-for') {
      const list = get(holePath(node.getAttribute('list') || ''), scope) || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach(function (it, i) {
        const s = Object.create(scope); s[as] = it; s.$index = i;
        node.childNodes.forEach(function (c) { build(c, s, out); });
      });
      return;
    }
    if (tag === 'sc-if') {
      if (get(holePath(node.getAttribute('value') || ''), scope)) node.childNodes.forEach(function (c) { build(c, scope, out); });
      return;
    }
    const el = node.namespaceURI === SVG ? document.createElementNS(SVG, tag) : document.createElement(tag);
    Array.from(node.attributes).forEach(function (a) {
      if (a.name.indexOf('hint-') === 0) return;
      const v = interp(a.value, scope);
      if (a.name.indexOf('on') === 0 && typeof v === 'function') { el.addEventListener(a.name.slice(2).toLowerCase(), v); return; }
      if (v === false || v == null) return;
      el.setAttribute(a.name, v === true ? '' : v);
    });
    node.childNodes.forEach(function (c) { build(c, scope, el); });
    out.appendChild(el);
  }

  let queued = false;
  function render() {
    queued = false;
    const vals = inst.renderVals ? inst.renderVals() : {};
    const frag = document.createDocumentFragment();
    tpl.content.childNodes.forEach(function (c) { build(c, vals, frag); });
    root.replaceChildren(frag);
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(render); } }
  render();
})();
