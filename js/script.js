// ===== ChaloChale Travel App =====
// Vanilla JS + Bootstrap 5.3 + localStorage. No frameworks.

"use strict";

var $ = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

// ---------- localStorage helpers ----------
var store = {
  get: function (key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  },
  set: function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
  }
};
var LS_USER = "cc_user";
var LS_WISHLIST = "cc_wishlist";
var LS_BOOKINGS = "cc_bookings";

function getUser() {
  var u = store.get(LS_USER, null);
  if (u) return u;
  try {
    var sv = sessionStorage.getItem(LS_USER);
    return sv ? JSON.parse(sv) : null;
  } catch (e) { return null; }
}
function setUserSession(userObj, remember) {
  if (!userObj) {
    store.set(LS_USER, null);
    try { sessionStorage.removeItem(LS_USER); } catch (e) { }
    return;
  }
  if (remember === false) {
    store.set(LS_USER, null);
    try { sessionStorage.setItem(LS_USER, JSON.stringify(userObj)); } catch (e) { }
  } else {
    store.set(LS_USER, userObj);
    try { sessionStorage.removeItem(LS_USER); } catch (e) { }
  }
}
function getWishlist() { return store.get(LS_WISHLIST, []); }
function getBookings() { return store.get(LS_BOOKINGS, []); }

// ---------- Trip data for Quick View ----------
var TRIPS = {
  kerala: {
    name: "Kerala Backwaters", image: "./images/kerala.jpg", category: "Nature",
    price: 12999, duration: "4N / 5D", rating: 4.8, bestTime: "September to March",
    inclusions: ["Deluxe houseboat stay", "Daily breakfast & dinner", "All sightseeing", "Airport transfers"],
    exclusions: ["Flights", "Personal expenses", "Tips and porterage"],
    itinerary: [
      ["Day 1", "Arrival in Kochi", "Airport pickup and transfer to your hotel. Evening Kathakali performance."],
      ["Day 2", "Munnar", "Drive to Munnar. Tea garden visit and spice plantation tour."],
      ["Day 3", "Alleppey Houseboat", "Board your private houseboat. Backwater cruise with village walk."],
      ["Day 4", "Kumarakom", "Lagoon cruise and bird sanctuary visit. Traditional Kathakali dinner."],
      ["Day 5", "Departure", "Leisure morning, then transfer to the airport for your flight home."]
    ]
  },
  ladakh: {
    name: "Ladakh Adventure", image: "./images/ladakh.jpg", category: "Mountains",
    price: 24999, duration: "7N / 8D", rating: 4.9, bestTime: "May to September",
    inclusions: ["Inner-line permits", "3-star stays + camping", "Oxygen-equipped vehicles", "Local guides"],
    exclusions: ["Flights to Leh", "Personal expenses", "Travel insurance"],
    itinerary: [
      ["Day 1", "Arrival in Leh", "Acclimatisation day. Light walk around Leh market."],
      ["Day 2", "Nubra Valley", "Cross Khardung La. Diskit monastery and sand dunes."],
      ["Day 3", "Hunder", "Bactrian camel safari and Shyok river picnic."],
      ["Day 4", "Pangong Lake", "Drive to Pangong Tso. Overnight camp near the lake."],
      ["Day 5", "Pangong to Leh", "Return via Chang La. Sunset at Magnetic Hill."],
      ["Day 6", "Thiksey & Hemis", "Monastery visits and Hemis festival (seasonal)."],
      ["Day 7", "Leh Sightseeing", "Leh Palace, Shanti Stupa and river raft briefing."],
      ["Day 8", "Departure", "Transfer to Leh airport for your onward journey."]
    ]
  },
  goa: {
    name: "Goa Beach Blast", image: "./images/goa.jpg", category: "Beach",
    price: 9999, duration: "3N / 4D", rating: 4.7, bestTime: "November to February",
    inclusions: ["Beachside 3-star hotel", "Water sports voucher", "Sunset cruise", "Airport transfers"],
    exclusions: ["Flights", "Alcohol and casino entry", "Personal expenses"],
    itinerary: [
      ["Day 1", "Arrival in Goa", "Check-in and free evening at Calangute beach."],
      ["Day 2", "North Goa", "Water sports morning, Anjuna flea market and evening cruise."],
      ["Day 3", "South Goa", "Old Goa churches, Basilica of Bom Jesus and spice farm."],
      ["Day 4", "Departure", "Beach morning, then airport transfer."]
    ]
  },
  rajasthan: {
    name: "Royal Rajasthan", image: "./images/jaipur.jpg", category: "Heritage",
    price: 17999, duration: "5N / 6D", rating: 4.6, bestTime: "October to March",
    inclusions: ["Heritage havelis", "All monument tickets", "Camel safari + dinner", "Private cab"],
    exclusions: ["Flights", "Personal shopping", "Tips"],
    itinerary: [
      ["Day 1", "Jaipur Arrival", "Amber Fort, City Palace and Hawa Mahal."],
      ["Day 2", "Jaipur", "Jantar Mantar, Nahargarh Fort and local bazaars."],
      ["Day 3", "Pushkar", "Brahma Temple, lake ghats and evening aarti."],
      ["Day 4", "Udaipur", "City Palace, Lake Pichola boat ride and City Walk."],
      ["Day 5", "Udaipur", "Jag Mandir, Sajjangarh Fort and royal dinner."],
      ["Day 6", "Departure", "Transfer to Udaipur airport or railway station."]
    ]
  },
  varanasi: {
    name: "Varanasi Spiritual Weekend", image: "./images/varanasiAIGenertaed.jpg", category: "Heritage",
    price: 6999, duration: "2N / 3D", rating: 4.7, bestTime: "October to March",
    inclusions: ["Ghat-side hotel", "Dawn boat ride", "Local guide 2 days", "Breakfast"],
    exclusions: ["Flights / trains", "Personal expenses", "Boat ride extras"],
    itinerary: [
      ["Day 1", "Ghats Walk", "Evening Ganga aarti at Dashashwamedh Ghat and night market."],
      ["Day 2", "Sarnath & Temples", "Sunrise boat ride, Kashi Vishwanath and Sarnath stupa."],
      ["Day 3", "Departure", "Sunrise ghat walk and transfer out of Varanasi."]
    ]
  },
  himalayas: {
    name: "Himalayan Escape", image: "./images/mountains.jpg", category: "Mountains",
    price: 19999, duration: "6N / 7D", rating: 4.8, bestTime: "March to June, Sept–Nov",
    inclusions: ["Hill-view rooms", "Paragliding voucher", "All cab transfers", "2 breakfasts daily"],
    exclusions: ["Flights", "Adventure activity extras", "Personal expenses"],
    itinerary: [
      ["Day 1", "Delhi to Shimla", "Scenic drive through the hills. Mall Road evening."],
      ["Day 2", "Kufri & Jakhoo", "Kufri snow point, Jakhoo temple and ridge walk."],
      ["Day 3", "Manali", "Rohtang pass (seasonal) and Solang valley paragliding."],
      ["Day 4", "Manali", "Hadimba temple, old Manali cafes and river activities."],
      ["Day 5", "Leh Road Trip", "Over Rohtang to Leh with overnight halt."],
      ["Day 6", "Leh", "Pangong day trip or local monastery circuit."],
      ["Day 7", "Departure", "Leh airport or drive back to Manali."]
    ]
  },
  agra: {
    name: "Agra & Taj Mahal", image: "./images/agra.jpg", category: "Heritage",
    price: 8999, duration: "2N / 3D", rating: 4.8, bestTime: "October to March",
    inclusions: ["Taj Mahal entry", "Agra Fort ticket", "Hotel with breakfast", "City transfers"],
    exclusions: ["Flights / trains", "Monument guide (optional extra)", "Personal expenses"],
    itinerary: [
      ["Day 1", "Arrival & Agra Fort", "Check-in, then explore Agra Fort and Itimad-ud-Daulah."],
      ["Day 2", "Taj Mahal", "Sunrise Taj visit, Mehtab Bagh sunset and local crafts."],
      ["Day 3", "Departure", "Fatehpur Sikri visit (seasonal) and transfer out."]
    ]
  },
  beaches: {
    name: "Beach Getaways", image: "./images/beaches.jpg", category: "Beach",
    price: 10999, duration: "3N / 4D", rating: 4.5, bestTime: "November to February",
    inclusions: ["Beach resort stay", "Seafood dinner", "Water sports", "Transfers"],
    exclusions: ["Flights", "Water sports extras", "Personal expenses"],
    itinerary: [
      ["Day 1", "Arrival", "Check-in and beachside evening."],
      ["Day 2", "Water Sports", "Snorkelling, jet ski and banana boat session."],
      ["Day 3", "Island Hopping", "Boat trip to nearby islands and seafood lunch."],
      ["Day 4", "Departure", "Leisure morning and airport transfer."]
    ]
  },
  hills: {
    name: "Hill Stations", image: "./images/mountains.jpg", category: "Mountains",
    price: 10499, duration: "4N / 5D", rating: 4.8, bestTime: "March to June, Oct–Dec",
    inclusions: ["Pine-forest stays", "Trek guide", "All transfers", "Breakfast"],
    exclusions: ["Flights", "Trek permits (extra)", "Personal expenses"],
    itinerary: [
      ["Day 1", "Arrival", "Check-in and Mall Road evening."],
      ["Day 2", "Valley Views", "Trek to nearby viewpoint and cafe hopping."],
      ["Day 3", "Adventure Day", "Zip-lining and river rafting options."],
      ["Day 4", "Local Culture", "Temple visit and handicraft market."],
      ["Day 5", "Departure", "Scenic drive down and transfer out."]
    ]
  },
  nature: {
    name: "Nature & Wildlife", image: "./images/nature.webp", category: "Nature",
    price: 11999, duration: "3N / 4D", rating: 4.7, bestTime: "October to March",
    inclusions: ["Eco-resort stay", "Safari booking", "Naturalist guide", "All meals"],
    exclusions: ["Flights", "Camera fees", "Personal expenses"],
    itinerary: [
      ["Day 1", "Arrival", "Check-in and evening nature walk."],
      ["Day 2", "Safari Day", "Morning and afternoon wildlife safaris with naturalist."],
      ["Day 3", "Wetlands", "Boat safari and birdwatching session."],
      ["Day 4", "Departure", "Dawn walk and transfer to airport."]
    ]
  }
};

// ---------- Shared UI injection ----------
var SHARED_HTML =
  '<div class="modal fade" id="authModal" tabindex="-1">' +
  '<div class="modal-dialog modal-dialog-centered">' +
  '<div class="modal-content">' +
  '<div class="modal-header border-0 pb-0">' +
  '<ul class="nav nav-tabs auth-tabs w-100" id="authTabs" role="tablist">' +
  '<li class="nav-item flex-fill"><button class="nav-link active w-100" data-bs-toggle="tab" data-bs-target="#tabSignin" type="button">Sign In</button></li>' +
  '<li class="nav-item flex-fill"><button class="nav-link w-100" data-bs-toggle="tab" data-bs-target="#tabRegister" type="button">Register</button></li>' +
  '</ul>' +
  '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
  '</div>' +
  '<div class="modal-body pt-3">' +
  '<div class="tab-content">' +
  '<div class="tab-pane fade show active" id="tabSignin">' +
  '<div class="alert alert-danger py-2 small d-none" id="siError" role="alert"></div>' +
  '<form id="signinForm" novalidate>' +
  '<div class="mb-3"><label for="siEmail" class="form-label fw-semibold">Email</label><input type="email" class="form-control" id="siEmail" autocomplete="email" required><div class="invalid-feedback">Enter a valid email.</div></div>' +
  '<div class="mb-3"><label for="siPass" class="form-label fw-semibold">Password</label><input type="password" class="form-control" id="siPass" minlength="4" autocomplete="current-password" required><div class="invalid-feedback">Min 4 characters.</div></div>' +
  '<button type="submit" class="btn btn-warning w-100 fw-semibold">Sign In</button>' +
  '</form>' +
  '</div>' +
  '<div class="tab-pane fade" id="tabRegister">' +
  '<div class="alert alert-danger py-2 small d-none" id="rgError" role="alert"></div>' +
  '<form id="registerForm" novalidate>' +
  '<div class="mb-3"><label for="rgName" class="form-label fw-semibold">Full Name</label><input type="text" class="form-control" id="rgName" autocomplete="name" required><div class="invalid-feedback">Enter your name.</div></div>' +
  '<div class="mb-3"><label for="rgEmail" class="form-label fw-semibold">Email</label><input type="email" class="form-control" id="rgEmail" autocomplete="email" required><div class="invalid-feedback">Enter a valid email.</div></div>' +
  '<div class="mb-3"><label for="rgPass" class="form-label fw-semibold">Password</label><input type="password" class="form-control" id="rgPass" minlength="4" autocomplete="new-password" required><div class="invalid-feedback">Min 4 characters.</div></div>' +
  '<button type="submit" class="btn btn-warning w-100 fw-semibold">Create Account</button>' +
  '</form>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '<div class="offcanvas offcanvas-end" tabindex="-1" id="tripsOffcanvas" aria-labelledby="tripsOffcanvasLabel">' +
  '<div class="offcanvas-header">' +
  '<h5 class="offcanvas-title fw-bold" id="tripsOffcanvasLabel"><i class="fa-solid fa-suitcase-rolling me-2"></i>My Trips</h5>' +
  '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>' +
  '</div>' +
  '<div class="offcanvas-body" id="tripsOffcanvasBody"></div>' +
  '</div>' +
  '<div class="modal fade" id="quickViewModal" tabindex="-1">' +
  '<div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">' +
  '<div class="modal-content">' +
  '<div class="modal-header border-0">' +
  '<h5 class="modal-title fw-bold" id="qvTitle">Trip Details</h5>' +
  '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
  '</div>' +
  '<div class="modal-body" id="qvBody"></div>' +
  '<div class="modal-footer border-0 pt-0">' +
  '<a href="#" class="btn btn-warning fw-semibold" id="qvBookBtn">Book This Trip</a>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '<div class="toast-container position-fixed bottom-0 start-0 p-3 z-3">' +
  '<div id="ccToast" class="toast align-items-center text-bg-dark border-0" role="status" aria-live="polite" aria-atomic="true">' +
  '<div class="d-flex">' +
  '<div class="toast-body" id="ccToastBody"></div>' +
  '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>' +
  '</div>' +
  '</div>' +
  '</div>' +
  '<button type="button" class="back-to-top" id="backToTop" aria-label="Back to top"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button>';

function injectSharedUI() {
  if (!$("#authModal") && document.body) {
    var wrap = document.createElement("div");
    wrap.innerHTML = SHARED_HTML;
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  }
}

function showToast(msg) {
  var el = $("#ccToast");
  var body = $("#ccToastBody");
  if (!el || !body || !window.bootstrap) return;
  body.textContent = msg;
  bootstrap.Toast.getOrCreateInstance(el, { delay: 2400 }).show();
}

// ---------- Navbar auth state ----------
function showInlineError(el, msg) {
  if (!el) return;
  if (!msg) {
    el.textContent = "";
    el.classList.add("d-none");
  } else {
    el.textContent = msg;
    el.classList.remove("d-none");
  }
}

function getSafeRedirectUrl() {
  var params = new URLSearchParams(window.location.search);
  var redir = params.get("redirect");
  if (redir && /^[a-zA-Z0-9_-]+\.html(\?[^#]*)?$/.test(redir)) {
    return redir;
  }
  return "index.html";
}

function logoutUser() {
  setUserSession(null);
  location.reload();
}

function updateAuthUI() {
  var user = getUser();
  var isLoggedIn = !!(user && user.name);

  // Toggle Sign Up / Login nav buttons & links across all pages
  $$("#navLoginLink, #navSignupLink").forEach(function (el) {
    el.classList.toggle("d-none", isLoggedIn);
  });
  $$("#navbarNav a[href='signup.html'], #navbarNav a[href='login.html']").forEach(function (link) {
    var navItem = link.closest(".nav-item");
    if (navItem) navItem.classList.toggle("d-none", isLoggedIn);
  });

  // Legacy button support if present on any page
  var signupBtn = $("#signupBtn");
  var loginBtn = $("#loginBtn");
  if (signupBtn) signupBtn.classList.toggle("d-none", isLoggedIn);
  if (loginBtn) loginBtn.classList.toggle("d-none", isLoggedIn);

  // Render or remove user dropdown in navbar action container
  var tripsBtn = $("#myTripsBtn");
  var actionWrap = $("#navActions") || (tripsBtn ? tripsBtn.closest("li") : $("#navbarNav .navbar-nav"));
  var existingDd = $("#navUserDropdown");

  if (isLoggedIn && actionWrap) {
    if (!existingDd) {
      var dd = document.createElement("div");
      dd.id = "navUserDropdown";
      dd.className = "dropdown";
      dd.innerHTML =
        '<button class="btn btn-warning btn-sm rounded-pill px-3 dropdown-toggle fw-semibold w-100" type="button" data-bs-toggle="dropdown" aria-expanded="false">' +
        '<i class="fa-solid fa-user me-1" aria-hidden="true"></i>Hi, ' + escapeHtml(user.name.split(" ")[0]) +
        '</button>' +
        '<ul class="dropdown-menu dropdown-menu-end">' +
        '<li><h6 class="dropdown-header">' + escapeHtml(user.email || "") + '</h6></li>' +
        '<li><a class="dropdown-item" href="booking.html"><i class="fa-solid fa-plane-departure me-2" aria-hidden="true"></i>Book a Trip</a></li>' +
        '<li><hr class="dropdown-divider"></li>' +
        '<li><a class="dropdown-item text-danger" href="#" id="logoutLink"><i class="fa-solid fa-right-from-bracket me-2" aria-hidden="true"></i>Logout</a></li>' +
        '</ul>';
      actionWrap.appendChild(dd);
      var logout = $("#logoutLink", dd);
      if (logout) {
        logout.addEventListener("click", function (e) {
          e.preventDefault();
          logoutUser();
        });
      }
    }
  } else if (existingDd) {
    existingDd.remove();
  }

  // Standalone login.html / signup.html signed-in state
  var loginSignedBox = $("#loginAlreadySignedIn");
  var loginFormWrap = $("#loginFormWrap");
  if (loginSignedBox && loginFormWrap) {
    loginSignedBox.classList.toggle("d-none", !isLoggedIn);
    loginFormWrap.classList.toggle("d-none", isLoggedIn);
    if (isLoggedIn && $("#loginSignedInText")) {
      $("#loginSignedInText").textContent = "Signed in as " + user.name + (user.email ? " (" + user.email + ")" : "") + ".";
    }
  }

  var signupSignedBox = $("#signupAlreadySignedIn");
  var signupFormWrap = $("#signupFormWrap");
  if (signupSignedBox && signupFormWrap) {
    signupSignedBox.classList.toggle("d-none", !isLoggedIn);
    signupFormWrap.classList.toggle("d-none", isLoggedIn);
    if (isLoggedIn && $("#signupSignedInText")) {
      $("#signupSignedInText").textContent = "Signed in as " + user.name + (user.email ? " (" + user.email + ")" : "") + ".";
    }
  }

  updateTripsBadge();
}

function updateTripsBadge() {
  var badge = $("#tripsBadge");
  if (!badge) return;
  var count = getWishlist().length + getBookings().length;
  badge.textContent = count;
  badge.classList.toggle("d-none", count <= 0);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

// ---------- Auth modal & standalone page logic ----------
function bindPasswordToggles() {
  $$(".password-toggle-btn[data-toggle-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.getAttribute("data-toggle-target"));
      if (!input) return;
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", show ? "true" : "false");
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      var icon = btn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-eye", !show);
        icon.classList.toggle("fa-eye-slash", show);
      }
    });
  });
}

function handleSignInAttempt(email, pass, errEl, remember) {
  var users = store.get("cc_users", {});
  var user = users[email];
  if (!user) {
    showInlineError(errEl, "No account found for this email. Please sign up first.");
    return null;
  }
  if (user.pass !== pass) {
    showInlineError(errEl, "Incorrect password. Please try again.");
    return null;
  }
  var sessionUser = { name: user.name, email: email, phone: user.phone || "" };
  setUserSession(sessionUser, remember);
  return sessionUser;
}

function handleRegisterAttempt(name, email, pass, phone, errEl) {
  var users = store.get("cc_users", {});
  if (users[email]) {
    showInlineError(errEl, "An account with this email already exists. Please log in instead.");
    return null;
  }
  users[email] = { name: name, pass: pass, phone: phone || "" };
  store.set("cc_users", users);
  var sessionUser = { name: name, email: email, phone: phone || "" };
  setUserSession(sessionUser, true);
  return sessionUser;
}

function bindAuth() {
  bindPasswordToggles();

  // Optional modal buttons if present
  var loginBtn = $("#loginBtn");
  if (loginBtn) {
    loginBtn.addEventListener("click", function () {
      showInlineError($("#siError"), "");
      showInlineError($("#rgError"), "");
      var modalEl = $("#authModal");
      var tabBtn = $("#authTabs button[data-bs-target='#tabSignin']");
      if (tabBtn && window.bootstrap) bootstrap.Tab.getOrCreateInstance(tabBtn).show();
      if (modalEl && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  }

  var signupBtn = $("#signupBtn");
  if (signupBtn) {
    signupBtn.addEventListener("click", function () {
      showInlineError($("#siError"), "");
      showInlineError($("#rgError"), "");
      var modalEl = $("#authModal");
      var tabBtn = $("#authTabs button[data-bs-target='#tabRegister']");
      if (tabBtn && window.bootstrap) bootstrap.Tab.getOrCreateInstance(tabBtn).show();
      if (modalEl && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  }

  // Modal Sign In
  var signin = $("#signinForm");
  if (signin) {
    signin.addEventListener("submit", function (e) {
      e.preventDefault();
      var errEl = $("#siError");
      showInlineError(errEl, "");
      if (!signin.checkValidity()) { signin.classList.add("was-validated"); return; }

      var email = $("#siEmail").value.trim().toLowerCase();
      var pass = $("#siPass").value;
      if (!handleSignInAttempt(email, pass, errEl, true)) return;

      var m = $("#authModal");
      if (m && window.bootstrap) bootstrap.Modal.getOrCreateInstance(m).hide();
      location.reload();
    });
  }

  // Modal Register
  var register = $("#registerForm");
  if (register) {
    register.addEventListener("submit", function (e) {
      e.preventDefault();
      var errEl = $("#rgError");
      showInlineError(errEl, "");
      if (!register.checkValidity()) { register.classList.add("was-validated"); return; }

      var name = $("#rgName").value.trim();
      var email = $("#rgEmail").value.trim().toLowerCase();
      var pass = $("#rgPass").value;
      if (!handleRegisterAttempt(name, email, pass, "", errEl)) return;

      var m2 = $("#authModal");
      if (m2 && window.bootstrap) bootstrap.Modal.getOrCreateInstance(m2).hide();
      location.reload();
    });
  }

  // Standalone login.html form
  var loginPageForm = $("#loginPageForm");
  if (loginPageForm) {
    loginPageForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var errEl = $("#loginPageError");
      showInlineError(errEl, "");
      if (!loginPageForm.checkValidity()) {
        loginPageForm.classList.add("was-validated");
        return;
      }
      var email = $("#loginEmail").value.trim().toLowerCase();
      var pass = $("#loginPassword").value;
      var remember = $("#loginRemember") ? $("#loginRemember").checked : true;
      var user = handleSignInAttempt(email, pass, errEl, remember);
      if (!user) return;

      updateAuthUI();
      showToast("Welcome back, " + user.name + "!");
      setTimeout(function () { window.location.href = getSafeRedirectUrl(); }, 500);
    });
  }

  // Standalone signup.html form
  var signupPageForm = $("#signupPageForm");
  if (signupPageForm) {
    var passInput = $("#signupPassword");
    var confirmInput = $("#signupConfirmPassword");

    function syncPasswordMatch() {
      if (!passInput || !confirmInput) return;
      if (confirmInput.value && confirmInput.value !== passInput.value) {
        confirmInput.setCustomValidity("Passwords do not match.");
      } else {
        confirmInput.setCustomValidity("");
      }
    }

    if (passInput) passInput.addEventListener("input", syncPasswordMatch);
    if (confirmInput) confirmInput.addEventListener("input", syncPasswordMatch);

    signupPageForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var errEl = $("#signupPageError");
      showInlineError(errEl, "");
      syncPasswordMatch();
      if (!signupPageForm.checkValidity()) {
        signupPageForm.classList.add("was-validated");
        return;
      }

      var name = $("#signupName").value.trim();
      var email = $("#signupEmail").value.trim().toLowerCase();
      var phone = $("#signupPhone") ? $("#signupPhone").value.trim() : "";
      var pass = passInput.value;
      var user = handleRegisterAttempt(name, email, pass, phone, errEl);
      if (!user) return;

      updateAuthUI();
      showToast("Account created! Welcome, " + user.name + "!");
      setTimeout(function () { window.location.href = getSafeRedirectUrl(); }, 500);
    });
  }

  // Logout buttons on standalone auth pages
  var loginLogoutBtn = $("#loginPageLogoutBtn");
  if (loginLogoutBtn) loginLogoutBtn.addEventListener("click", logoutUser);
  var signupLogoutBtn = $("#signupPageLogoutBtn");
  if (signupLogoutBtn) signupLogoutBtn.addEventListener("click", logoutUser);
}

// ---------- Wishlist ----------
function syncWishlistButton(btn, isSaved) {
  btn.classList.toggle("active", isSaved);
  btn.setAttribute("aria-pressed", isSaved ? "true" : "false");
  var icon = btn.querySelector("i");
  if (icon) {
    icon.classList.toggle("fa-solid", isSaved);
    icon.classList.toggle("fa-regular", !isSaved);
  }
}

function toggleWishlist(key) {
  var list = getWishlist();
  var idx = list.indexOf(key);
  var added = idx === -1;
  if (added) list.push(key); else list.splice(idx, 1);
  store.set(LS_WISHLIST, list);
  $$(".wishlist-btn[data-key='" + key + "']").forEach(function (b) {
    syncWishlistButton(b, added);
  });
  updateTripsBadge();
  var tripName = TRIPS[key] ? TRIPS[key].name : "Trip";
  showToast(added ? tripName + " saved to wishlist." : tripName + " removed from wishlist.");
}

function bindWishlist() {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".wishlist-btn");
    if (!btn) return;
    e.preventDefault();
    toggleWishlist(btn.dataset.key);
    renderTripsDrawer();
  });
}

function initWishlistButtons() {
  var list = getWishlist();
  $$(".wishlist-btn").forEach(function (b) {
    syncWishlistButton(b, list.indexOf(b.dataset.key) !== -1);
  });
}

// ---------- My Trips offcanvas ----------
function renderTripsDrawer(activeTab) {
  var body = $("#tripsOffcanvasBody");
  if (!body) return;
  if (!activeTab) {
    var activeBtn = body.querySelector(".nav-pills .nav-link.active");
    activeTab = activeBtn ? activeBtn.getAttribute("data-trips-tab") : "wishlist";
  }
  var wishlist = getWishlist();
  var bookings = getBookings();
  var showBookings = activeTab === "bookings";

  var wishHtml = "";
  if (!wishlist.length) {
    wishHtml = '<p class="text-secondary small mb-0">No saved trips yet. Tap the heart on any destination.</p>';
  } else {
    wishlist.forEach(function (key) {
      var t = TRIPS[key];
      if (!t) return;
      wishHtml +=
        '<div class="offcanvas-trip-item d-flex align-items-center gap-2">' +
        '<img src="' + t.image + '" class="rounded trip-thumb object-fit-cover" alt="' + escapeHtml(t.name) + '">' +
        '<div class="flex-grow-1"><div class="fw-semibold small"><a href="booking.html?dest=' + encodeURIComponent(key) + '" class="text-decoration-none text-dark">' + escapeHtml(t.name) + '</a></div>' +
        '<div class="text-secondary small">' + escapeHtml(t.duration) + ' &middot; &#8377;' + t.price.toLocaleString("en-IN") + "</div></div>" +
        '<button type="button" class="btn btn-sm btn-outline-danger" data-remove-wish="' + escapeHtml(key) + '" title="Remove" aria-label="Remove from wishlist"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>' +
        "</div>";
    });
  }

  var bookHtml = "";
  if (!bookings.length) {
    bookHtml = '<p class="text-secondary small mb-0">No bookings yet. <a href="booking.html">Book a trip</a>.</p>';
  } else {
    bookings.forEach(function (b) {
      var totalAmount = Number(b.total) || 0;
      bookHtml +=
        '<div class="offcanvas-trip-item">' +
        '<div class="d-flex justify-content-between align-items-start">' +
        '<div><span class="badge bg-warning text-dark">' + escapeHtml(b.id || "") + '</span>' +
        '<span class="badge ' + (b.status === "requested" ? "bg-info text-dark" : "bg-success") + ' ms-1">' + (b.status === "requested" ? "Requested" : "Confirmed") + '</span>' +
        '<div class="fw-semibold small mt-1">' + escapeHtml(b.destName || "Trip") + "</div>" +
        '<div class="text-secondary small">' + escapeHtml(b.dates || "To be confirmed") + " &middot; " + (b.travelers || 1) + " traveller(s)</div></div>" +
        '<div class="text-end"><div class="fw-bold small">&#8377;' + totalAmount.toLocaleString("en-IN") + '</div>' +
        (b.status === "requested"
          ? '<a class="btn btn-sm btn-primary mt-1" href="booking.html?req=' + encodeURIComponent(b.id) +
          (b.name ? "&name=" + encodeURIComponent(b.name) : "") +
          (b.email ? "&email=" + encodeURIComponent(b.email) : "") +
          "&travelers=" + (b.travelers || 1) +
          (b.destKey ? "&dest=" + encodeURIComponent(b.destKey) : "") +
          (b.tier ? "&pkg=" + encodeURIComponent(b.tier) : "") +
          '"><i class="fa-solid fa-arrow-right me-1"></i>Complete</a> '
          : "") +
        '<button type="button" class="btn btn-sm btn-outline-danger mt-1" data-remove-booking="' + escapeHtml(b.id) + '"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Cancel</button></div>' +
        "</div>" +
        "</div>";
    });
  }

  var html =
    '<ul class="nav nav-pills nav-fill gap-2 mb-3" role="tablist">' +
    '<li class="nav-item" role="presentation">' +
    '<button class="nav-link btn-sm ' + (!showBookings ? "active" : "") + '" id="tripsTabBtnWishlist" data-bs-toggle="pill" data-bs-target="#tripsTabWishlist" data-trips-tab="wishlist" type="button" role="tab" aria-controls="tripsTabWishlist" aria-selected="' + (!showBookings ? "true" : "false") + '">' +
    '<i class="fa-regular fa-heart me-1" aria-hidden="true"></i>Saved (' + wishlist.length + ')</button></li>' +
    '<li class="nav-item" role="presentation">' +
    '<button class="nav-link btn-sm ' + (showBookings ? "active" : "") + '" id="tripsTabBtnBookings" data-bs-toggle="pill" data-bs-target="#tripsTabBookings" data-trips-tab="bookings" type="button" role="tab" aria-controls="tripsTabBookings" aria-selected="' + (showBookings ? "true" : "false") + '">' +
    '<i class="fa-solid fa-ticket me-1" aria-hidden="true"></i>Bookings (' + bookings.length + ')</button></li>' +
    '</ul>' +
    '<div class="tab-content">' +
    '<div class="tab-pane fade ' + (!showBookings ? "show active" : "") + '" id="tripsTabWishlist" role="tabpanel" aria-labelledby="tripsTabBtnWishlist">' + wishHtml + '</div>' +
    '<div class="tab-pane fade ' + (showBookings ? "show active" : "") + '" id="tripsTabBookings" role="tabpanel" aria-labelledby="tripsTabBtnBookings">' + bookHtml + '</div>' +
    '</div>';

  body.innerHTML = html;

  $$("[data-remove-wish]", body).forEach(function (b) {
    b.addEventListener("click", function () {
      toggleWishlist(b.dataset.removeWish);
      renderTripsDrawer();
    });
  });
  $$("[data-remove-booking]", body).forEach(function (b) {
    b.addEventListener("click", function () {
      store.set(LS_BOOKINGS, getBookings().filter(function (x) { return x.id !== b.dataset.removeBooking; }));
      updateTripsBadge();
      renderTripsDrawer();
      showToast("Booking cancelled.");
    });
  });
}

function bindTripsDrawer() {
  var btn = $("#myTripsBtn");
  if (btn) {
    btn.addEventListener("click", function () {
      renderTripsDrawer();
      var el = $("#tripsOffcanvas");
      if (el && window.bootstrap) bootstrap.Offcanvas.getOrCreateInstance(el).show();
    });
  }
}

// ---------- Quick View modal ----------
function openQuickView(key) {
  var t = TRIPS[key];
  if (!t) return;
  $("#qvTitle").textContent = t.name;
  var body = $("#qvBody");
  var inc = t.inclusions.map(function (i) { return "<li>" + escapeHtml(i) + "</li>"; }).join("");
  var exc = t.exclusions.map(function (i) { return "<li>" + escapeHtml(i) + "</li>"; }).join("");
  var days = t.itinerary.map(function (d) {
    return '<div class="itinerary-day"><strong>' + escapeHtml(d[0]) + " — " + escapeHtml(d[1]) +
      '</strong><div class="text-secondary small">' + escapeHtml(d[2]) + "</div></div>";
  }).join("");
  body.innerHTML =
    '<img src="' + t.image + '" class="quick-view-img mb-3" alt="' + escapeHtml(t.name) + '">' +
    '<div class="d-flex flex-wrap gap-2 mb-3">' +
    '<span class="badge rounded-pill bg-info text-dark">' + escapeHtml(t.category) + "</span>" +
    '<span class="badge rounded-pill bg-warning text-dark"><i class="fa-solid fa-star"></i> ' + t.rating + "</span>" +
    '<span class="badge rounded-pill bg-secondary"><i class="fa-regular fa-clock"></i> ' + escapeHtml(t.duration) + "</span>" +
    '<span class="badge rounded-pill bg-success"><i class="fa-regular fa-calendar"></i> Best: ' + escapeHtml(t.bestTime) + "</span>" +
    "</div>" +
    '<h6 class="fw-bold">From &#8377;' + t.price.toLocaleString("en-IN") + " per person</h6>" +
    '<h6 class="fw-bold mt-3">Day-by-Day Itinerary</h6>' + days +
    '<div class="row mt-3"><div class="col-md-6"><h6 class="fw-bold">Inclusions</h6><ul class="small text-secondary">' + inc +
    '</ul></div><div class="col-md-6"><h6 class="fw-bold">Exclusions</h6><ul class="small text-secondary">' + exc + "</ul></div></div>";
  $("#qvBookBtn").href = "booking.html?dest=" + encodeURIComponent(key);
  var el = $("#quickViewModal");
  if (el && window.bootstrap) bootstrap.Modal.getOrCreateInstance(el).show();
}

function bindQuickView() {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".quick-view-btn");
    if (!btn) return;
    e.preventDefault();
    openQuickView(btn.dataset.trip);
  });
}

// ---------- Back to top ----------
function bindBackToTop() {
  var btn = $("#backToTop");
  if (!btn) return;
  window.addEventListener("scroll", function () {
    btn.classList.toggle("show", window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ---------- Destination page: search + filter + sort + ?q= ----------
function initDestinationsPage() {
  var searchInput = $("#searchInput");
  var cards = $$("#destinationGrid > [data-category]");
  var pills = $$("#filterPills .btn");
  var noResults = $("#noResults");
  var sortSelect = $("#sortSelect");
  if (!searchInput || !cards.length) return;

  var currentFilter = "all";
  var currentSort = "recommended";

  var priceOf = function (card) {
    var m = (card.textContent.match(/From \u20B9([\d,]+)/) || [])[1];
    return m ? parseInt(m.replace(/,/g, ""), 10) : 0;
  };
  var ratingOf = function (card) {
    var m = card.textContent.match(/\d\.\d/);
    return m ? parseFloat(m[0]) : 0;
  };

  function sortCards() {
    var grid = $("#destinationGrid");
    var arr = cards.slice();
    arr.sort(function (a, b) {
      if (currentSort === "price-asc") return priceOf(a) - priceOf(b);
      if (currentSort === "price-desc") return priceOf(b) - priceOf(a);
      if (currentSort === "rating") return ratingOf(b) - ratingOf(a);
      return 0; // recommended = DOM order
    });
    arr.forEach(function (c) { grid.appendChild(c); });
  }

  window.applyDestFilters = function () {
    var query = searchInput.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var okCat = currentFilter === "all" || card.dataset.category === currentFilter;
      var okQ = (card.dataset.name || "").toLowerCase().indexOf(query) !== -1;
      var show = okCat && okQ;
      card.classList.toggle("d-none", !show);
      if (show) visible++;
    });
    if (noResults) noResults.classList.toggle("d-none", visible > 0);
    var countEl = $("#destResultCount");
    if (countEl) {
      countEl.textContent = "Showing " + visible + " of " + cards.length + " destinations";
    }
  };

  searchInput.addEventListener("input", window.applyDestFilters);

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      pills.forEach(function (p) {
        p.classList.remove("active", "btn-dark");
        p.classList.add("btn-outline-dark");
      });
      pill.classList.add("active", "btn-dark");
      pill.classList.remove("btn-outline-dark");
      currentFilter = pill.dataset.filter;
      window.applyDestFilters();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      currentSort = sortSelect.value;
      sortCards();
      window.applyDestFilters();
    });
  }

  // ?q= search param from home page hero
  var params = new URLSearchParams(window.location.search);
  var q = params.get("q");
  if (q) {
    searchInput.value = q;
  }
  window.applyDestFilters();

  window.resetFilters = function () {
    searchInput.value = "";
    currentFilter = "all";
    currentSort = "recommended";
    if (sortSelect) sortSelect.value = "recommended";
    pills.forEach(function (p, i) {
      p.classList.toggle("active", i === 0);
      p.classList.toggle("btn-dark", i === 0);
      p.classList.toggle("btn-outline-dark", i !== 0);
    });
    sortCards();
    window.applyDestFilters();
  };

  var resetBtn = $("#resetFiltersBtn");
  if (resetBtn) resetBtn.addEventListener("click", window.resetFilters);
}

// ---------- Booking page ----------
var DEST_PRICES = {
  kerala: 12999, ladakh: 24999, goa: 9999, rajasthan: 17999,
  varanasi: 6999, himalayas: 19999, agra: 8999, beaches: 10999,
  hills: 10499, nature: 11999, custom: 14999
};
var DEST_NIGHTS = {
  kerala: 5, ladakh: 8, goa: 4, rajasthan: 6, varanasi: 3,
  himalayas: 7, agra: 3, beaches: 4, hills: 5, nature: 4, custom: 5
};
var TIER_MULT = { Budget: 1.0, Standard: 1.15, Deluxe: 1.45, Luxury: 1.9 };

function initBookingPage() {
  var form = $("#bookingForm");
  if (!form) return;

  var destinationSelect = $("#destination");
  var packageSelect = $("#packageType");
  var checkIn = $("#checkIn");
  var checkOut = $("#checkOut");
  var travelersInput = $("#travelers");

  var sumDestination = $("#sumDestination");
  var sumPackage = $("#sumPackage");
  var sumDates = $("#sumDates");
  var sumTravelers = $("#sumTravelers");
  var sumNights = $("#sumNights");
  var sumTotal = $("#sumTotal");
  var sumPayable = $("#sumPayable");
  var sumRemaining = $("#sumRemaining");
  var sumDiscount = $("#sumDiscount");

  function fmt(n) { return "\u20B9" + Math.round(n).toLocaleString("en-IN"); }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function addDays(dateStr, days) {
    var d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + days);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // Date validation
  checkIn.min = todayStr();
  checkIn.addEventListener("change", function () {
    if (!checkIn.value) { checkOut.min = ""; return; }
    checkOut.min = addDays(checkIn.value, 1);
    if (checkOut.value && checkOut.value <= checkIn.value) {
      checkOut.setCustomValidity("Check-out must be after check-in.");
    } else {
      checkOut.setCustomValidity("");
    }
    updateSummary();
  });
  checkOut.addEventListener("change", function () {
    if (checkIn.value && checkOut.value <= checkIn.value) {
      checkOut.setCustomValidity("Check-out must be after check-in.");
    } else {
      checkOut.setCustomValidity("");
    }
    updateSummary();
  });

  function getNights() {
    if (checkIn.value && checkOut.value) {
      var a = new Date(checkIn.value + "T00:00:00");
      var b = new Date(checkOut.value + "T00:00:00");
      var n = Math.round((b - a) / 86400000);
      if (n > 0) return n;
    }
    return DEST_NIGHTS[destinationSelect.value] || 5;
  }

  function updateSummary() {
    var destKey = destinationSelect.value || "";
    var pkgText = packageSelect.selectedIndex > 0 ? packageSelect.value : "";
    var travelers = parseInt(travelersInput.value, 10) || 0;
    var nights = getNights();

    var destLabel = destinationSelect.selectedIndex > 0
      ? destinationSelect.options[destinationSelect.selectedIndex].text : "\u2014";

    sumDestination.textContent = destLabel;
    sumPackage.textContent = pkgText || "\u2014";
    sumDates.textContent = (checkIn.value && checkOut.value)
      ? checkIn.value + " \u2192 " + checkOut.value : "\u2014";
    sumTravelers.textContent = travelers > 0 ? travelers : "\u2014";
    if (sumNights) sumNights.textContent = nights + " night(s)";

    var base = DEST_PRICES[destKey] || 0;
    var mult = TIER_MULT[pkgText] || 1;
    var defNights = DEST_NIGHTS[destKey] || 5;
    var perPerson = base * mult * (nights / defNights);
    var subtotal = perPerson * travelers;

    var payFull = $("#payFull").checked;
    var discount = payFull ? subtotal * 0.05 : 0;
    var total = subtotal - discount;

    sumDiscount.textContent = discount > 0 ? "- " + fmt(discount) : "\u2014";
    sumTotal.textContent = subtotal > 0 ? fmt(total) : "\u20B90";

    var advanceRow = $("#advanceRow");
    var balanceRow = $("#balanceRow");
    var isAdvance = !payFull;
    if (advanceRow) advanceRow.classList.toggle("d-none", !isAdvance);
    if (balanceRow) balanceRow.classList.toggle("d-none", !isAdvance);
    if (sumPayable) sumPayable.textContent = isAdvance && subtotal > 0 ? fmt(total * 0.2) : "\u2014";
    if (sumRemaining) sumRemaining.textContent = isAdvance && subtotal > 0 ? fmt(total * 0.8) : "\u2014";
  }

  [destinationSelect, packageSelect, travelersInput].forEach(function (el) {
    el.addEventListener("change", updateSummary);
    el.addEventListener("input", updateSummary);
  });
  [checkIn, checkOut].forEach(function (el) { el.addEventListener("change", updateSummary); });
  $$("input[name='payment']").forEach(function (r) { r.addEventListener("change", updateSummary); });

  // URL params: booking.html?dest=kerala&pkg=Deluxe&req=CC-...&name=..&email=..&travelers=..
  var params = new URLSearchParams(window.location.search);
  var reqParam = params.get("req");
  var reqBooking = null;
  if (reqParam) {
    var allBookings = getBookings();
    for (var rbi = 0; rbi < allBookings.length; rbi++) {
      if (allBookings[rbi].id === reqParam) { reqBooking = allBookings[rbi]; break; }
    }
  }
  var destParam = params.get("dest") || (reqBooking && reqBooking.destKey) || null;
  var pkgParam = params.get("pkg") || (reqBooking && reqBooking.tier) || null;
  if (destParam) {
    for (var i = 0; i < destinationSelect.options.length; i++) {
      if (destinationSelect.options[i].value === destParam) {
        destinationSelect.selectedIndex = i; break;
      }
    }
  }
  if (pkgParam) {
    for (var j = 0; j < packageSelect.options.length; j++) {
      if (packageSelect.options[j].value === pkgParam ||
        packageSelect.options[j].text === pkgParam) {
        packageSelect.selectedIndex = j; break;
      }
    }
  }

  // Auto-fill from logged-in user
  var user = getUser();
  if (user) {
    if (user.name && $("#fullName")) $("#fullName").value = user.name;
    if (user.email && $("#email")) $("#email").value = user.email;
    if (user.phone && $("#phone")) $("#phone").value = user.phone;
  }

  // Prefill from package-booking modal handoff: ?req=CC-...&name=..&email=..&travelers=..
  var nameParam = params.get("name") || (reqBooking && reqBooking.name) || null;
  var emailParam = params.get("email") || (reqBooking && reqBooking.email) || null;
  var travelersParam = params.get("travelers") || (reqBooking && reqBooking.travelers) || null;
  if (nameParam && $("#fullName")) $("#fullName").value = nameParam;
  if (emailParam && $("#email")) $("#email").value = emailParam;
  if (travelersParam && travelersInput) travelersInput.value = travelersParam;

  updateSummary();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    var destKey = destinationSelect.value;
    var pkgText = packageSelect.value;
    var travelers = parseInt(travelersInput.value, 10) || 1;
    var nights = getNights();
    var base = DEST_PRICES[destKey] || 0;
    var perPerson = base * (TIER_MULT[pkgText] || 1) * (nights / (DEST_NIGHTS[destKey] || 5));
    var subtotal = perPerson * travelers;
    var payFull = $("#payFull").checked;
    var discount = payFull ? subtotal * 0.05 : 0;
    var total = subtotal - discount;
    var bookingId = reqParam || ("CC-2026-" + Math.random().toString(36).slice(2, 6).toUpperCase());
    var destName = destinationSelect.options[destinationSelect.selectedIndex].text;
    var dates = checkIn.value + " \u2192 " + checkOut.value;

    var booking = {
      id: bookingId,
      destKey: destKey,
      destName: destName,
      pkg: pkgText,
      dates: dates,
      nights: nights,
      travelers: travelers,
      subtotal: Math.round(subtotal),
      discount: Math.round(discount),
      total: Math.round(total),
      payableNow: payFull ? Math.round(total) : Math.round(total * 0.2),
      remaining: payFull ? 0 : Math.round(total * 0.8),
      payFull: payFull,
      name: $("#fullName").value.trim(),
      email: $("#email").value.trim(),
      phone: $("#phone").value.trim(),
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    var bookings = getBookings();
    var merged = false;
    if (reqParam) {
      for (var bi = 0; bi < bookings.length; bi++) {
        if (bookings[bi].id === reqParam) {
          bookings[bi] = booking;
          merged = true;
          break;
        }
      }
    }
    if (!merged) bookings.push(booking);
    store.set(LS_BOOKINGS, bookings);
    updateTripsBadge();

    // Populate success modal cleanly
    var detail =
      '<div class="text-start small bg-light p-3 rounded mb-3">' +
      '<p class="mb-2"><span class="badge bg-warning text-dark fs-6">' + escapeHtml(bookingId) + "</span></p>" +
      "<p class='mb-1'><strong>Trip:</strong> " + escapeHtml(destName) + " (" + escapeHtml(pkgText) + ")</p>" +
      "<p class='mb-1'><strong>Dates:</strong> " + escapeHtml(dates) + " (" + nights + " nights)</p>" +
      "<p class='mb-1'><strong>Travellers:</strong> " + travelers + "</p>" +
      "<p class='mb-1'><strong>Name:</strong> " + escapeHtml(booking.name) + "</p>" +
      "<p class='mb-1'><strong>Email:</strong> " + escapeHtml(booking.email) + "</p>" +
      "<hr class='my-2'><p class='mb-1'><strong>Total:</strong> " + fmt(total) + "</p>" +
      (payFull
        ? "<p class='mb-0 text-success'><strong>Paid now:</strong> " + fmt(total) + "</p>"
        : "<p class='mb-0'><strong>Payable now (20%):</strong> " + fmt(total * 0.2) +
        "<br><strong>Remaining:</strong> " + fmt(total * 0.8) + "</p>") +
      "</div>";
    var detailsBox = $("#bookingModalDetails");
    if (detailsBox) {
      detailsBox.innerHTML = detail;
    }

    var modalEl = $("#bookingSuccessModal");
    if (modalEl && window.bootstrap) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    form.reset();
    form.classList.remove("was-validated");
    checkIn.min = todayStr();
    checkOut.min = "";
    if (user) {
      if (user.name && $("#fullName")) $("#fullName").value = user.name;
      if (user.email && $("#email")) $("#email").value = user.email;
      if (user.phone && $("#phone")) $("#phone").value = user.phone;
    }
    updateSummary();
  });
}

// ---------- Contact page: validation + success modal ----------
function initContactPage() {
  var form = $("#contactForm");
  if (!form) return;

  var user = getUser();
  if (user) {
    if (user.name && $("#cName")) $("#cName").value = user.name;
    if (user.email && $("#cEmail")) $("#cEmail").value = user.email;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    var modalEl = $("#contactSuccessModal");
    if (modalEl && window.bootstrap) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } else {
      alert("Message sent! We'll reply shortly.");
    }
    form.reset();
    form.classList.remove("was-validated");
    if (user) {
      if (user.name && $("#cName")) $("#cName").value = user.name;
      if (user.email && $("#cEmail")) $("#cEmail").value = user.email;
    }
  });
}

// ---------- Boot ----------
document.addEventListener("DOMContentLoaded", function () {
  injectSharedUI();
  bindAuth();
  bindWishlist();
  bindTripsDrawer();
  bindQuickView();
  bindBackToTop();
  updateAuthUI();
  initWishlistButtons();
  initDestinationsPage();
  initPackagesPage();
  initBookingPage();
  initContactPage();
});

// ---------- Packages page: search, category filter, booking modal ----------
function initPackagesPage() {
  var grid = document.getElementById("packageGrid");
  var modalEl = document.getElementById("packageModal");
  if (!grid && !modalEl) return;

  var searchInput = $("#packageSearch");
  var filterButtons = $$(".pkg-filter");
  var filterLabel = $("#packageFilterLabel");
  var columns = grid ? $$("#packageGrid > [data-category]") : [];
  var noPkgResults = $("#noPackageResults");
  var pkgCountEl = $("#pkgResultCount");
  var currentCat = "all";

  function applyPackageFilters() {
    var q = searchInput ? searchInput.value.toLowerCase().trim() : "";
    var visible = 0;
    columns.forEach(function (col) {
      var name = (col.getAttribute("data-name") || "").toLowerCase();
      var cat = col.getAttribute("data-category") || "";
      var ok = (currentCat === "all" || cat === currentCat) && (!q || name.indexOf(q) !== -1);
      col.classList.toggle("d-none", !ok);
      if (ok) visible++;
    });
    if (noPkgResults) noPkgResults.classList.toggle("d-none", visible > 0);
    if (pkgCountEl) {
      pkgCountEl.textContent = "Showing " + visible + " of " + columns.length + " packages";
    }
  }

  if (searchInput) searchInput.addEventListener("input", applyPackageFilters);

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentCat = btn.getAttribute("data-cat");
      if (filterLabel) filterLabel.textContent = btn.textContent.trim();
      filterButtons.forEach(function (b) {
        b.classList.remove("active", "btn-dark");
        if (b.classList.contains("btn")) b.classList.add("btn-outline-dark");
      });
      btn.classList.add("active");
      if (btn.classList.contains("btn")) {
        btn.classList.add("btn-dark");
        btn.classList.remove("btn-outline-dark");
      }
      applyPackageFilters();
    });
  });

  var resetPkgBtn = $("#resetPkgFiltersBtn");
  if (resetPkgBtn) {
    resetPkgBtn.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      currentCat = "all";
      filterButtons.forEach(function (b, i) {
        b.classList.toggle("active", i === 0);
        if (b.classList.contains("btn")) {
          b.classList.toggle("btn-dark", i === 0);
          b.classList.toggle("btn-outline-dark", i !== 0);
        }
      });
      applyPackageFilters();
    });
  }

  applyPackageFilters();

  if (!modalEl) return;
  var modal = (typeof bootstrap !== "undefined") ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;
  var alertBox = $("#pkgBookingAlert");
  var form = $("#packageBookingForm");

  var currentPkgBtn = null;
  $$(".book-now-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentPkgBtn = btn;
      $("#pkgModalTitle").textContent = btn.getAttribute("data-name") || "Package";
      $("#pkgModalPrice").textContent = btn.getAttribute("data-price") || "";
      $("#pkgModalDuration").textContent = btn.getAttribute("data-duration") || "";
      $("#pkgModalDesc").textContent = btn.getAttribute("data-desc") || "";
      if (alertBox) alertBox.classList.add("d-none");
      if (form) form.classList.remove("was-validated");
      var user = getUser();
      if (user) {
        if (user.name && $("#pkgGuestName")) $("#pkgGuestName").value = user.name;
        if (user.email && $("#pkgGuestEmail")) $("#pkgGuestEmail").value = user.email;
      }
      if (modal) modal.show();
    });
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }
      var pkgName = ($("#pkgModalTitle") || {}).textContent || "the package";
      var numTravelers = parseInt(($("#pkgGuestCount") || {}).value, 10) || 1;
      var priceNum = currentPkgBtn
        ? parseInt((currentPkgBtn.getAttribute("data-price") || "").replace(/[^0-9]/g, ""), 10) || 0
        : 0;
      var bookingId = "CC-2026-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      var guestName = (($("#pkgGuestName") || {}).value || "").trim();
      var guestEmail = (($("#pkgGuestEmail") || {}).value || "").trim();

      var bookings = getBookings();
      bookings.push({
        id: bookingId,
        destKey: currentPkgBtn ? currentPkgBtn.getAttribute("data-dest") : "",
        tier: currentPkgBtn ? currentPkgBtn.getAttribute("data-tier") : "",
        destName: pkgName,
        pkg: currentPkgBtn ? currentPkgBtn.getAttribute("data-duration") : "",
        dates: "To be confirmed",
        travelers: numTravelers,
        total: priceNum * numTravelers,
        name: guestName,
        email: guestEmail,
        status: "requested",
        createdAt: new Date().toISOString()
      });
      store.set(LS_BOOKINGS, bookings);
      updateTripsBadge();
      renderTripsDrawer();

      var checkoutUrl = "booking.html";
      if (currentPkgBtn) {
        var qs = [];
        if (currentPkgBtn.getAttribute("data-dest")) qs.push("dest=" + encodeURIComponent(currentPkgBtn.getAttribute("data-dest")));
        if (currentPkgBtn.getAttribute("data-tier")) qs.push("pkg=" + encodeURIComponent(currentPkgBtn.getAttribute("data-tier")));
        qs.push("req=" + encodeURIComponent(bookingId));
        if (guestName) qs.push("name=" + encodeURIComponent(guestName));
        if (guestEmail) qs.push("email=" + encodeURIComponent(guestEmail));
        qs.push("travelers=" + numTravelers);
        checkoutUrl += "?" + qs.join("&");
      }

      if (alertBox) {
        alertBox.innerHTML =
          '<i class="fa-solid fa-circle-check me-2"></i>' +
          "Booking request created! ID: <strong>" + escapeHtml(bookingId) + "</strong>. " +
          '<a href="' + checkoutUrl + '" class="alert-link fw-semibold">Complete Full Booking &rarr;</a>';
        alertBox.classList.remove("d-none");
      }
      form.reset();
      form.classList.remove("was-validated");
    });
  }
}
