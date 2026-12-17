const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get("id");

async function loadProductDetails() {

    try {

        const response = await fetch("http://localhost:3000/product");
        if (!response.ok) {
            throw new Error("Unable to load product details.");
        }

        const products = await response.json();
        const product = products.find(item => Number(item.id) === Number(productId));
        if (!product) {
            document.getElementById("productName").textContent = "Product not found";
            return;
        }

        const image = document.getElementById("productImage");
        image.src = String(product.image || "").replaceAll("\\", "/");
        image.alt = product.name || "Product";
        document.getElementById("productName").textContent = product.name || "Product";
        document.getElementById("productPrice").textContent = `₹${product.price}`;
        document.getElementById("originalPrice").textContent =
            product.originalPrice ? `₹${product.originalPrice}` : "";
        document.getElementById("discount").textContent =
            product.discount ? `${product.discount}% OFF` : "";
        document.getElementById("productRating").textContent =
            product.rating ? `Rating: ${product.rating} ⭐` : "";
        document.getElementById("productDescription").textContent =
            `${product.name || "This product"} from ${product.subcategory || product.category || "our store"}.`;

        const features = [
            `Category: ${product.category || "Not specified"}`,
            `Subcategory: ${product.subcategory || "Not specified"}`,
            `Rating: ${product.rating || "Not rated"}`,
            `Stock: ${product.stock ?? "Not specified"}`,
            `Discount: ${product.discount ?? 0}%`
        ];
        const featureList = document.getElementById("productFeatures");
        featureList.replaceChildren();
        features.forEach(feature => {
            const item = document.createElement("li");
            item.textContent = feature;
            featureList.appendChild(item);
        });

        document.getElementById("addToWishlist").dataset.productId = product.id;

    } catch (error) {
        console.error("Error loading product:", error);
        document.getElementById("productName").textContent =
            error.message || "Unable to load product details.";
    }
}

loadProductDetails();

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