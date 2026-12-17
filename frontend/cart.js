async function loadCart() {

    try {

        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:3000/cart", {
            headers: {
                "Authorization": token || ""
            }
        });

        const products = await response.json();

        if (!response.ok) {
            throw new Error(products.message || "Unable to load your cart.");
        }

        console.log("Cart products:", products);

        const cartContainer = document.getElementById("cartContainer");
        const priceDetails = document.getElementById("priceDetails");

        cartContainer.innerHTML = "";

        // Cart is empty
        if (products.length === 0) {

            cartContainer.innerHTML = `
                <div class="empty-cart">

                    <h2>Your cart is empty 🛒</h2>

                    <p>
                        Add some products to your cart.
                    </p>

                    <a href="index.html">
                        Continue Shopping
                    </a>

                </div>
            `;

            priceDetails.hidden = true;

            return;
        }

        // Show price details
        priceDetails.hidden = false;

        let totalItems = 0;
        let totalPrice = 0;

        // Display products
        products.forEach(product => {

            const quantity = product.quantity || 1;

            // Calculate totals
            totalItems += quantity;
            totalPrice += Number(product.price) * quantity;

            const div = document.createElement("div");

            div.className = "cart-item";

            div.innerHTML = `

                <img
                    src="${product.image.replaceAll("\\", "/")}"
                    alt="${product.name}"
                >

                <div class="cart-item-info">

                    <h2>${product.name}</h2>

                    <h3>₹${product.price}</h3>

                    <p>
                        Rating: ${product.rating} ⭐
                    </p>

                    <div class="quantity-box">

                        <button
                            class="quantity-btn minus-btn"
                            data-product-id="${product.id}"
                            data-quantity="${quantity}"
                        >
                            −
                        </button>

                        <span class="quantity">
                            ${quantity}
                        </span>

                        <button
                            class="quantity-btn plus-btn"
                            data-product-id="${product.id}"
                            data-quantity="${quantity}"
                        >
                            +
                        </button>

                    </div>

                    <button class="buy-btn" data-product-id="${product.id}">
                        Buy Now
                    </button>

                    <button
                        class="remove-btn"
                        data-product-id="${product.id}"
                    >
                        Remove
                    </button>

                </div>

            `;

            cartContainer.appendChild(div);

        });

        // Update price details
        document.getElementById("totalItems").textContent = totalItems;

        document.getElementById("totalPrice").textContent = totalPrice;

        document.getElementById("totalAmount").textContent = totalPrice;

    } catch (error) {

        console.error("Error loading cart:", error);
        const cartContainer = document.getElementById("cartContainer");
        const priceDetails = document.getElementById("priceDetails");
        cartContainer.textContent = error.message || "Unable to load your cart.";
        priceDetails.hidden = true;

    }

}


// Load cart when page opens
loadCart();

const buyNowButton = document.getElementById("buyNowBtn");
if (buyNowButton) {
    buyNowButton.addEventListener("click", () => {
        window.location.href = "checkout.html";
    });
}

// =====================================
// PLUS / MINUS QUANTITY
// =====================================

document.addEventListener("click", async function(event) {

    if (
        !event.target.classList.contains("plus-btn") &&
        !event.target.classList.contains("minus-btn")
    ) {
        return;
    }

    const button = event.target;

    const productId = button.dataset.productId;

    let quantity = Number(button.dataset.quantity);

    // Increase
    if (button.classList.contains("plus-btn")) {
        quantity++;
    }

    // Decrease
    if (button.classList.contains("minus-btn")) {
        quantity--;
    }

    // Minimum quantity = 1
    if (quantity < 1) {
        return;
    }

    console.log("Product ID:", productId);
    console.log("New Quantity:", quantity);

    try {

        const response = await fetch(
            "http://localhost:3000/cart",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": localStorage.getItem("token") || ""
                },

                body: JSON.stringify({
                    productId: productId,
                    quantity: quantity
                })
            }
        );

        const result = await response.json();

        console.log(result);

        if (response.ok) {
            loadCart();
        }

    } catch (error) {

        console.error(
            "Error updating quantity:",
            error
        );

    }

});


// =====================================
// REMOVE PRODUCT
// =====================================

document.addEventListener("click", async function(event) {

    if (!event.target.classList.contains("remove-btn")) {
        return;
    }

    const button = event.target;

    const productId = button.dataset.productId;

    console.log("Removing product:", productId);

    try {

        const response = await fetch(
            "http://localhost:3000/cart",
            {
                method: "DELETE",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": localStorage.getItem("token") || ""
                },

                body: JSON.stringify({
                    productId: productId
                })
            }
        );

        const result = await response.json();

        console.log(result);

        if (response.ok) {
            loadCart();
        }

    } catch (error) {

        console.error(
            "Error removing product:",
            error
        );

    }

});

// =====================================
// BUY NOW
// =====================================

document.addEventListener("click", function(event) {

    if (!event.target.classList.contains("buy-btn")) {
        return;
    }

    const button = event.target;

    const productId = button.dataset.productId;

    console.log("Selected Product ID:", productId);

    window.location.href = `checkout.html?productId=${productId}`;

});