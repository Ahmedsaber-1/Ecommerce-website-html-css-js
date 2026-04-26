let category_nav_list = document.querySelector(".category_nav_list");
const CART_STORAGE_KEY = "cart";
const FAVORITES_STORAGE_KEY = "favorites";

function Open_Categ_list() {
  category_nav_list.classList.toggle("active");
}

let nav_links = document.querySelector(".nav_links");

function open_Menu() {
  nav_links.classList.toggle("active");
}

var cart = document.querySelector(".cart");

function open_close_cart() {
  cart.classList.toggle("active");
}

fetch("products.json")
  .then((response) => response.json())
  .then((data) => {
    const addToCartButtons = document.querySelectorAll(".btn_add_cart");

    addToCartButtons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const productId = event.target.getAttribute("data-id");
        const selcetedProduct = data.find((product) => product.id == productId);

        if (!selcetedProduct) return;
        addToCart(selcetedProduct);

        const allMatchingButtons = document.querySelectorAll(
          `.btn_add_cart[data-id="${productId}"]`,
        );

        allMatchingButtons.forEach((btn) => {
          btn.classList.add("active");
          btn.innerHTML = `      <i class="fa-solid fa-cart-shopping"></i> Item in cart`;
        });
      });
    });
  })
  .catch((_error) => {
    // Keep UI usable even if products cannot be loaded.
  });

function getCartItems() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    return Array.isArray(cart) ? cart : [];
  } catch (_error) {
    return [];
  }
}

function setCartItems(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function getFavoriteItems() {
  try {
    const favourites = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)) || [];
    return Array.isArray(favourites) ? favourites : [];
  } catch (_error) {
    return [];
  }
}

function setFavoriteItems(favourites) {
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favourites));
}

function updateFavouriteCount() {
  const favourites = getFavoriteItems();
  const favouriteCountElements = document.querySelectorAll(".count_favourite");

  favouriteCountElements.forEach((element) => {
    element.textContent = favourites.length;
  });
}

function updateFavouriteButtonsState(productId, isActive) {
  const matchingFavouriteButtons = document.querySelectorAll(
    `.icon_product[data-id="${productId}"]`,
  );

  matchingFavouriteButtons.forEach((button) => {
    button.classList.toggle("active", isActive);
  });
}

function toggleFavourite(productId) {
  if (!productId) return;

  const favourites = getFavoriteItems();
  const itemIndex = favourites.findIndex(
    (id) => String(id) === String(productId),
  );
  const isActive = itemIndex === -1;

  if (isActive) {
    favourites.push(productId);
  } else {
    favourites.splice(itemIndex, 1);
  }

  setFavoriteItems(favourites);
  updateFavouriteButtonsState(productId, isActive);
  updateFavouriteCount();
}

function addToCart(product) {
  if (!product || !product.id) return;

  let cart = getCartItems();
  const existingProduct = cart.find((item) => item.id === product.id);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  setCartItems(cart);
  updateCart();
}

function updateCart() {
  const cartItemsContainer = document.getElementById("cart_items");

  const cart = getCartItems();

  var total_Price = 0;
  var total_count = 0;

  cartItemsContainer.innerHTML = "";
  cart.forEach((item, index) => {
    let total_Price_item = item.price * item.quantity;

    total_Price += total_Price_item;
    total_count += item.quantity;

    cartItemsContainer.innerHTML += `
        
            <div class="item_cart">
                <img src="${item.img}" alt="">
                <div class="content">
                    <h4>${item.name}</h4>
                    <p class="price_cart">${formatPrice(total_Price_item)}</p>
                    <div class="quantity_control">
                        <button class="decrease_quantity" data-index=${index}>-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="Increase_quantity" data-index=${index}>+</button>
                    </div>
                </div>

                <button class="delete_item" data-index="${index}" ><i class="fa-solid fa-trash-can"></i></button>
            </div>


        `;
  });

  const price_cart_total = document.querySelector(".price_cart_toral");

  const count_item_cart = document.querySelector(".Count_item_cart");

  const count_item_header = document.querySelector(".count_item_header");

  price_cart_total.innerHTML = formatPrice(total_Price);

  count_item_cart.innerHTML = total_count;

  count_item_header.innerHTML = total_count;

  const increaseButtons = document.querySelectorAll(".Increase_quantity");
  const decreaseButtons = document.querySelectorAll(".decrease_quantity");

  increaseButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target.getAttribute("data-index");
      increaseQuantity(itemIndex);
    });
  });

  decreaseButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target.getAttribute("data-index");
      decreaseQuantity(itemIndex);
    });
  });

  const delteButtons = document.querySelectorAll(".delete_item");

  delteButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target
        .closest("button")
        .getAttribute("data-index");
      removeFromCart(itemIndex);
    });
  });
}

function increaseQuantity(index) {
  let cart = getCartItems();
  if (!cart[index]) return;
  cart[index].quantity += 1;
  setCartItems(cart);
  updateCart();
}

function decreaseQuantity(index) {
  let cart = getCartItems();
  if (!cart[index]) return;

  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  }

  setCartItems(cart);
  updateCart();
}

function removeFromCart(index) {
  const cart = getCartItems();
  if (!cart[index]) return;

  const removeProduct = cart.splice(index, 1)[0];
  setCartItems(cart);
  updateCart();
  if (removeProduct) {
    updateButoonsState(removeProduct.id);
  }
}

function updateButoonsState(productId) {
  const allMatchingButtons = document.querySelectorAll(
    `.btn_add_cart[data-id="${productId}"]`,
  );
  allMatchingButtons.forEach((button) => {
    button.classList.remove("active");
    button.innerHTML = `      <i class="fa-solid fa-cart-shopping"></i> add to cart`;
  });
}

updateCart();
updateFavouriteCount();

document.addEventListener("click", (event) => {
  const favouriteButton = event.target.closest(".icon_product");
  if (!favouriteButton) return;

  const productId = favouriteButton.getAttribute("data-id");
  toggleFavourite(productId);
});

// Checkout page functionality
if (document.querySelector(".checkout")) {
  loadCheckoutItems();
}

function loadCheckoutItems() {
  const checkoutItemsContainer = document.getElementById("checkout_items");
  const cart = getCartItems();

  var total_Price = 0;
  var total_count = 0;

  checkoutItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    checkoutItemsContainer.innerHTML = "<p>Your cart is empty</p>";
    return;
  }

  cart.forEach((item, index) => {
    let total_Price_item = item.price * item.quantity;
    total_Price += total_Price_item;
    total_count += item.quantity;

    checkoutItemsContainer.innerHTML += `
            <div class="item_cart">
                <div class="image_name">
                    <img src="${item.img}" alt="">
                    <div class="content">
                        <h4>${item.name}</h4>
                        <p class="price_cart">$${total_Price_item.toFixed(2)}</p>
                        <div class="quantity_control">
                            <button class="decrease_quantity_checkout" data-index="${index}">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="increase_quantity_checkout" data-index="${index}">+</button>
                        </div>
                    </div>
                </div>
                <button class="delete_item_checkout" data-index="${index}"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;
  });

  // Update totals
  const subtotalElement = document.querySelector(".subtotal_checkout");
  const totalElement = document.querySelector(".total_checkout");
  const shipping = 20.0; // Fixed shipping cost

  if (subtotalElement) subtotalElement.textContent = formatPrice(total_Price);
  if (totalElement) totalElement.textContent = formatPrice(total_Price + shipping);

  // Add event listeners for checkout quantity controls
  const increaseButtons = document.querySelectorAll(
    ".increase_quantity_checkout",
  );
  const decreaseButtons = document.querySelectorAll(
    ".decrease_quantity_checkout",
  );
  const deleteButtons = document.querySelectorAll(".delete_item_checkout");

  increaseButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target.getAttribute("data-index");
      increaseQuantity(itemIndex);
      loadCheckoutItems(); // Reload checkout items after quantity change
    });
  });

  decreaseButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target.getAttribute("data-index");
      decreaseQuantity(itemIndex);
      loadCheckoutItems(); // Reload checkout items after quantity change
    });
  });

  deleteButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const itemIndex = event.target.closest("button")?.getAttribute("data-index");
      if (itemIndex === undefined || itemIndex === null) return;
      removeFromCart(itemIndex);
      loadCheckoutItems(); // Reload checkout items after deletion
    });
  });
}

// Handle place order
const placeOrderBtn = document.getElementById("place_order_btn");
if (placeOrderBtn) {
  placeOrderBtn.addEventListener("click", (event) => {
    event.preventDefault();

    // Basic form validation
    const requiredFields = [
      "first_name",
      "last_name",
      "email",
      "phone",
      "address",
      "city",
      "zip",
      "country",
      "card_number",
      "expiry_date",
      "cvv",
    ];
    let isValid = true;

    requiredFields.forEach((fieldId) => {
      const field = document.getElementById(fieldId);
      if (!field.value.trim()) {
        isValid = false;
        field.style.borderColor = "red";
      } else {
        field.style.borderColor = "";
      }
    });

    if (!isValid) {
      alert("Please fill in all required fields");
      return;
    }

    // Check if cart is empty
    const cart = getCartItems();
    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }

    // Simulate order placement
    alert("Order placed successfully! Thank you for your purchase.");

    // Clear cart
    localStorage.removeItem(CART_STORAGE_KEY);

    // Redirect to home page or show success message
    window.location.href = "index.html";
  });
}
