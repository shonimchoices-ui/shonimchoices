/* ShoNim Choices v2 — storefront logic (vanilla JS, Font Awesome icons) */
(function () {
  "use strict";
  var WHATSAPP_NUMBER = "923020074606";
  var DELIVERY = 130; /* order totals only */
  var FREE_DELIVERY_THRESHOLD = 2999;
  function deliveryFor(sub) { return sub >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY; }
  var PRODUCTS = window.SHONIM_PRODUCTS || [];
  var byCode = {};
  PRODUCTS.forEach(function (p) { byCode[p.code] = p; });

  var CAT_ICONS = {
    "Perfumes": "fa-solid fa-spray-can-sparkles",
    "Beauty & Care": "fa-solid fa-wand-magic-sparkles",
    "Kitchen": "fa-solid fa-kitchen-set",
    "Home Essentials": "fa-solid fa-house",
    "Electronics": "fa-solid fa-headphones",
    "Men's Fashion": "fa-solid fa-shirt",
    "Women's Fashion": "fa-solid fa-person-dress",
    "Bags": "fa-solid fa-bag-shopping",
    "Fitness": "fa-solid fa-dumbbell",
    "Mother & Baby": "fa-solid fa-baby",
    "Fashion Accessories": "fa-solid fa-glasses",
    "Bedding": "fa-solid fa-bed",
    "Shoes": "fa-solid fa-shoe-prints",
    "Islamic": "fa-solid fa-mosque"
  };
  var PLACEHOLDER = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#fff3e8"/>' +
    '<text x="50%" y="47%" font-family="Arial" font-size="120" font-weight="bold" fill="#f97316" text-anchor="middle">S</text>' +
    '<text x="50%" y="57%" font-family="Arial" font-size="34" font-weight="bold" fill="#16324f" text-anchor="middle">ShoNim Choices</text></svg>');

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return "Rs " + Number(n).toLocaleString("en-PK"); }
  function productUrl(code) { return "#/product/" + encodeURIComponent(code); }
  function shareUrl(code) { return location.href.split("#")[0] + productUrl(code); }
  function hasVariants(p) { return p.variants && Object.keys(p.variants).some(function (k) { return p.variants[k] && p.variants[k].length; }); }
  function variantText(v) {
    if (!v) return "";
    return Object.keys(v).filter(function (k) { return v[k]; }).map(function (k) { return k + ": " + v[k]; }).join(", ");
  }
  function stars(rating) {
    if (!rating) return "";
    var full = Math.floor(rating), half = rating - full >= 0.4, out = "";
    for (var i = 0; i < full; i++) out += '<i class="fa-solid fa-star" aria-hidden="true"></i>';
    if (half && full < 5) out += '<i class="fa-solid fa-star-half-stroke" aria-hidden="true"></i>';
    for (var j = full + (half ? 1 : 0); j < 5; j++) out += '<i class="fa-regular fa-star" aria-hidden="true"></i>';
    return '<span class="stars" role="img" aria-label="Rated ' + rating + ' out of 5">' + out + "</span>";
  }
  function metaHTML(p) {
    var bits = [];
    if (p.rating) bits.push(stars(p.rating) + " <strong>" + p.rating + "</strong>" + (p.reviews ? " (" + Number(p.reviews).toLocaleString("en-PK") + ")" : ""));
    if (p.sold) bits.push('<span><i class="fa-solid fa-fire accent" aria-hidden="true"></i> ' + p.sold + " sold</span>");
    else if (p.loved) bits.push('<span><i class="fa-solid fa-heart accent" aria-hidden="true"></i> ' + esc(p.loved) + " loved</span>");
    return bits.join("");
  }
  function reviewsHTML(p) {
    var list = (p.review_texts || []).filter(function (r) { return r && r.text; });
    if (!list.length) return "";
    var cards = list.map(function (r) {
      return '<article class="review-card"><div class="review-head"><span class="review-avatar" aria-hidden="true">' +
        esc(String(r.name || "C").trim().charAt(0).toUpperCase()) + '</span><div><strong>' + esc(r.name || "Customer") +
        '</strong><div class="review-stars">' + stars(r.stars || 5) + '</div></div></div><p>' + esc(r.text) + "</p></article>";
    }).join("");
    return '<section class="pd-reviews"><h2><i class="fa-solid fa-star accent" aria-hidden="true"></i> Customer Reviews</h2>' +
      (p.rating ? '<p class="reviews-summary">' + stars(p.rating) + " <strong>" + p.rating + " / 5</strong>" +
        (p.reviews ? " · " + Number(p.reviews).toLocaleString("en-PK") + " reviews" : "") + "</p>" : "") +
      '<div class="review-list">' + cards + "</div>" +
      '</section>';
  }
  function badgeHTML(p) {
    if (p.sold) return '<span class="badge"><i class="fa-solid fa-fire" aria-hidden="true"></i> ' + p.sold + " sold this month</span>";
    if (p.loved) return '<span class="badge badge-loved"><i class="fa-solid fa-heart" aria-hidden="true"></i> ' + esc(p.loved) + " loved</span>";
    return "";
  }
  function imgTag(p, cls) {
    return '<img ' + (cls ? 'class="' + cls + '" ' : "") + 'src="' + esc(p.images[0]) + '" alt="' + esc(p.name) +
      '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'' + PLACEHOLDER + '\'">';
  }
  function cardHTML(p) {
    return '<article class="card">' +
      '<a class="card-media" href="' + productUrl(p.code) + '" aria-label="View ' + esc(p.name) + '">' + imgTag(p) + badgeHTML(p) + "</a>" +
      '<div class="card-body">' +
        '<p class="card-cat">' + esc(p.category) + "</p>" +
        '<h3 class="card-name"><a href="' + productUrl(p.code) + '">' + esc(p.name) + "</a></h3>" +
        '<div class="card-meta">' + metaHTML(p) + "</div>" +
        '<p class="card-price">' + fmt(p.price) + "</p>" +
        '<div class="card-actions">' +
          '<button class="icon-cart-btn" data-add="' + esc(p.code) + '" aria-label="Add ' + esc(p.name) + ' to cart" title="Add to Cart"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i></button>' +
          '<button class="buy-btn" data-buy="' + esc(p.code) + '"><i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now</button>' +
        "</div>" +
      "</div></article>";
  }
  /* Free-delivery bundle prompt (2026-12-27): exact remaining amount on the
     product page + one well-rated add-on that crosses Rs 2,999. */
  function bundleHTML(p) {
    if (p.price >= FREE_DELIVERY_THRESHOLD) {
      return '<div class="pd-bundle pd-bundle-free"><p><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Is product par delivery <strong>FREE</strong> hai (Rs 2,999+ order).</p></div>';
    }
    var gap = FREE_DELIVERY_THRESHOLD - p.price;
    var pct = Math.min(100, Math.round(p.price / FREE_DELIVERY_THRESHOLD * 100));
    var html = '<div class="pd-bundle"><p><i class="fa-solid fa-truck-fast" aria-hidden="true"></i> Sirf <strong>' + fmt(gap) +
      '</strong> aur add karein aur delivery <strong>FREE</strong> payein.</p>' +
      '<div class="fd-bar" role="progressbar" aria-label="Free delivery progress" aria-valuemin="0" aria-valuemax="2999" aria-valuenow="' + p.price + '">' +
      '<div class="fd-fill" style="width:' + pct + '%"></div></div>';
    if (gap <= 1600) {
      var addon = null, best = Infinity;
      var winter = { "Men's Fashion": 1, "Women's Fashion": 1, "Fashion Accessories": 1, "Bedding": 1 };
      function genderOf(n) {
        n = n.toLowerCase();
        if (/women|ladies|girls/.test(n)) return "w";
        if (/\bmen\b|mens|for men/.test(n)) return "m";
        return "";
      }
      var pGender = genderOf(p.name);
      PRODUCTS.forEach(function (x) {
        if (x.code === p.code || x.price < gap || x.price > gap + 900 || !x.rating || x.rating < 4.3) return;
        var score = (x.price - gap) - (x.rating - 4.3) * 400;
        if (x.category === p.category) score -= 900;
        else if (winter[p.category] && winter[x.category]) score -= 600;
        var g = genderOf(x.name);
        if (g && pGender && g !== pGender) score += 800;
        if (score < best) { best = score; addon = x; }
      });
      if (addon) {
        html += '<a class="pd-addon" href="' + productUrl(addon.code) + '">' +
          '<img src="' + esc(addon.images[0]) + '" alt="' + esc(addon.name) + '" loading="lazy" referrerpolicy="no-referrer">' +
          '<span class="pd-addon-text"><small>FREE delivery ke liye ye bhi add karein</small>' +
          '<strong>' + esc(addon.name) + '</strong>' +
          '<small>' + fmt(addon.price) + ' · Dono mila kar ' + fmt(p.price + addon.price) + ' — delivery FREE</small></span>' +
          '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>';
      }
    }
    return html + "</div>";
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> ' + esc(msg);
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ---------- Cart ---------- */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem("shonim_cart_v2") || "[]"); } catch (e) { cart = []; }
  cart = cart.filter(function (i) { return byCode[i.code]; });
  function saveCart() { try { localStorage.setItem("shonim_cart_v2", JSON.stringify(cart)); } catch (e) {} }
  function cartQty() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartSubtotal() { return cart.reduce(function (s, i) { return s + byCode[i.code].price * i.qty; }, 0); }
  function addToCart(code, qty, variants) {
    var key = code + "|" + variantText(variants);
    var found = null;
    cart.forEach(function (i) { if (i.key === key) found = i; });
    if (found) found.qty += qty;
    else cart.push({ key: key, code: code, qty: qty, variants: variants || {} });
    saveCart(); renderCart();
    toast("Cart mein add ho gaya");
  }
  function renderCart() {
    var count = cartQty(), badge = $("cartCount");
    badge.textContent = count; badge.hidden = count === 0;
    $("drawerCount").textContent = count ? "(" + count + ")" : "";
    var box = $("cartItems");
    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>Cart khaali hai.<br> Kuch pasand karein aur add karein.</div>';
    } else {
      box.innerHTML = cart.map(function (i, idx) {
        var p = byCode[i.code], vt = variantText(i.variants);
        return '<div class="cart-item">' + imgTag(p) +
          "<div><h4>" + esc(p.name) + "</h4>" +
          (vt ? '<div class="ci-variant">' + esc(vt) + "</div>" : "") +
          '<div class="ci-price">' + fmt(p.price) + " x " + i.qty + " = " + fmt(p.price * i.qty) + "</div></div>" +
          '<div class="ci-controls"><div class="ci-qty">' +
            '<button data-dec="' + idx + '" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>' +
            "<span>" + i.qty + "</span>" +
            '<button data-inc="' + idx + '" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div>' +
          '<button class="ci-remove" data-remove="' + idx + '" aria-label="Remove item" title="Remove"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button></div></div>';
      }).join("");
    }
    var sub = cartSubtotal(), del = deliveryFor(sub);
    $("subTotal").textContent = fmt(sub);
    $("deliveryTotal").textContent = cart.length && del === 0 ? "FREE" : fmt(DELIVERY);
    $("grandTotal").textContent = fmt(cart.length ? sub + del : 0);
    var fdText = $("freeDeliveryText"), fdFill = $("fdFill"), fdWrap = $("fdBarWrap");
    if (fdText && fdFill) {
      var pct = Math.min(100, Math.round(sub / FREE_DELIVERY_THRESHOLD * 100));
      fdFill.style.width = pct + "%";
      if (fdWrap) fdWrap.setAttribute("aria-valuenow", Math.min(sub, FREE_DELIVERY_THRESHOLD));
      fdText.innerHTML = sub >= FREE_DELIVERY_THRESHOLD
        ? '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Mubarak! Aap ke order par delivery <strong>FREE</strong> hai.'
        : '<i class="fa-solid fa-truck-fast" aria-hidden="true"></i> Sirf <strong>' + fmt(FREE_DELIVERY_THRESHOLD - sub) + '</strong> aur add karein aur delivery <strong>FREE</strong> payein (Rs 2,999+ par).';
    }
    $("checkoutBtn").disabled = !cart.length;
    $("checkoutBtn").style.opacity = cart.length ? "1" : ".55";
  }
  function openCart() { $("cartOverlay").hidden = false; document.body.style.overflow = "hidden"; }
  function closeCart() { $("cartOverlay").hidden = true; document.body.style.overflow = ""; }

  /* ---------- Checkout ---------- */
  var checkoutItems = null; /* null = whole cart */
  function currentCheckoutItems() {
    if (checkoutItems) return checkoutItems;
    return cart.map(function (i) { return { code: i.code, qty: i.qty, variants: i.variants }; });
  }
  function openCheckout(items) {
    checkoutItems = items || null;
    var list = currentCheckoutItems();
    if (!list.length) { toast("Pehle cart mein product add karein"); return; }
    var sub = list.reduce(function (s, i) { return s + byCode[i.code].price * i.qty; }, 0);
    var del = deliveryFor(sub);
    $("checkoutSummary").innerHTML =
      list.map(function (i) {
        var p = byCode[i.code], vt = variantText(i.variants);
        return "<p><span>" + esc(p.name) + (vt ? " (" + esc(vt) + ")" : "") + " x " + i.qty + "</span><strong>" + fmt(p.price * i.qty) + "</strong></p>";
      }).join("") +
      "<p><span>Subtotal</span><strong>" + fmt(sub) + "</strong></p>" +
      "<p><span>Delivery</span><strong>" + (del === 0 ? "FREE" : fmt(del)) + "</strong></p>" +
      '<p class="grand"><span>Total (Cash on Delivery)</span><strong>' + fmt(sub + del) + "</strong></p>";
    $("formError").hidden = true;
    closeCart();
    $("checkoutOverlay").hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () { $("fName").focus(); }, 60);
  }
  function closeCheckout() { $("checkoutOverlay").hidden = true; document.body.style.overflow = ""; }
  $("checkoutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("fName").value.trim(), phone = $("fPhone").value.trim(),
        city = $("fCity").value.trim(), address = $("fAddress").value.trim(), note = $("fNote").value.trim();
    var err = $("formError");
    function fail(msg) { err.textContent = msg; err.hidden = false; }
    if (name.length < 3) return fail("Baraye meharbani apna poora naam likhein.");
    var phoneDigits = phone.replace(/[\s\-()]/g, "");
    if (!/^(\+92|92|0)3\d{9}$/.test(phoneDigits)) return fail("Sahi Pakistani mobile number likhein, masalan 0300 1234567.");
    phone = "0" + phoneDigits.replace(/^(\+92|92)/, "").replace(/^0/, "");
    if (!city) return fail("Apna sheher likhein.");
    if (address.length < 10) return fail("Poora address likhein taake delivery aasan ho.");
    err.hidden = true;
    var list = currentCheckoutItems();
    var sub = list.reduce(function (s, i) { return s + byCode[i.code].price * i.qty; }, 0);
    var lines = ["Assalamualaikum! Mujhe ShoNim Choices se order karna hai.", "", "ORDER DETAILS:"];
    list.forEach(function (i, n) {
      var p = byCode[i.code], vt = variantText(i.variants);
      lines.push((n + 1) + ". " + p.name);
      lines.push("   Product Code: " + p.code);
      if (vt) lines.push("   " + vt);
      lines.push("   Quantity: " + i.qty + "  |  Price: " + fmt(p.price) + "  |  Total: " + fmt(p.price * i.qty));
    });
    var del = deliveryFor(sub);
    lines.push("", "Subtotal: " + fmt(sub), "Delivery: " + (del === 0 ? "FREE (Rs 2,999+ order)" : fmt(del)), "Grand Total (COD): " + fmt(sub + del),
      "", "CUSTOMER DETAILS:", "Name: " + name, "Phone: " + phone, "City: " + city, "Address: " + address);
    if (note) lines.push("Note: " + note);
    lines.push("", "Payment: Cash on Delivery");
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")), "_blank");
    toast("WhatsApp khul raha hai — bas Send dabayein");
    closeCheckout();
  });

  /* ---------- Home: hero, marquee, categories ---------- */
  var categories = [];
  PRODUCTS.forEach(function (p) { if (categories.indexOf(p.category) === -1) categories.push(p.category); });
  function catCount(c) { return PRODUCTS.filter(function (p) { return p.category === c; }).length; }

  function renderHero() {
    $("statProducts").textContent = PRODUCTS.length + "+";
    var HERO_CODES = ["MZ67400000238CYCH", "MZ34900000121SATR", "MZ4261200013NT"];
    var top = HERO_CODES.map(function (c) { return byCode[c]; }).filter(Boolean);
    if (top.length < 3) {
      PRODUCTS.filter(function (p) { return p.sold && top.indexOf(p) === -1; })
        .sort(function (a, b) { return b.sold - a.sold; })
        .slice(0, 3 - top.length).forEach(function (p) { top.push(p); });
    }
    $("heroCards").innerHTML = top.map(function (p) {
      return '<figure class="hero-card">' + imgTag(p) + "<figcaption>" + esc(p.name) + '</figcaption><div class="hc-price">' + fmt(p.price) + "</div></figure>";
    }).join("");
    var items = [
      ["fa-solid fa-money-bill-wave", "Cash on Delivery"],
      ["fa-solid fa-truck-fast", "Fast Nationwide Delivery"],
      ["fa-solid fa-shield-halved", "Quality Checked Products"],
      ["fa-brands fa-whatsapp", "WhatsApp Par Aasan Order"],
      ["fa-solid fa-boxes-stacked", PRODUCTS.length + "+ Handpicked Products"],
      ["fa-solid fa-star", "Real Ratings & Reviews"]
    ];
    var html = items.map(function (i) { return '<span><i class="' + i[0] + '" aria-hidden="true"></i> ' + i[1] + "</span>"; }).join("");
    $("marqueeTrack").innerHTML = html + html;
  }
  function catImage(c) {
    var lovedNum = function (p) { return parseInt(String(p.loved || "0").replace(/[^0-9]/g, ""), 10) || 0; };
    var best = PRODUCTS.filter(function (p) { return p.category === c && p.images && p.images[0]; })
      .sort(function (a, b) { return (lovedNum(b) - lovedNum(a)) || ((b.rating || 0) - (a.rating || 0)) || ((b.sold || 0) - (a.sold || 0)); })[0];
    return best ? best.images[0] : "";
  }
  function renderCategories() {
    $("catGrid").innerHTML = categories.map(function (c) {
      var img = catImage(c);
      return '<button class="cat-tile" data-cat="' + esc(c) + '" aria-label="Shop ' + esc(c) + '">' +
        (img ? '<img class="cat-img" src="' + esc(img) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : "") +
        '<span class="cat-shade" aria-hidden="true"></span>' +
        '<span class="cat-icon"><i class="' + (CAT_ICONS[c] || "fa-solid fa-bag-shopping") + '" aria-hidden="true"></i></span>' +
        '<span class="cat-label">' + esc(c) + "<small>" + catCount(c) + " products</small></span></button>";
    }).join("");
    $("footerCats").innerHTML = categories.map(function (c) {
      return '<li><a href="#shop" data-cat-link="' + esc(c) + '">' + esc(c) + "</a></li>";
    }).join("");
  }
  function renderBest() {
    var best = PRODUCTS.filter(function (p) { return p.sold; }).sort(function (a, b) { return b.sold - a.sold; }).slice(0, 12);
    $("bestScroll").innerHTML = best.map(cardHTML).join("");
  }

  /* ---------- Shop ---------- */
  var state = { cat: "All", query: "", sort: "featured" };
  function renderChips() {
    var all = ["All"].concat(categories);
    $("chips").innerHTML = all.map(function (c) {
      return '<button class="chip' + (state.cat === c ? " active" : "") + '" data-chip="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
  }
  function renderShop() {
    var list = PRODUCTS.filter(function (p) {
      if (state.cat !== "All" && p.category !== state.cat) return false;
      if (state.query) {
        var q = state.query.toLowerCase();
        return (p.name + " " + p.category + " " + p.code).toLowerCase().indexOf(q) !== -1;
      }
      return true;
    });
    if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "rating") list.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0); });
    else if (state.sort === "sold") list.sort(function (a, b) { return (b.sold || 0) - (a.sold || 0); });
    $("productGrid").innerHTML = list.map(cardHTML).join("");
    $("emptyState").hidden = list.length > 0;
    $("shopCount").textContent = list.length + " products" + (state.cat !== "All" ? " in " + state.cat : "") + " — pasandeeda product par click karke details, photos aur size/colour dekhein.";
  }
  function setCategory(c, scroll) {
    state.cat = c; renderChips(); renderShop();
    if (scroll) { showHome(); var el = $("shop"); if (el) el.scrollIntoView({ behavior: "smooth" }); }
  }

  /* ---------- Product details page ---------- */
  var HOME_TITLE = document.title;
  var pdState = null;
  function showHome() {
    $("productView").hidden = true;
    $("homeView").hidden = false;
    document.title = HOME_TITLE;
    pdState = null;
  }
  function renderProduct(code) {
    var p = byCode[code];
    if (!p) { showHome(); toast("Product nahi mila"); return; }
    var selected = {};
    Object.keys(p.variants || {}).forEach(function (k) { if (p.variants[k].length) selected[k] = p.variants[k][0]; });
    pdState = { code: code, qty: 1, selected: selected, imgIndex: 0 };
    var related = PRODUCTS.filter(function (x) { return x.category === p.category && x.code !== code; }).slice(0, 8);
    if (related.length < 4) {
      PRODUCTS.forEach(function (x) { if (related.length < 8 && x.code !== code && related.indexOf(x) === -1) related.push(x); });
    }
    var variantHTML = Object.keys(p.variants || {}).filter(function (k) { return p.variants[k].length; }).map(function (k) {
      return '<div class="variant-group"><h3>' + esc(k) + ': <span data-variant-label="' + esc(k) + '">' + esc(selected[k]) + "</span></h3>" +
        '<div class="variant-chips">' + p.variants[k].map(function (v) {
          return '<button class="vchip' + (v === selected[k] ? " active" : "") + '" data-variant="' + esc(k) + '" data-value="' + esc(v) + '" aria-pressed="' + (v === selected[k]) + '">' + esc(v) + "</button>";
        }).join("") + "</div></div>";
    }).join("");
    var waShare = "https://wa.me/?text=" + encodeURIComponent(p.name + " — " + fmt(p.price) + " | ShoNim Choices: " + shareUrl(code));
    $("productView").innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>' +
      ' <a href="#shop" data-cat-link="' + esc(p.category) + '">' + esc(p.category) + '</a> <i class="fa-solid fa-chevron-right" aria-hidden="true"></i> <span class="bc-title">' + esc(p.name) + "</span></nav>" +
      '<button class="back-btn" id="pdBack"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to Shop</button>' +
      '<div class="pd-layout">' +
        '<div class="pd-gallery"><div class="pd-main">' +
          '<img id="pdMainImg" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" referrerpolicy="no-referrer">' +
          badgeHTML(p) +
          (p.images.length > 1 ? '<span class="pd-count" id="pdCount">1 / ' + p.images.length + "</span>" : "") +
        "</div>" +
        (p.images.length > 1 ? '<div class="pd-thumbs" id="pdThumbs">' + p.images.map(function (src, i) {
          return '<button class="pd-thumb' + (i === 0 ? " active" : "") + '" data-thumb="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + esc(p.name) + '">' +
            '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer"></button>';
        }).join("") + "</div>" : "") +
        "</div>" +
        '<div class="pd-info">' +
          '<p class="card-cat">' + esc(p.category) + "</p>" +
          "<h1>" + esc(p.name) + "</h1>" +
          '<div class="pd-meta">' + metaHTML(p) +
            (p.sold ? '<span class="pd-pill"><i class="fa-solid fa-fire" aria-hidden="true"></i> ' + p.sold + " sold this month</span>" : "") +
            (p.loved ? '<span class="pd-pill"><i class="fa-solid fa-heart" aria-hidden="true"></i> ' + esc(p.loved) + " loved</span>" : "") +
          "</div>" +
          '<p class="pd-price">' + fmt(p.price) + "</p>" +
          '<p class="pd-cod"><i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i> Cash on Delivery available — payment product milne par.</p>' +
          bundleHTML(p) +
          variantHTML +
          '<div class="qty-row"><span>Quantity</span><div class="qty-ctrl">' +
            '<button id="pdMinus" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>' +
            '<span id="pdQty" aria-live="polite">1</span>' +
            '<button id="pdPlus" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>' +
          "</div></div>" +
          '<div class="pd-actions">' +
            '<button class="btn btn-outline" id="pdAdd"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i> Add to Cart</button>' +
            '<button class="btn btn-primary" id="pdBuy"><i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now</button>' +
          "</div>" +
          '<div class="pd-sticky" aria-label="Quick buy">' +
            '<div class="pd-sticky-price">' + fmt(p.price) + '<small>Cash on Delivery</small></div>' +
            '<button class="btn btn-outline" id="pdAddSticky" aria-label="Add to cart"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i></button>' +
            '<button class="btn btn-primary" id="pdBuySticky"><i class="fa-solid fa-bolt" aria-hidden="true"></i> Buy Now</button>' +
          "</div>" +
          '<div class="share-row">' +
            '<button class="share-btn" id="pdShare"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i> Share Product</button>' +
            '<button class="share-btn" id="pdCopy"><i class="fa-solid fa-link" aria-hidden="true"></i> Copy Link</button>' +
            '<a class="share-btn wa" href="' + waShare + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp Share</a>' +
          "</div>" +
          '<div class="pd-trust">' +
            '<div><i class="fa-solid fa-money-bill-wave" aria-hidden="true"></i>Cash on Delivery</div>' +
            '<div><i class="fa-solid fa-truck-fast" aria-hidden="true"></i>3–5 Days Delivery</div>' +
            '<div><i class="fa-brands fa-whatsapp" aria-hidden="true"></i>WhatsApp Support</div>' +
          "</div>" +
          '<div class="pd-desc"><h2><i class="fa-solid fa-circle-info accent" aria-hidden="true"></i> Product Details</h2><p>' + esc(p.description || "") + "</p>" +
          '<p class="pd-code">Product Code: <strong>' + esc(p.code) + "</strong></p></div>" +
          reviewsHTML(p) +
        "</div>" +
      "</div>" +
      (related.length ? '<div class="related"><h2>Related Products</h2><div class="grid">' + related.map(cardHTML).join("") + "</div></div>" : "");
    $("homeView").hidden = true;
    $("productView").hidden = false;
    document.title = p.name + " — " + fmt(p.price) + " | ShoNim Choices";
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    bindProductPage(p);
  }
  function setPdImage(p, idx) {
    if (!pdState) return;
    pdState.imgIndex = idx;
    var main = $("pdMainImg");
    main.onerror = function () {
      main.onerror = null;
      var thumbs = document.querySelectorAll(".pd-thumb");
      if (thumbs[idx]) thumbs[idx].style.display = "none";
      var next = p.images.findIndex(function (_, i) { return i > idx && (!thumbs[i] || thumbs[i].style.display !== "none"); });
      if (next !== -1) setPdImage(p, next); else main.src = PLACEHOLDER;
    };
    main.src = p.images[idx];
    var count = $("pdCount");
    if (count) count.textContent = (idx + 1) + " / " + p.images.length;
    document.querySelectorAll(".pd-thumb").forEach(function (t, i) { t.classList.toggle("active", i === idx); });
  }
  function bindProductPage(p) {
    $("pdBack").addEventListener("click", function () {
      if (history.length > 1) history.back(); else location.hash = "#shop";
    });
    document.querySelectorAll(".pd-thumb").forEach(function (t) {
      var img = t.querySelector("img");
      img.addEventListener("error", function () { t.style.display = "none"; });
      t.addEventListener("click", function () { setPdImage(p, Number(t.getAttribute("data-thumb"))); });
    });
    var main = $("pdMainImg"), startX = null;
    setPdImage(p, 0); /* installs broken-image fallback */
    main.addEventListener("touchstart", function (e) { startX = e.changedTouches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", function (e) {
      if (startX === null || p.images.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX; startX = null;
      if (Math.abs(dx) < 40) return;
      var idx = pdState.imgIndex + (dx < 0 ? 1 : -1);
      if (idx < 0) idx = p.images.length - 1;
      if (idx >= p.images.length) idx = 0;
      setPdImage(p, idx);
    }, { passive: true });
    document.querySelectorAll("[data-variant]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-variant"), v = btn.getAttribute("data-value");
        pdState.selected[k] = v;
        document.querySelectorAll('[data-variant="' + k + '"]').forEach(function (b) {
          var on = b.getAttribute("data-value") === v;
          b.classList.toggle("active", on); b.setAttribute("aria-pressed", on);
        });
        var label = document.querySelector('[data-variant-label="' + k + '"]');
        if (label) label.textContent = v;
      });
    });
    $("pdMinus").addEventListener("click", function () { pdState.qty = Math.max(1, pdState.qty - 1); $("pdQty").textContent = pdState.qty; });
    $("pdPlus").addEventListener("click", function () { pdState.qty = Math.min(99, pdState.qty + 1); $("pdQty").textContent = pdState.qty; });
    function doAdd() { addToCart(p.code, pdState.qty, Object.assign({}, pdState.selected)); openCart(); }
    function doBuy() { openCheckout([{ code: p.code, qty: pdState.qty, variants: Object.assign({}, pdState.selected) }]); }
    $("pdAdd").addEventListener("click", doAdd);
    $("pdBuy").addEventListener("click", doBuy);
    var addSticky = $("pdAddSticky"), buySticky = $("pdBuySticky");
    if (addSticky) addSticky.addEventListener("click", doAdd);
    if (buySticky) buySticky.addEventListener("click", doBuy);
    function copyLink() {
      var url = shareUrl(p.code);
      function done() { toast("Product link copy ho gaya"); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt("Product link copy karein:", url); });
      else prompt("Product link copy karein:", url);
    }
    $("pdCopy").addEventListener("click", copyLink);
    $("pdShare").addEventListener("click", function () {
      var data = { title: p.name + " | ShoNim Choices", text: p.name + " — " + fmt(p.price) + " (Cash on Delivery)", url: shareUrl(p.code) };
      if (navigator.share) navigator.share(data).catch(function () {});
      else copyLink();
    });
  }

  /* ---------- Router ---------- */
  function route() {
    var hash = location.hash || "";
    var m = hash.match(/^#\/product\/(.+)$/);
    if (m) { renderProduct(decodeURIComponent(m[1])); return; }
    showHome();
    if (hash && hash !== "#/" && hash !== "#") {
      var el = document.querySelector(hash);
      if (el) setTimeout(function () { el.scrollIntoView({ behavior: "smooth" }); }, 30);
    } else {
      window.scrollTo({ top: 0 });
    }
  }
  window.addEventListener("hashchange", route);

  /* ---------- Global clicks ---------- */
  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) {
      var p1 = byCode[add.getAttribute("data-add")];
      if (hasVariants(p1)) { location.hash = productUrl(p1.code); toast("Pehle size / colour select karein"); }
      else addToCart(p1.code, 1, {});
      return;
    }
    var buy = e.target.closest("[data-buy]");
    if (buy) {
      var p2 = byCode[buy.getAttribute("data-buy")];
      if (hasVariants(p2)) { location.hash = productUrl(p2.code); toast("Size / colour select karke Buy Now dabayein"); }
      else openCheckout([{ code: p2.code, qty: 1, variants: {} }]);
      return;
    }
    var chip = e.target.closest("[data-chip]");
    if (chip) { setCategory(chip.getAttribute("data-chip"), false); return; }
    var tile = e.target.closest("[data-cat]");
    if (tile) { setCategory(tile.getAttribute("data-cat"), true); return; }
    var catLink = e.target.closest("[data-cat-link]");
    if (catLink) { setCategory(catLink.getAttribute("data-cat-link"), false); return; }
    var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rem = e.target.closest("[data-remove]");
    if (inc) { cart[Number(inc.getAttribute("data-inc"))].qty++; saveCart(); renderCart(); }
    if (dec) {
      var i = Number(dec.getAttribute("data-dec"));
      cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1);
      saveCart(); renderCart();
    }
    if (rem) { cart.splice(Number(rem.getAttribute("data-remove")), 1); saveCart(); renderCart(); }
  });

  $("cartBtn").addEventListener("click", openCart);
  $("cartClose").addEventListener("click", closeCart);
  $("continueBtn").addEventListener("click", closeCart);
  $("checkoutBtn").addEventListener("click", function () { openCheckout(null); });
  $("checkoutClose").addEventListener("click", closeCheckout);
  $("cartOverlay").addEventListener("click", function (e) { if (e.target === this) closeCart(); });
  $("checkoutOverlay").addEventListener("click", function (e) { if (e.target === this) closeCheckout(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeCart(); closeCheckout(); }
  });
  $("headerSearchBtn").addEventListener("click", function () {
    if (!$("productView").hidden) location.hash = "#shop";
    setTimeout(function () {
      $("shop").scrollIntoView({ behavior: "smooth" });
      $("searchInput").focus();
    }, 60);
  });
  $("searchInput").addEventListener("input", function () { state.query = this.value.trim(); renderShop(); });
  $("sortSelect").addEventListener("change", function () { state.sort = this.value; renderShop(); });

  /* ---------- Init ---------- */
  $("year").textContent = new Date().getFullYear();
  renderHero(); renderCategories(); renderBest(); renderChips(); renderShop(); renderCart();
  route();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
  }
})();
