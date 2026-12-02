/* ==========================================================
   DAEMI — config + logică comună pentru toate paginile
   ----------------------------------------------------------
   AICI modifici mesele, zonele și programul. Tot site-ul
   (prima pagină, rezervări) se generează din lista de mai jos.
   ========================================================== */
(function(){
  "use strict";

  var ZONES = [
    { id:"oldskool", name:"Old School", short:"Old School",
      vibe:"Lemn, alamă, lumină caldă de bec. Biliard ca pe vremuri." },
    { id:"miami", name:"Miami", short:"Miami",
      vibe:"Neoane roz și turcoaz, vibe de vineri seara toată săptămâna." }
  ];

  var TYPES = {
    biliard:  { one:"masă de biliard",   many:"mese de biliard",   label:"Biliard" },
    pingpong: { one:"masă de ping-pong", many:"mese de ping-pong", label:"Ping-pong" },
    darts:    { one:"tablă de darts",    many:"table de darts",    label:"Darts" }
  };

  /* ---- MESELE ----
     zone: "oldskool" sau "miami"
     type: "biliard" | "pingpong" | "darts"
     nr:   numărul afișat pe masă (unic în zona ei)
     Adaugi/ștergi o linie = apare/dispare masa peste tot pe site.
     !! Împărțirea de mai jos e provizorie, până confirmă patronul. */
  var TABLES = [
    { id:"os-biliard-1", zone:"oldskool", type:"biliard",  nr:1 },
    { id:"os-biliard-2", zone:"oldskool", type:"biliard",  nr:2 },
    { id:"os-darts-1",   zone:"oldskool", type:"darts",    nr:3 },

    { id:"mi-biliard-1", zone:"miami",    type:"biliard",  nr:1 },
    { id:"mi-pingpong-1",zone:"miami",    type:"pingpong", nr:2 },
    { id:"mi-pingpong-2",zone:"miami",    type:"pingpong", nr:3 }
  ];

  /* ---- PROGRAM ----
     index = ziua săptămânii (0 = duminică ... 6 = sâmbătă)
     [deschidere, închidere] în ore; peste 24 = după miezul nopții
     (25 = 01:00, 27 = 03:00). Ultimul slot rezervabil = închidere - 1. */
  var HOURS = [
    [16, 24], // duminică   16:00 – 00:00
    [17, 25], // luni       17:00 – 01:00
    [17, 25], // marți
    [17, 25], // miercuri
    [17, 25], // joi
    [17, 27], // vineri     17:00 – 03:00
    [17, 27]  // sâmbătă
  ];

  /* ---- STOCARE REZERVĂRI ----
     Deocamdată în browserul vizitatorului (localStorage).
     Când avem server/hosting, se schimbă DOAR funcțiile de aici. */
  var STORE_KEY = "daemi-rezervari-v2";
  var store = {
    all: function(){
      try{
        var s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
        return (s && typeof s === "object") ? s : {};
      }catch(e){ return {}; }
    },
    isTaken: function(key){ return !!store.all()[key]; },
    add: function(key, booking){
      var s = store.all();
      if(s[key]) return false;           // deja ocupat
      s[key] = booking;
      try{ localStorage.setItem(STORE_KEY, JSON.stringify(s)); }catch(e){ return false; }
      return true;
    }
  };

  function zoneById(id){ return ZONES.filter(function(z){ return z.id === id; })[0] || null; }
  function tablesIn(zoneId){ return TABLES.filter(function(t){ return t.zone === zoneId; }); }

  /* "2 mese de biliard · 1 tablă de darts" */
  function zoneSummary(zoneId){
    var counts = {}, order = [];
    tablesIn(zoneId).forEach(function(t){
      if(!counts[t.type]){ counts[t.type] = 0; order.push(t.type); }
      counts[t.type]++;
    });
    return order.map(function(type){
      var n = counts[type], T = TYPES[type];
      return n + " " + (n === 1 ? T.one : T.many);
    }).join(" · ");
  }

  window.DAEMI = {
    ZONES:ZONES, TYPES:TYPES, TABLES:TABLES, HOURS:HOURS,
    store:store, zoneById:zoneById, tablesIn:tablesIn, zoneSummary:zoneSummary
  };

  /* ---------- comune pe toate paginile ---------- */
  document.addEventListener("DOMContentLoaded", function(){
    Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function(el){
      el.textContent = new Date().getFullYear();
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-zone-summary]"), function(el){
      el.textContent = zoneSummary(el.getAttribute("data-zone-summary"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-zone-count]"), function(el){
      el.textContent = String(tablesIn(el.getAttribute("data-zone-count")).length);
    });

    var navToggle = document.getElementById("navToggle");
    var navLinks = document.getElementById("navLinks");
    if(navToggle && navLinks){
      navToggle.addEventListener("click", function(){
        var open = navLinks.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
      Array.prototype.forEach.call(navLinks.querySelectorAll("a"), function(a){
        a.addEventListener("click", function(){
          setTimeout(function(){
            navLinks.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
          }, 0);
        });
      });
    }

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var targets = document.querySelectorAll("[data-reveal]");
    if("IntersectionObserver" in window && !reduce && targets.length){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting){ en.target.classList.add("is-visible"); io.unobserve(en.target); }
        });
      }, {threshold:.12, rootMargin:"0px 0px -40px 0px"});
      Array.prototype.forEach.call(targets, function(el){
        el.classList.add("reveal");
        var d = el.getAttribute("data-reveal");
        if(d) el.style.transitionDelay = d + "s";
        io.observe(el);
      });
    }
  });
})();
