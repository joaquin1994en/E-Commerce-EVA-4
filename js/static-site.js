const FALLBACK_DATA = {
  user: {
    firstName: "María",
    lastName: "López",
    email: "maria.lopez@example.com",
    address: "Av. Providencia",
    numberAddress: "1234",
    commune: "Providencia",
    phone: "+56 9 4567 8901"
  },
  products: [
    {
      id: 1,
      name: "Pack Botellones 20L",
      price: 10990,
      quantity: 12,
      image: "assets/img/recarga-de-20-litros-agua-purificada.jpg",
      description: "Recarga purificada de 20 litros lista para dispensadores."
    },
    {
      id: 2,
      name: "Recarga 10L",
      price: 6990,
      quantity: 28,
      image: "assets/img/recarga-de-10-litros-agua-purificada.jpg",
      description: "Formato portátil de 10 litros ideal para departamentos."
    },
    {
      id: 3,
      name: "Dispensador Premium",
      price: 34990,
      quantity: 6,
      image: "assets/img/Dispensador-Premium_2.jpg",
      description: "Dispensador doble temperatura con acabados inoxidables."
    },
    {
      id: 4,
      name: "Botella Deportiva 1L",
      price: 5990,
      quantity: 40,
      image: "assets/img/deportista.jpg",
      description: "Botella reutilizable libre de BPA pensada para entrenamientos."
    },
    {
      id: 5,
      name: "Vasos Compostables (20u)",
      price: 2990,
      quantity: 55,
      image: "assets/img/cono-de-papel-para-agua-200.jpg",
      description: "Set de vasos 200 ml compostables certificados."
    }
  ],
  cart: [
    { id: 1, productId: 1, quantity: 1 },
    { id: 2, productId: 4, quantity: 2 }
  ],
  purchaseHistory: [
    {
      id: 101,
      date: "2025-11-10 10:20",
      total: 22970,
      items: [
        { productId: 1, quantity: 1, unitPrice: 10990 },
        { productId: 4, quantity: 2, unitPrice: 5990 }
      ]
    },
    {
      id: 102,
      date: "2025-10-27 18:45",
      total: 13980,
      items: [
        { productId: 2, quantity: 2, unitPrice: 6990 }
      ]
    }
  ],
  sales: [
    {
      id: 501,
      customer: "María López",
      total: 22970,
      date: "2025-11-10 10:20",
      items: [
        { productId: 1, quantity: 1, unitPrice: 10990 },
        { productId: 4, quantity: 2, unitPrice: 5990 }
      ]
    },
    {
      id: 502,
      customer: "Eduardo Díaz",
      total: 17980,
      date: "2025-11-15 09:05",
      items: [
        { productId: 2, quantity: 1, unitPrice: 6990 },
        { productId: 5, quantity: 4, unitPrice: 2990 }
      ]
    }
  ],
  latestSaleId: 501
};

async function getSiteData() {
  try {
    const response = await fetch("data/site-data.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn("No fue posible cargar data/site-data.json, usando datos locales.", error);
    return FALLBACK_DATA;
  }
}

function formatCLP(value) {
  return value.toLocaleString("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
  });
}

function findProduct(products, id) {
  return products.find((product) => product.id === id);
}

function hydrateNav() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.getAttribute("href") === current) {
      link.classList.add("active");
    }
  });
}

function renderProducts(products) {
  const container = document.getElementById("product-list");
  if (!container) return;

  container.innerHTML = products
    .map(
      (product) => `
        <div class="col mb-4">
          <div class="card h-100">
            <img src="${product.image}" class="card-img-top rounded-circle mx-auto d-block mt-3" alt="${product.name}" style="width: 150px; height: 150px; object-fit: cover;" />
            <div class="card-body text-center">
              <h5 class="card-title" style="font-weight: 600;">${product.name}</h5>
              <p class="card-text">${product.description}</p>
              <p class="card-text precio" style="font-size: 25px; font-weight: 600; color: #159a9c;">${formatCLP(product.price)}</p>
              <button class="btn btn-outline-custom btn-block text-white" style="background-color: #159a9c; border-radius: 13px;">
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>`
    )
    .join("");
}

function renderCart(cart, products) {
  const container = document.getElementById("cart-items");
  const summary = document.getElementById("cart-summary");
  if (!container || !summary) return;

  if (!cart.length) {
    container.innerHTML = "<p>No hay productos en el carrito.</p>";
    summary.textContent = "Total: $0";
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item) => {
      const product = findProduct(products, item.productId);
      const subtotal = product ? product.price * item.quantity : 0;
      total += subtotal;
      return `
        <div class="carrito-item">
          <img src="${product?.image || ""}" alt="${product?.name || "Producto"}" />
          <div class="carrito-item-txt">
            <h3>${product?.name || "Producto"}</h3>
            <p class="precio">${formatCLP(product?.price || 0)}</p>
            <p class="cantidad">Cantidad: ${item.quantity}</p>
            <div class="carrito-actions">
              <button class="btn btn-outline-secondary btn-sm" disabled>+</button>
              <button class="btn btn-outline-secondary btn-sm" disabled>-</button>
              <button class="btn btn-outline-danger btn-sm" disabled>Eliminar</button>
            </div>
          </div>
        </div>`;
    })
    .join("");

  summary.textContent = `Total de la compra: ${formatCLP(total)}`;
}

function renderPurchaseHistory(history, products) {
  const tbody = document.getElementById("history-body");
  if (!tbody) return;
  if (!history.length) {
    tbody.innerHTML = '<tr><td colspan="3">Sin compras registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = history
    .map((sale) => {
      const items = sale.items
        .map((item) => {
          const product = findProduct(products, item.productId);
          const subtotal = item.quantity * item.unitPrice;
          return `<li><strong>Producto:</strong> ${product?.name || "Producto"}<br/><strong>Cantidad:</strong> ${item.quantity}<br/><strong>Precio Unitario:</strong> ${formatCLP(item.unitPrice)}<br/><strong>Total:</strong> ${formatCLP(subtotal)}</li>`;
        })
        .join("");

      return `
        <tr>
          <td>${sale.date}</td>
          <td>${formatCLP(sale.total)}</td>
          <td><ul>${items}</ul></td>
        </tr>`;
    })
    .join("");
}

function renderSalesOverview(sales, products) {
  const tbody = document.getElementById("sales-body");
  if (!tbody) return;

  if (!sales.length) {
    tbody.innerHTML = '<tr><td colspan="4">Sin ventas registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = sales
    .map((sale) => {
      const items = sale.items
        .map((item) => {
          const product = findProduct(products, item.productId);
          const subtotal = item.quantity * item.unitPrice;
          return `<li><strong>Producto:</strong> ${product?.name || "Producto"}<br/><strong>Cantidad:</strong> ${item.quantity}<br/><strong>Precio:</strong> ${formatCLP(item.unitPrice)}<br/><strong>Total:</strong> ${formatCLP(subtotal)}</li>`;
        })
        .join("");

      return `
        <tr>
          <td>${sale.customer}</td>
          <td>${formatCLP(sale.total)}</td>
          <td>${sale.date}</td>
          <td><ul>${items}</ul></td>
        </tr>
        <tr>
          <td colspan="3" style="text-align: right;"><strong>Total de la venta:</strong></td>
          <td><strong>${formatCLP(sale.total)}</strong></td>
        </tr>`;
    })
    .join("");
}

function renderSaleDetail(data, products) {
  const tableBody = document.getElementById("sale-detail-body");
  if (!tableBody) return;

  const sale = data.sales.find((s) => s.id === data.latestSaleId) || data.sales[0];
  if (!sale) {
    tableBody.innerHTML = '<tr><td colspan="4">No hay venta para mostrar.</td></tr>';
    return;
  }

  const deliveryDate = document.getElementById("sale-delivery-date");
  const deliveryTime = document.getElementById("sale-delivery-time");
  const deliveryAddress = document.getElementById("sale-delivery-address");
  const saleTotal = document.getElementById("sale-total");

  if (deliveryDate) deliveryDate.textContent = sale.date.split(" ")[0];
  if (deliveryTime) deliveryTime.textContent = sale.date.split(" ")[1] || "10:00";
  if (deliveryAddress) deliveryAddress.textContent = `${data.user.address} ${data.user.numberAddress}, ${data.user.commune}`;

  tableBody.innerHTML = sale.items
    .map((item) => {
      const product = findProduct(products, item.productId);
      const subtotal = item.quantity * item.unitPrice;
      return `
        <tr>
          <td>${product?.name || "Producto"}</td>
          <td>${item.quantity}</td>
          <td>${formatCLP(item.unitPrice)}</td>
          <td>${formatCLP(subtotal)}</td>
        </tr>`;
    })
    .join("");

  if (saleTotal) saleTotal.textContent = formatCLP(sale.total);
}

function renderProfile(user) {
  const profileName = document.getElementById("profile-name");
  if (!profileName) return;
  profileName.textContent = `${user.firstName} ${user.lastName}`;

  const dataMap = {
    "profile-email": user.email,
    "profile-address": `${user.address} ${user.numberAddress}, ${user.commune}`,
    "profile-phone": user.phone
  };

  Object.entries(dataMap).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  });
}

function hydrateWelcome(user) {
  document.querySelectorAll("[data-user-name]").forEach((element) => {
    element.textContent = `${user.firstName} ${user.lastName}`.trim();
  });
}

async function bootstrapStaticSite() {
  hydrateNav();
  const data = await getSiteData();
  renderProducts(data.products);
  renderCart(data.cart, data.products);
  renderPurchaseHistory(data.purchaseHistory, data.products);
  renderSalesOverview(data.sales, data.products);
  renderSaleDetail(data, data.products);
  renderProfile(data.user);
  hydrateWelcome(data.user);
}

document.addEventListener("DOMContentLoaded", bootstrapStaticSite);
