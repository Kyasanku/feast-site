/* When the Bring Home the Feast campaign ends (midnight in Kampala after 31 December 2026).
   After that <html> has the class "over": anything marked .fest hides and anything marked .aft shows. The server uses the same moment in api/_season.js.
   Add ?preview=after to a page to see it as it looks once the campaign is over. */
(function () {
  var END = Date.parse("2027-01-01T00:00:00+03:00"), GRACE = 3600000, h = document.documentElement, fns = [];
  var pre = /[?&]preview=after\b/.test(location.search), skew = 0;
  function now() { return Date.now() + skew; }
  var S = window.SEASON = {
    over: function () { return pre || now() >= END; },
    shut: function () { return pre || now() >= END + GRACE; },
    /* the server's clock corrects a phone with the wrong date; small differences are left alone */
    clock: function (ms) { var d = ms - Date.now(); skew = ms && Math.abs(d) > 120000 ? d : 0; apply(); },
    on: function (fn) { fns.push(fn); fn(); }
  };
  function apply() { h.classList.toggle("over", S.over()); fns.forEach(function (f) { f(); }); }
  apply();
  setInterval(apply, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) apply(); });
})();
