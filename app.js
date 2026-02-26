const state = {
  currentRole: null,
  users: [],
  pendingSellers: [],
  products: [
    {
      id: crypto.randomUUID(),
      name: "Fresh Maize",
      description: "Locally grown and sun-dried.",
      category: "Cereals",
      quantity: "Per Kilogram",
      price: 2,
      seller: "Kiazala Farms",
      location: "Morogoro",
      imageUrl: "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: crypto.randomUUID(),
      name: "Organic Spinach",
      description: "Harvested today.",
      category: "Vegetables",
      quantity: "Per Bundle",
      price: 1,
      seller: "Green Valley",
      location: "Arusha",
      imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80"
    }
  ],
  cart: [],
  reviews: [],
  feedback: [],
  activity: ["System initialized"]
};

const el = {
  roleButtons: document.querySelectorAll("[data-role]"),
  roleHint: document.getElementById("role-hint"),
  sellerExtra: document.getElementById("seller-extra"),
  accountForm: document.getElementById("account-form"),
  accountMsg: document.getElementById("account-msg"),
  sellerSection: document.getElementById("seller-section"),
  buyerSection: document.getElementById("buyer-section"),
  adminSection: document.getElementById("admin-section"),
  productForm: document.getElementById("product-form"),
  productMsg: document.getElementById("product-msg"),
  sellerListings: document.getElementById("seller-listings"),
  products: document.getElementById("products"),
  search: document.getElementById("search"),
  filterCategory: document.getElementById("filter-category"),
  maxPrice: document.getElementById("max-price"),
  cart: document.getElementById("cart"),
  checkout: document.getElementById("checkout"),
  checkoutMsg: document.getElementById("checkout-msg"),
  pendingSellers: document.getElementById("pending-sellers"),
  activityFeed: document.getElementById("activity-feed"),
  chatInput: document.getElementById("chat-input"),
  chatSend: document.getElementById("chat-send"),
  chatOutput: document.getElementById("chat-output"),
  reviewForm: document.getElementById("review-form"),
  feedbackForm: document.getElementById("feedback-form"),
  feedbackMsg: document.getElementById("feedback-msg")
};

const geminiService = {
  async ask(question) {
    const lower = question.toLowerCase();
    const swahili = /nina|bei|matunda|mboga|kuuza|kununua/.test(lower);

    if (swahili) {
      return "Ninaweza kusaidia kupata bidhaa, bei, au maelekezo ya kuuza. Jaribu: 'onyesha mboga chini ya 5'.";
    }
    if (lower.includes("sell")) {
      return "To sell: sign in as Seller/Producer, complete profile verification, then publish products from the listing form.";
    }
    if (lower.includes("cheap") || lower.includes("low price")) {
      return "Tip: use max price filter and category filter to discover affordable products quickly.";
    }
    return "I can help with product search, seller onboarding, and marketplace support in English or Swahili.";
  },
  rankProducts(query, products) {
    const q = query.toLowerCase().trim();
    if (!q) return products;
    return [...products].sort((a, b) => {
      const aScore = `${a.name} ${a.description} ${a.category}`.toLowerCase().includes(q) ? 1 : 0;
      const bScore = `${b.name} ${b.description} ${b.category}`.toLowerCase().includes(q) ? 1 : 0;
      return bScore - aScore;
    });
  }
};

function logActivity(text) {
  state.activity.unshift(`${new Date().toLocaleString()}: ${text}`);
  renderAdmin();
}

function setRole(role) {
  state.currentRole = role;
  el.roleHint.textContent = `Selected role: ${role}`;
  el.sellerExtra.classList.toggle("hidden", role !== "seller");
  el.sellerSection.classList.toggle("hidden", role !== "seller");
  el.buyerSection.classList.toggle("hidden", role !== "buyer");
  el.adminSection.classList.toggle("hidden", role !== "admin");
}

function renderProducts() {
  const keyword = el.search.value || "";
  const category = el.filterCategory.value;
  const maxPrice = Number(el.maxPrice.value || Infinity);

  const filtered = geminiService
    .rankProducts(keyword, state.products)
    .filter((p) => !category || p.category === category)
    .filter((p) => p.price <= maxPrice);

  el.products.innerHTML = filtered
    .map(
      (p) => `
      <article class="product">
        <img src="${p.imageUrl || "https://via.placeholder.com/320x200?text=Farm+Product"}" alt="${p.name}" />
        <strong>${p.name}</strong>
        <p>${p.description}</p>
        <p>${p.category} | ${p.quantity}</p>
        <p><strong>$${p.price}</strong> - ${p.location}</p>
        <button class="btn" data-add="${p.id}">Add to cart</button>
      </article>`
    )
    .join("");
}

function renderCart() {
  el.cart.innerHTML = state.cart
    .map((item) => `<li>${item.name} x1 - $${item.price}</li>`)
    .join("");
}

function renderSellerListings() {
  const ownProducts = state.products.filter((p) => p.seller === "My Farm");
  el.sellerListings.innerHTML = ownProducts
    .map((p) => `<li>${p.name} (${p.category}) - $${p.price}</li>`)
    .join("");
}

function renderAdmin() {
  el.pendingSellers.innerHTML = state.pendingSellers
    .map(
      (s, index) => `
      <li>
        ${s.businessName || s.name} - ${s.location || "Unknown"}
        <button class="btn btn--alt" data-approve="${index}">Approve</button>
      </li>`
    )
    .join("");

  el.activityFeed.innerHTML = state.activity.map((a) => `<li>${a}</li>`).join("");
}

el.roleButtons.forEach((btn) => {
  btn.addEventListener("click", () => setRole(btn.dataset.role));
});

el.accountForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!state.currentRole) {
    el.accountMsg.textContent = "Select a role first.";
    return;
  }

  const payload = Object.fromEntries(new FormData(el.accountForm).entries());
  payload.role = state.currentRole;
  state.users.push(payload);

  if (payload.role === "seller") {
    state.pendingSellers.push(payload);
    el.accountMsg.textContent = "Seller account created. Waiting for admin approval.";
    logActivity(`New seller registration: ${payload.businessName || payload.name}`);
  } else {
    el.accountMsg.textContent = `${payload.role} account created successfully.`;
    logActivity(`New ${payload.role} account: ${payload.name}`);
  }

  el.accountForm.reset();
});

el.productForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const product = {
    id: crypto.randomUUID(),
    name: document.getElementById("productName").value,
    description: document.getElementById("productDesc").value,
    category: document.getElementById("category").value,
    quantity: document.getElementById("quantity").value,
    price: Number(document.getElementById("price").value),
    imageUrl: document.getElementById("imageUrl").value,
    seller: "My Farm",
    location: "Local"
  };

  state.products.push(product);
  el.productMsg.textContent = "Product listed successfully.";
  logActivity(`Product listed: ${product.name}`);
  el.productForm.reset();
  renderProducts();
  renderSellerListings();
});

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const product = state.products.find((p) => p.id === addButton.dataset.add);
    if (product) {
      state.cart.push(product);
      renderCart();
    }
  }

  const approveButton = event.target.closest("[data-approve]");
  if (approveButton) {
    const idx = Number(approveButton.dataset.approve);
    const seller = state.pendingSellers.splice(idx, 1)[0];
    if (seller) {
      logActivity(`Seller approved: ${seller.businessName || seller.name}`);
      renderAdmin();
    }
  }
});

[el.search, el.filterCategory, el.maxPrice].forEach((node) => {
  node.addEventListener("input", renderProducts);
});

el.checkout.addEventListener("click", () => {
  if (!state.cart.length) {
    el.checkoutMsg.textContent = "Cart is empty.";
    return;
  }

  const total = state.cart.reduce((sum, item) => sum + item.price, 0);
  el.checkoutMsg.textContent = `Order placed. Total: $${total.toFixed(2)}`;
  logActivity(`Checkout completed for $${total.toFixed(2)}`);
  state.cart = [];
  renderCart();
});

el.chatSend.addEventListener("click", async () => {
  const question = el.chatInput.value.trim();
  if (!question) return;
  el.chatOutput.textContent = "Thinking...";
  el.chatOutput.textContent = await geminiService.ask(question);
});

el.reviewForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const review = {
    seller: document.getElementById("sellerReview").value,
    rating: Number(document.getElementById("rating").value),
    text: document.getElementById("reviewText").value
  };
  state.reviews.push(review);
  logActivity(`New review for ${review.seller} with rating ${review.rating}`);
  el.reviewForm.reset();
  el.feedbackMsg.textContent = "Review submitted. Thank you.";
});

el.feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = document.getElementById("feedbackText").value;
  state.feedback.push(text);
  logActivity("Platform feedback submitted");
  el.feedbackForm.reset();
  el.feedbackMsg.textContent = "Feedback received.";
});

renderProducts();
renderCart();
renderSellerListings();
renderAdmin();
