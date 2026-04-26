const productDetailsContainer = document.getElementById("product_details");
const relatedProductsContainer = document.getElementById("related_products");
const productIdParam = new URLSearchParams(window.location.search).get("id");
const productId = Number(productIdParam);

const favourites = JSON.parse(localStorage.getItem("favorites")) || [];

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function categoryLabel(category) {
  if (!category) return "General";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function renderMissingProductState() {
  productDetailsContainer.innerHTML = `
    <div class="product_details not_found">
      <h2>Product not found</h2>
      <p>The product you are looking for does not exist.</p>
      <a class="btn" href="index.html">Back to Home</a>
    </div>
  `;
}

function createRelatedCard(product) {
  return `
    <article class="related_card">
      <a class="related_image" href="product.html?id=${product.id}">
        <img src="${product.img}" alt="${product.name}">
      </a>
      <h3><a href="product.html?id=${product.id}">${product.name}</a></h3>
      <p>${formatPrice(product.price)}</p>
    </article>
  `;
}

fetch("products.json")
  .then((response) => response.json())
  .then((products) => {
    if (!Number.isInteger(productId)) {
      renderMissingProductState();
      return;
    }

    const product = products.find((item) => item.id === productId);

    if (!product) {
      renderMissingProductState();
      return;
    }

    const isFavourite = favourites.some(
      (itemId) => String(itemId) === String(product.id),
    );
    const discountPercent = product.old_price
      ? Math.floor(((product.old_price - product.price) / product.old_price) * 100)
      : null;

    productDetailsContainer.innerHTML = `
      <article class="product_details">
        <div class="product_image_wrap">
          ${discountPercent ? `<span class="sale_badge">%${discountPercent} OFF</span>` : ""}
          <img src="${product.img}" alt="${product.name}">
        </div>

        <div class="product_content">
          <span class="product_category">${categoryLabel(product.catetory)}</span>
          <h1>${product.name}</h1>

          <div class="stars">
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
            <i class="fa-solid fa-star"></i>
          </div>

          <div class="price product_page_price">
            <p><span>${formatPrice(product.price)}</span></p>
            ${product.old_price ? `<p class="old_price">${formatPrice(product.old_price)}</p>` : ""}
          </div>

          <p class="product_description">
            High-quality product selected for value, performance, and reliability.
            Order now and enjoy fast processing with trusted support.
          </p>

          <div class="product_actions">
            <span class="icon_product ${isFavourite ? "active" : ""}" data-id="${product.id}">
              <i class="fa-regular fa-heart"></i>
            </span>
          </div>
        </div>
      </article>
    `;

    const relatedProducts = products
      .filter((item) => item.catetory === product.catetory && item.id !== product.id)
      .slice(0, 4);

    if (relatedProducts.length === 0) {
      relatedProductsContainer.innerHTML = "<p>No related products available.</p>";
      return;
    }

    relatedProductsContainer.innerHTML = relatedProducts
      .map(createRelatedCard)
      .join("");
  })
  .catch(() => {
    renderMissingProductState();
  });
