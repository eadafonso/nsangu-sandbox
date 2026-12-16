/* Aplica o tema antes de a página aparecer (evita o piscar). "auto" segue o sistema. */
(function(){
  var pref = "auto";
  try { pref = localStorage.getItem("nsg-theme") || "auto"; } catch (e) {}
  var dark = pref === "dark" || (pref === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme-pref", pref);
})();
