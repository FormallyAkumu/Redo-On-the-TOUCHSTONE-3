/* North Star Bakery - Interactivity
   Features: Product favorites, form validation, localStorage
*/

// ========== Data structures ==========
// Array of product objects used by the favorites feature
const bakeryProducts = [
  { id: "breads", name: "Artisan Breads", description: "Sourdough, baguettes, and sandwich loaves ($5–$9)" },
  { id: "pastries", name: "Pastries", description: "Croissants, sticky buns, danishes, and muffins ($2.50–$5.50)" },
  { id: "cakes", name: "Cakes & Special Orders", description: "Custom celebration cakes starting at $28" },
  { id: "signature", name: "Signature Sourdough Loaf", description: "Naturally leavened, steam-baked daily" }
];

// Object that holds the current favorites state
let favoritesState = {
  items: [],
  lastUpdated: null
};

// ========== Favorites Feature ==========
function loadFavorites() {
  const saved = localStorage.getItem("nsbFavorites");
  if (saved) {
    try {
      favoritesState = JSON.parse(saved);
    } catch (e) {
      favoritesState = { items: [], lastUpdated: null };
    }
  }
  return favoritesState.items;
}

function saveFavorites() {
  favoritesState.lastUpdated = new Date().toISOString();
  localStorage.setItem("nsbFavorites", JSON.stringify(favoritesState));
}

function toggleFavorite(productId) {
  const index = favoritesState.items.indexOf(productId);
  if (index === -1) {
    favoritesState.items.push(productId);
  } else {
    favoritesState.items.splice(index, 1);
  }
  saveFavorites();
  updateFavoritesUI();
}

function getProductById(id) {
  return bakeryProducts.find(function (p) {
    return p.id === id;
  });
}

function updateFavoritesUI() {
  // Update button labels on product cards
  bakeryProducts.forEach(function (product) {
    const btn = document.getElementById("fav-btn-" + product.id);
    if (btn) {
      const isFav = favoritesState.items.indexOf(product.id) !== -1;
      btn.textContent = isFav ? "★ Favorited" : "☆ Add to Favorites";
      btn.classList.toggle("is-favorited", isFav);
    }
  });

  // Update the summary panel
  const summary = document.getElementById("favorites-summary");
  const list = document.getElementById("favorites-list");
  if (!summary || !list) return;

  list.innerHTML = "";
  if (favoritesState.items.length === 0) {
    summary.classList.add("is-empty");
    list.innerHTML = "<li>No favorites yet. Click “Add to Favorites” on any product.</li>";
  } else {
    summary.classList.remove("is-empty");
    favoritesState.items.forEach(function (id) {
      const product = getProductById(id);
      if (product) {
        const li = document.createElement("li");
        li.textContent = product.name + " — " + product.description;
        list.appendChild(li);
      }
    });
  }
}

function initFavorites() {
  loadFavorites();
  updateFavoritesUI();

  // Attach click handlers to all favorite buttons
  bakeryProducts.forEach(function (product) {
    const btn = document.getElementById("fav-btn-" + product.id);
    if (btn) {
      btn.addEventListener("click", function () {
        toggleFavorite(product.id);
      });
    }
  });
}

// ========== Form Validation ==========
function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "-error");
  if (field) {
    field.classList.add("is-invalid");
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = "block";
  }
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + "-error");
  if (field) {
    field.classList.remove("is-invalid");
  }
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.style.display = "none";
  }
}

function isValidEmail(value) {
  // Simple but effective email pattern
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(value);
}

function validateContactForm(event) {
  event.preventDefault();
  let isValid = true;

  // Clear previous errors
  ["full-name", "email", "pickup-date", "request-type", "item-details"].forEach(clearError);

  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const pickupDate = document.getElementById("pickup-date").value;
  const requestType = document.getElementById("request-type").value;
  const itemDetails = document.getElementById("item-details").value.trim();

  // Validation 1: Required name (min length 2)
  if (name.length < 2) {
    showError("full-name", "Please enter your full name (at least 2 characters).");
    isValid = false;
  }

  // Validation 2: Email format
  if (!email) {
    showError("email", "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    showError("email", "Please enter a valid email address (example: you@example.com).");
    isValid = false;
  }

  // Validation 3: Pickup date required and not in the past
  if (!pickupDate) {
    showError("pickup-date", "Please choose a preferred pickup date.");
    isValid = false;
  } else {
    const selected = new Date(pickupDate + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) {
      showError("pickup-date", "Pickup date cannot be in the past.");
      isValid = false;
    }
  }

  // Validation 4: Request type required
  if (!requestType) {
    showError("request-type", "Please select a request type.");
    isValid = false;
  }

  // Validation 5: Item details required (min length)
  if (itemDetails.length < 5) {
    showError("item-details", "Please describe the items or question (at least 5 characters).");
    isValid = false;
  }

  if (isValid) {
    // Save name & email for next visit
    saveFormPreferences(name, email);
    // Show success message
    const success = document.getElementById("form-success");
    if (success) {
      success.style.display = "block";
      success.textContent = "Thank you! Your request has been recorded. We will respond during business hours.";
    }
    // Optional: reset the form after successful validation
    // document.getElementById("contact-form").reset();
  }

  return isValid;
}

// ========== Form Preferences (localStorage) ==========
function saveFormPreferences(name, email) {
  const prefs = { name: name, email: email, savedAt: new Date().toISOString() };
  localStorage.setItem("nsbFormPrefs", JSON.stringify(prefs));
}

function loadFormPreferences() {
  const saved = localStorage.getItem("nsbFormPrefs");
  if (!saved) return;
  try {
    const prefs = JSON.parse(saved);
    const nameField = document.getElementById("full-name");
    const emailField = document.getElementById("email");
    if (nameField && prefs.name) nameField.value = prefs.name;
    if (emailField && prefs.email) emailField.value = prefs.email;
  } catch (e) {
    // ignore corrupt data
  }
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  loadFormPreferences();

  form.addEventListener("submit", validateContactForm);

  // Clear error as user types
  ["full-name", "email", "pickup-date", "request-type", "item-details"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", function () {
        clearError(id);
      });
      el.addEventListener("change", function () {
        clearError(id);
      });
    }
  });
}

// ========== Page initialization ==========
document.addEventListener("DOMContentLoaded", function () {
  // Favorites only needed on products page
  if (document.getElementById("favorites-summary")) {
    initFavorites();
  }
  // Form validation only on contact page
  if (document.getElementById("contact-form")) {
    initContactForm();
  }
});
