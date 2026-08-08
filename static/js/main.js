
// Combined JS for all pages (moved from script.js/main.js)

// === index.js & collection.js shared behavior ===

(function () {
  // Fade-in animation on scroll
  const fadeSelectors = [
    ".hero",
    ".product-card",
    "footer",
    ".container",
    ".header-container",
    ".cart-items article",
  ];
  const fadeElements = document.querySelectorAll(fadeSelectors.join(", "));

  fadeElements.forEach((el) => {
    el.style.opacity = 0;
    el.style.transform = "translateY(40px)";
    el.style.transition = "all 0.9s ease";
  });

  function fadeInOnScroll() {
    fadeElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 100) {
        el.style.opacity = 1;
        el.style.transform = "translateY(0)";
      }
    });
  }

  window.addEventListener("scroll", fadeInOnScroll);
  fadeInOnScroll();

  // Lazy load images with fade-in
  document.querySelectorAll("img[loading='lazy']").forEach((img) => {
    if (img.complete) img.classList.add("loaded");
    else img.addEventListener("load", () => img.classList.add("loaded"));
  });

  // Search form behavior (only for real search forms)
  const searchForm =
    document.querySelector("form.search-bar") ||
    (document.querySelector("header form")?.querySelector("input[type='search']") ? document.querySelector("header form") : null);

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = searchForm.querySelector("input[type='search']");
      const searchValue = input ? input.value.trim() : "";
      if (searchValue) alert(`🔍 You searched for: "${searchValue}"`);
      else alert("Please enter something to search!");
      if (input) input.value = "";
    });
  }

  // Cart count for pages with .add-to-cart
  const addToCartButtons = document.querySelectorAll(".add-to-cart");
  if (addToCartButtons.length) {
    const parsePrice = (text) => {
      const n = parseInt(String(text || "").replace(/[^0-9]/g, ""), 10);
      return Number.isFinite(n) ? n : 0;
    };

    const getProductFromButton = (button) => {
      const card = button.closest(".product-card");
      if (!card) return null;

      const name = card.querySelector("h3")?.textContent?.trim() || "";
      const priceText = card.querySelector(".price")?.textContent || card.querySelector("p")?.textContent || "";
      const price = parsePrice(priceText);
      const imgEl = card.querySelector("img");
      const image = imgEl ? imgEl.getAttribute("src") || "" : "";

      return { name, price, image };
    };

    addToCartButtons.forEach((button) => {
      button.addEventListener("click", async (e) => {
        e.preventDefault();
        const product = getProductFromButton(button);
        if (!product || !product.name) return;

        try {
          const res = await fetch("/add_to_cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product),
          });

          if (!res.ok) return;
          window.location.href = "/cart";
        } catch {
          // ignore
        }
      });
    });
  }

  // Navbar hover fix
  document.querySelectorAll("nav a, nav button").forEach((link) => {
    link.addEventListener("mouseover", () => (link.style.color = "#f1f1f1"));
    link.addEventListener("mouseout", () => (link.style.color = "white"));
  });

  // Smooth scroll for # links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Newsletter form
  const newsletterForm = document.querySelector(".newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector("input");
      const email = input ? input.value.trim() : "";
      if (email) alert(`🎉 Thank you for subscribing, ${email}!`);
      if (input) input.value = "";
    });
  }

  // Buy Now button scrolls to collection on home
  const buyNowBtn = document.getElementById("buyNowBtn");
  const collectionSection = document.getElementById("collection");
  if (buyNowBtn && collectionSection) {
    buyNowBtn.addEventListener("click", () => {
      collectionSection.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Footer year
  const footerText = document.querySelector(".footer-bottom p");
  if (footerText) {
    const currentYear = new Date().getFullYear();
    footerText.textContent = `© ${currentYear} Velora Clothing. All Rights Reserved.`;
  }
})();

// === about.js specific behavior ===

(function () {
  if (!document.body.classList.contains("about-page")) return;

  const heroImg = document.querySelector(".about-image img");
  if (heroImg) {
    const setLoaded = () => heroImg.classList.add("loaded");
    heroImg.addEventListener("load", setLoaded);
    if (heroImg.complete) setLoaded();
  }

  const searchForm = document.querySelector("header form");
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = searchForm.querySelector("input[type='search']");
      const term = input ? input.value.trim() : "";
      if (term) alert(`Simulating search for: "${term}"`);
      if (input) input.value = "";
    });
  }

  // Prevent footer dummy links from jumping
  document.querySelectorAll('footer a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });
})();

// === contact.js specific behavior ===

(function () {
  if (!document.body.classList.contains("contact-page")) return;

  const searchBtn = document.querySelector(".search-bar button");
  const searchInput = document.querySelector(".search-bar input");
  if (searchBtn && searchInput) {
    searchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (query) alert(`🔍 Searching for "${query}"...`);
      else alert("Please enter something to search!");
      searchInput.value = "";
    });
  }

  // Let browser handle form validation (required + type="email")

  const cartBtn = document.querySelector(".cart-btn");
  if (cartBtn) {
    cartBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert("🛒 Your cart is currently empty!");
    });
  }
})();

// FAQ accordion (single open) - shared for any page that has FAQ markup
(function () {
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  if (!faqItems.length) return;

  const closeItem = (item) => {
    item.classList.remove("open");
    const btn = item.querySelector(".faq-question");
    const panel = item.querySelector(".faq-answer");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (panel) panel.style.maxHeight = "0px";
  };

  const openItem = (item) => {
    item.classList.add("open");
    const btn = item.querySelector(".faq-question");
    const panel = item.querySelector(".faq-answer");
    const inner = item.querySelector(".faq-answer-inner");
    if (btn) btn.setAttribute("aria-expanded", "true");
    if (panel && inner) panel.style.maxHeight = inner.scrollHeight + "px";
  };

  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((i) => closeItem(i));
      if (!isOpen) openItem(item);
    });
  });

  window.addEventListener("resize", () => {
    const open = faqItems.find((i) => i.classList.contains("open"));
    if (!open) return;
    const panel = open.querySelector(".faq-answer");
    const inner = open.querySelector(".faq-answer-inner");
    if (panel && inner) panel.style.maxHeight = inner.scrollHeight + "px";
  });
})();

// === cart.js specific behavior ===

(function () {
  if (!document.body.classList.contains("cart-page")) return;

  const searchForm = document.querySelector(".search-bar");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = searchForm.querySelector("input");
      const query = input ? input.value.trim() : "";
      if (query) alert(`🔍 Searching for "${query}"...`);
      else alert("Please enter a keyword to search.");
      if (input) input.value = "";
    });
  }

  const qtyInputs = document.querySelectorAll(".cart-items input[type='number'][data-key]");
  qtyInputs.forEach((input) => {
    input.addEventListener("change", async () => {
      const key = input.getAttribute("data-key") || "";
      let qty = parseInt(input.value || "1", 10);
      if (!Number.isFinite(qty) || qty < 1) qty = 1;
      input.value = String(qty);

      try {
        await fetch("/update_cart_item", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, qty }),
        });
        window.location.reload();
      } catch {
        // ignore
      }
    });
  });

  document.querySelectorAll(".cart-items button[data-remove-key]").forEach((button) => {
    button.addEventListener("click", async () => {
      const key = button.getAttribute("data-remove-key") || "";
      const confirmRemove = confirm("Remove this item from your cart?");
      if (!confirmRemove) return;

      try {
        await fetch("/remove_cart_item", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key }),
        });
        window.location.reload();
      } catch {
        // ignore
      }
    });
  });

  const checkoutBtn = document.querySelector(".order-summary button");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      alert("🛍 Proceeding to checkout... Thank you for shopping with Velora Clothing!");
    });
  }

  document.querySelectorAll(".cart-items article").forEach((item, i) => {
    item.style.opacity = "0";
    item.style.transform = "translateY(20px)";
    item.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    setTimeout(() => {
      item.style.opacity = "1";
      item.style.transform = "translateY(0)";
    }, i * 200);
  });

  // totals are rendered server-side
})();

