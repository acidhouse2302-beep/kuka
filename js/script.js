// Данные продуктов
const PRODUCTS = [
  {
    id: 1,
    name: "Отдых у моря",
    price: 79900,
    description:
      "Комфортный отдых в отеле рядом с морем. В стоимость входит проживание, завтраки и трансфер.",
    features: ["Отель 4★", "7 ночей", "Завтраки", "Трансфер", "Поддержка менеджера"],
    imageClass: "image-sea"
  },
  {
    id: 2,
    name: "Горный курорт",
    price: 64900,
    description: "Свежий воздух, горы, природа и активный отдых.",
    features: ["Отель 4★", "6 ночей", "Завтраки"],
    imageClass: "image-mountains"
  },
  {
    id: 3,
    name: "Тропический остров",
    price: 109900,
    description: "Белый песок, бирюзовая вода и настоящий релакс.",
    features: ["Отель 5★", "10 ночей", "Всё включено"],
    imageClass: "image-island"
  }
];

let cart = JSON.parse(localStorage.getItem("suntravel-cart")) || [];

// Форматирование цены
const fmt = (value) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(value);

// Обновление количества товаров в корзине (с учётом qty)
function updateCartCount() {
  const countElement = document.getElementById("cart-count");
  if (!countElement) return;
  const count = cart.reduce((s, item) => s + (item.qty || 1), 0);
  countElement.textContent = count;
  countElement.setAttribute("aria-live", "polite");
}

// Добавление товара по productId
function addToCartById(productId) {
  const product = PRODUCTS.find((p) => p.id === Number(productId));
  if (!product) {
    alert("Ошибка: товар не найден.");
    return;
  }

  const existing = cart.find((i) => i.id === product.id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1
    });
  }

  localStorage.setItem("suntravel-cart", JSON.stringify(cart));
  updateCartCount();
  renderCart();

  // Небольшой тост/уведомление
  try {
    // фоллбек на alert если toasts нет
    // Можно заменить на красивый toast
    alert("Предложение добавлено в корзину!");
  } catch (e) {}
}

// Отрисовка корзины
function renderCart() {
  const container = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");
  if (!container || !totalElement) return;

  if (cart.length === 0) {
    container.innerHTML = `<p>В корзине пока ничего нет.</p>`;
    totalElement.textContent = "0 ₽";
    return;
  }

  let total = 0;
  container.innerHTML = "";

  cart.forEach((item, index) => {
    total += item.price * (item.qty || 1);

    const element = document.createElement("div");
    element.className = "cart-item";

    element.innerHTML = `
      <div>
        <h3>${item.name}</h3>
        <p>${fmt(item.price)} × <span class="qty-number">${item.qty || 1}</span> = <strong>${fmt(item.price * (item.qty || 1))}</strong></p>
      </div>

      <div>
        <div class="qty-controls">
          <button class="btn btn-outline" data-action="decrease" data-index="${index}">−</button>
          <button class="btn btn-outline" data-action="increase" data-index="${index}">+</button>
        </div>

        <button class="btn btn-outline" data-action="remove" data-index="${index}">Удалить</button>
      </div>
    `;

    container.appendChild(element);
  });

  totalElement.textContent = fmt(total);

  // Вешаем делегированные обработчики на кнопки управления количеством/удалением
  container.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const action = btn.getAttribute("data-action");
      const idx = Number(btn.getAttribute("data-index"));
      if (action === "increase") {
        cart[idx].qty = (cart[idx].qty || 1) + 1;
      } else if (action === "decrease") {
        cart[idx].qty = Math.max(1, (cart[idx].qty || 1) - 1);
      } else if (action === "remove") {
        cart.splice(idx, 1);
      }
      localStorage.setItem("suntravel-cart", JSON.stringify(cart));
      updateCartCount();
      renderCart();
    });
  });
}

// Оформление заказа
function checkout() {
  const totalItems = cart.reduce((s, i) => s + (i.qty || 1), 0);
  if (totalItems === 0) {
    alert("Сначала добавьте предложение в корзину.");
    return;
  }

  alert("Спасибо! Ваша заявка принята. Менеджер свяжется с вами.");
  cart = [];
  localStorage.setItem("suntravel-cart", JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

// Форма контактов
function sendForm(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.querySelector('input[name="name"]').value.trim();
  const phone = form.querySelector('input[name="phone"]').value.trim();
  const message = form.querySelector('textarea[name="message"]').value.trim();

  if (!name || !phone || !message) {
    alert("Пожалуйста, заполните все поля.");
    return;
  }

  // Здесь можно отправлять данные на сервер. Для демо просто показываем сообщение.
  alert("Спасибо! Сообщение отправлено.");
  form.reset();
}

// Заполнение данных продукта на resort.html
function populateProductPage() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) return;

  const product = PRODUCTS.find((p) => p.id === Number(id));
  if (!product) return;

  const titleEl = document.getElementById("product-title");
  const priceEl = document.getElementById("product-price");
  const descEl = document.querySelector(".product-description");
  const featuresEl = document.querySelector(".features");
  const imageEl = document.querySelector(".product-image");

  if (titleEl) titleEl.textContent = product.name;
  if (priceEl) priceEl.textContent = fmt(product.price);
  if (descEl) descEl.textContent = product.description;

  if (featuresEl) {
    featuresEl.innerHTML = product.features.map((f) => `<li>✓ ${f}</li>`).join("");
  }

  if (imageEl) {
    // Сбрасываем классы изображений и ставим нужный
    imageEl.classList.remove("image-sea", "image-mountains", "image-island");
    imageEl.classList.add(product.imageClass);
  }

  // Вешаем обработчик на кнопку "Добавить в корзину"
  const addBtn = document.getElementById("add-to-cart");
  if (addBtn) {
    addBtn.addEventListener("click", () => addToCartById(product.id));
  }
}

// Инициализация
document.addEventListener("DOMContentLoaded", function () {

  // Кнопки "Добавить" на страницах, где есть data-product-id (если используются)
  document.querySelectorAll("[data-product-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-product-id");
      addToCartById(pid);
    });
  });

  // Если на странице есть кнопка с id add-to-cart, это страница предложения
  populateProductPage();

  // Навигационные элементы корзины не менялись: обновляем счётчик и отрисовку
  updateCartCount();
  renderCart();

  // Форма контактов
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", sendForm);
  }

  // Кнопка checkout (если есть)
  const checkoutBtn = document.querySelector('button[onclick="checkout()"], button[data-action="checkout"]');
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", checkout);
  }
});
