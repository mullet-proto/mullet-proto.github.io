/* 全站固定按钮：返回原型导航首页。
   每个原型页面在 </body> 前引入：<script src="/assets/proto-home.js"></script>
   在 iframe 内嵌或 ?embed=1 时不显示，避免重复。
   按钮固定在左上角，页面顶部预留 48px 高的空白条，避免遮挡标题。 */
(function () {
  var inFrame = false;
  try { inFrame = window.top !== window.self; } catch (e) { inFrame = true; }
  if (inFrame || new URLSearchParams(location.search).get('embed') === '1') return;
  if (document.getElementById('protoHomeBtn')) return;
  var a = document.createElement('a');
  a.id = 'protoHomeBtn';
  a.href = '/';
  a.title = '返回原型导航首页';
  a.textContent = '← 原型导航';
  a.style.cssText = 'position:fixed;left:12px;top:8px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;background:#1f2329;color:#fff;font:13px/1.2 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:.88';
  a.onmouseenter = function () { a.style.opacity = '1'; };
  a.onmouseleave = function () { a.style.opacity = '.88'; };
  // 给页面顶部留出按钮的位置，避免遮挡页面标题
  var pt = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
  document.body.style.paddingTop = (pt + 48) + 'px';
  // 固定 / 吸顶在左侧的侧边栏同样下移 48px，滚动时不被按钮遮挡
  Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
    var cs = getComputedStyle(el);
    if ((cs.position !== 'fixed' && cs.position !== 'sticky') || cs.display === 'none') return;
    var r = el.getBoundingClientRect();
    if (cs.position === 'sticky') {
      if ((parseFloat(cs.top) || 0) < 48 && r.left < 160 && r.height > 300) {
        el.style.top = '48px';
        el.style.height = 'calc(100vh - 48px)';
      }
      return;
    }
    if (r.top < 48 && r.left < 160 && r.height > 300 && r.width < window.innerWidth * 0.5) {
      el.style.top = (r.top + 48) + 'px';
      el.style.height = 'calc(100vh - ' + (r.top + 48) + 'px)';
    }
  });
  (document.body || document.documentElement).appendChild(a);
})();
