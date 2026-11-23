const addressField = document.getElementById("addressfield");
const summaryField = document.getElementById("summaryfield");
const paymentField = document.getElementById("paymentfield");
const token = localStorage.getItem("token");
const deliveryCharge = 0;
const selectedProductId = new URLSearchParams(window.location.search).get("productId");
let savedAddressId = null;
let cartProducts = [];
let checkoutRequestId = sessionStorage.getItem("shopkartCheckoutRequestId");

function setStage(stage, completed = false) {
    addressField.hidden = stage !== 1;
    summaryField.hidden = stage !== 2;
    paymentField.hidden = stage !== 3;

    for (let step = 1; step <= 3; step++) {
        const element = document.getElementById(`step${step}`);
        const circle = element.querySelector(".circle");
        const isCompleted = step < stage || completed;
        element.classList.toggle("active", step === stage && !completed);
        element.classList.toggle("completed", isCompleted);
        circle.textContent = isCompleted ? "✓" : String(step);

        if (step < 3) {
            document.getElementById(`line${step}`).classList.toggle(
                "completed",
                step < stage || completed
            );
        }
    }
}

function showMessage(container, message, isError = true) {
    let element = container.querySelector(".checkout-message");
    if (!element) {
        element = document.createElement("p");
        element.className = "checkout-message";
        container.appendChild(element);
    }
    element.textContent = message;
    element.classList.toggle("error", isError);
    element.classList.toggle("success", !isError);
}

function authHeaders(extraHeaders = {}) {
    return { ...extraHeaders, Authorization: token };
}

function formatPrice(value) {
    return `₹${Number(value).toFixed(2)}`;
}

addressField.innerHTML = `
    <h3>Delivery Address</h3>
    <form id="addressForm">
        <label for="name">Name</label>
        <input id="name" name="name" type="text" autocomplete="name" required>

        <label for="mobileno">Mobile Number</label>
        <input id="mobileno" name="mobileno" type="tel" inputmode="numeric" maxlength="10" required>

        <label for="house">House / Flat Number</label>
        <input id="house" name="house" type="text" required>

        <label for="area">Area</label>
        <input id="area" name="area" type="text" required>

        <label for="city">City</label>
        <input id="city" name="city" type="text" required>

        <label for="state">State</label>
        <input id="state" name="state" type="text" required>

        <label for="pincode">Pincode</label>
        <input id="pincode" name="pincode" type="text" inputmode="numeric" maxlength="6" required>

        <button id="saveAddress" type="submit">SAVE ADDRESS</button>
    </form>
`;

if (!token) {
    const loginMessage = document.createElement("p");
    loginMessage.className = "checkout-message error";
    loginMessage.textContent = "Please login before continuing to checkout.";
    addressField.appendChild(loginMessage);
    document.getElementById("saveAddress").disabled = true;
}

document.getElementById("addressForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const existingMessage = addressField.querySelector(".checkout-message");
    const saveButton = document.getElementById("saveAddress");
    const address = Object.fromEntries(new FormData(form));

    for (const key of ["name", "mobileno", "house", "area", "city", "state", "pincode"]) {
        address[key] = String(address[key] || "").trim();
    }

    if (!Object.values(address).every(Boolean)) {
        showMessage(addressField, "Please complete every address field.");
        return;
    }
    if (!/^[6-9]\d{9}$/.test(address.mobileno)) {
        showMessage(addressField, "Enter a valid 10-digit mobile number.");
        return;
    }
    if (!/^\d{6}$/.test(address.pincode)) {
        showMessage(addressField, "Enter a valid 6-digit pincode.");
        return;
    }

    if (existingMessage) existingMessage.remove();
    saveButton.disabled = true;
    saveButton.textContent = "SAVING...";

    try {
        const response = await fetch("http://localhost:3000/address", {
            method: "POST",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify(address)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to save address.");

        savedAddressId = result.addressId;
        setStage(2);
        await loadOrderSummary();
    } catch (error) {
        console.error("Address Error:", error);
        showMessage(addressField, error.message || "Unable to save address.");
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "SAVE ADDRESS";
    }
});

async function loadOrderSummary() {
    summaryField.innerHTML = "<h3>Order Summary</h3><p>Loading your cart...</p>";
    try {
        const response = await fetch("http://localhost:3000/cart", {
            headers: authHeaders()
        });
        const products = await response.json();
        if (!response.ok) throw new Error(products.message || "Unable to load your cart.");

        cartProducts = selectedProductId
            ? products.filter(product => Number(product.id) === Number(selectedProductId))
            : products;
        summaryField.innerHTML = "<h3>Order Summary</h3>";
        if (cartProducts.length === 0) {
            summaryField.insertAdjacentHTML(
                "beforeend",
                selectedProductId
                    ? "<p>This product is no longer in your cart.</p>"
                    : "<p>Your cart is empty. Add products before continuing.</p>"
            );
            return;
        }

        const productList = document.createElement("div");
        productList.className = "checkout-products";
        let itemTotal = 0;

        for (const product of cartProducts) {
            const quantity = Number(product.quantity) || 1;
            const price = Number(product.price);
            if (!Number.isFinite(price) || price < 0 || !Number.isInteger(quantity) || quantity < 1) {
                throw new Error("A cart item has invalid price or quantity data.");
            }
            const subtotal = price * quantity;
            itemTotal += subtotal;

            const item = document.createElement("div");
            item.className = "checkout-product";
            const image = document.createElement("img");
            image.src = String(product.image || "").replaceAll("\\", "/");
            image.alt = String(product.name || "Product");
            const details = document.createElement("div");
            details.className = "checkout-product-details";
            const name = document.createElement("h4");
            name.textContent = String(product.name || "Product");
            const priceInfo = document.createElement("p");
            priceInfo.textContent = `Price: ${formatPrice(price)} × ${quantity}`;
            const subtotalInfo = document.createElement("p");
            subtotalInfo.textContent = `Subtotal: ${formatPrice(subtotal)}`;
            details.append(name, priceInfo, subtotalInfo);
            item.append(image, details);
            productList.appendChild(item);
        }

        const grandTotal = itemTotal + deliveryCharge;
        summaryField.appendChild(productList);
        const totals = document.createElement("div");
        totals.className = "checkout-totals";
        totals.innerHTML = `
            <p><span>Items total</span><strong>${formatPrice(itemTotal)}</strong></p>
            <p><span>Delivery charges</span><strong>${formatPrice(deliveryCharge)}</strong></p>
            <p class="grand-total"><span>Grand total</span><strong>${formatPrice(grandTotal)}</strong></p>
        `;
        summaryField.appendChild(totals);

        const continueButton = document.createElement("button");
        continueButton.type = "button";
        continueButton.id = "continueToPayment";
        continueButton.textContent = "Continue to Payment";
        continueButton.addEventListener("click", () => {
            if (!cartProducts.length) {
                showMessage(summaryField, "Your cart is empty.");
                return;
            }
            renderPayment();
            setStage(3);
        });
        summaryField.appendChild(continueButton);
    } catch (error) {
        console.error("Cart loading error:", error);
        summaryField.innerHTML = "<h3>Order Summary</h3>";
        showMessage(summaryField, error.message || "Unable to load your cart.");
        const retryButton = document.createElement("button");
        retryButton.type = "button";
        retryButton.textContent = "Retry";
        retryButton.addEventListener("click", loadOrderSummary);
        summaryField.appendChild(retryButton);
    }
}

function renderPayment() {
    paymentField.innerHTML = `
        <h3>Payment</h3>
        <form id="paymentForm">
            <label class="payment-option">
                <input type="radio" name="paymentMethod" value="COD" required>
                Cash on Delivery (COD)
            </label>
            <label class="payment-option">
                <input type="radio" name="paymentMethod" value="UPI" required>
                UPI
            </label>
            <label class="payment-option">
                <input type="radio" name="paymentMethod" value="CARD" required>
                Card Payment
            </label>
            <p id="paymentNotice" class="checkout-message">
                UPI and card payments are unavailable until a payment gateway is integrated. Choose COD to place an order.
            </p>
            <button id="placeOrder" type="submit" disabled>Place Order</button>
        </form>
    `;

    const form = document.getElementById("paymentForm");
    const placeButton = document.getElementById("placeOrder");
    const notice = document.getElementById("paymentNotice");
    form.addEventListener("change", (event) => {
        const isCod = event.target.value === "COD";
        placeButton.disabled = !isCod;
        notice.textContent = isCod
            ? "Cash on Delivery selected."
            : "Online payment gateway integration is pending. No payment will be taken.";
        notice.classList.toggle("error", !isCod);
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const paymentMethod = new FormData(form).get("paymentMethod");
        if (paymentMethod !== "COD") {
            showMessage(paymentField, "Online payment is not available until a payment gateway is integrated.");
            return;
        }
        if (!savedAddressId || !cartProducts.length) {
            showMessage(paymentField, "Checkout details are incomplete. Return to the order summary.");
            return;
        }

        placeButton.disabled = true;
        placeButton.textContent = "PLACING ORDER...";
        checkoutRequestId = checkoutRequestId || (
            window.crypto && window.crypto.randomUUID
                ? window.crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`
        );
        sessionStorage.setItem("shopkartCheckoutRequestId", checkoutRequestId);

        try {
            const response = await fetch("http://localhost:3000/orders", {
                method: "POST",
                headers: authHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({
                    addressId: savedAddressId,
                    paymentMethod,
                    checkoutRequestId,
                    productId: selectedProductId
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || "Unable to place order.");

            paymentField.innerHTML = `
                <section class="order-success">
                    <h3>Order placed successfully!</h3>
                    <p>Your order has been confirmed with Cash on Delivery.</p>
                    <p>Order ID: <strong></strong></p>
                </section>
            `;
            paymentField.querySelector("strong").textContent = result.orderId;
            sessionStorage.removeItem("shopkartCheckoutRequestId");
            setStage(3, true);
        } catch (error) {
            console.error("Order placement error:", error);
            showMessage(paymentField, error.message || "Unable to place your order.");
            placeButton.disabled = false;
            placeButton.textContent = "Place Order";
        }
    });
}

setStage(1);
