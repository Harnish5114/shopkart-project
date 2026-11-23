console.log("product.js loaded");

const urlParams = new URLSearchParams(window.location.search);

const productId = urlParams.get("id");

console.log("Product ID:", productId);


async function loadProducts() {

    try {

        const response = await fetch("http://localhost:3000/product");

        const products = await response.json();

        console.log(products);


        // Find product using our own id
        const product = products.find(
            item => item.id == productId
        );


        // Product not found
        if (!product) {
            document.body.innerHTML = "<h2>Product not found</h2>";
            return;
        }


        // =========================
        // PRODUCT IMAGE
        // =========================

        document.getElementById("productImage").src =
            product.image;


        // =========================
        // PRODUCT NAME
        // =========================

        document.getElementById("productName").textContent =
            product.name;


        // =========================
        // PRICE
        // =========================

        document.getElementById("productPrice").textContent =
            "₹" + product.price;


        // =========================
        // ORIGINAL PRICE
        // =========================

        document.getElementById("originalPrice").textContent =
            "₹" + product.originalPrice;


        // =========================
        // DISCOUNT
        // =========================

        document.getElementById("discount").textContent =
            product.discount + "% OFF";


        // =========================
        // DESCRIPTION
        // =========================

        document.getElementById("productDescription").textContent =
            product.name + " from " +
            product.subcategory + " category.";


        // =========================
        // PRODUCT FEATURES
        // =========================

        document.getElementById("productFeatures").innerHTML = `
            <li>Category: ${product.category}</li>
            <li>Subcategory: ${product.subcategory}</li>
            <li>Rating: ${product.rating} ⭐</li>
            <li>Stock: ${product.stock}</li>
            <li>Discount: ${product.discount}%</li>
        `;


    } catch (error) {

        console.error("Error loading product:", error);

    }
}


loadProducts();

async function addProductToCart(redirectToCheckout) {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login before adding products to your cart.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/cart", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            },
            body: JSON.stringify({ productId })
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Failed to add product to cart.");
        }

        window.location.href = redirectToCheckout
            ? `checkout.html?productId=${encodeURIComponent(productId)}`
            : "cart.html";
    } catch (error) {
        console.error("Add product to cart error:", error);
        alert(error.message || "Unable to add product to cart.");
    }
}

document.getElementById("addToCart").addEventListener("click", () => {
    addProductToCart(false);
});

document.getElementById("buyNow").addEventListener("click", () => {
    addProductToCart(true);
});