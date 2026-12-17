
console.log("hello everyone");

// =====================================
// 1. REUSABLE PRODUCT CARD FUNCTION
// =====================================

function createProductCard(product) {

    return `
        <div class="product_class" data-product-id="${product.id}">

            <div class="product-image-wrapper">

                <a href="product-detail.html?id=${product.id}">
                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}">
                </a>

                <button
                    type="button"
                    class="add-wishlist"
                    data-product-id="${product.id}"
                    title="Add to Wishlist">
                    ♡
                </button>

            </div>

            <h3>${product.name}</h3>

            <p>₹${product.price}</p>

            <button
                class="add-cart"
                data-product-id="${product.id}">
                Add to Cart
            </button>

            <button
                class="buy-now"
                data-product-id="${product.id}">
                Buy Now
            </button>

        </div>
    `;
}

// =====================================
// 2. REUSABLE PRODUCT DISPLAY FUNCTION
// =====================================

async function displayProducts(containerId, filterFunction) {

    const container = document.getElementById(containerId);

    if (!container) {
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/product");

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const products = await response.json();

        const filteredProducts = products.filter(filterFunction);

        if (filteredProducts.length === 0) {

            container.innerHTML = "<h2>Products not found</h2>";
            return;

        }

        container.innerHTML = filteredProducts
            .map(product => createProductCard(product))
            .join("");

    } catch (error) {

        console.error("Error displaying products:", error);

        container.innerHTML = "<h2>Unable to load products</h2>";

    }

}

// =====================================
// 3. TOP PRODUCTS
// =====================================

async function topproduct() {

    await displayProducts(
        "topPicks",
        product => product.isTopPick === true
    );

}

// =====================================
// 4. DEAL PRODUCTS
// =====================================

async function dealsproduct() {

    await displayProducts(
        "deals",
        product => product.isDeal === true
    );

}

// =====================================
// 5. RECOMMENDED PRODUCTS
// =====================================

async function recommendedproduct() {

    await displayProducts(
        "recommendedProducts",
        product => product.isRecommended === true
    );

}

// =====================================
// 6. MEN PRODUCTS
// =====================================

async function menproduct() {

    await displayProducts(
        "menProducts",
        product =>
            product.category === "Clothing" &&
            product.subcategory === "Men"
    );

}

// =====================================
// 7. WOMEN PRODUCTS
// =====================================

async function womenproduct() {

    await displayProducts(
        "womenProducts",
        product =>
            product.category === "Clothing" &&
            product.subcategory === "Women"
    );

}

// =====================================
// 8. KIDS PRODUCTS
// =====================================

async function kidsproduct() {

    await displayProducts(
        "kidProducts",
        product =>
            product.category === "Clothing" &&
            product.subcategory === "Kids"
    );

}

// =====================================
// 9. ELECTRONICS PRODUCTS
// =====================================

async function electronicsproduct() {

    await displayProducts(
        "ElectronicsProduct",
        product => product.category === "Electronics"
    );

}

// =====================================
// 10. FOOTWEAR PRODUCTS
// =====================================

async function footwearproduct() {

    await displayProducts(
        "FootProducts",
        product => product.category === "Footwear"
    );

}

// =====================================
// 11. GAMING PRODUCTS
// =====================================

async function gamingproduct() {

    await displayProducts(
        "GamingProducts",
        product => product.category === "Gaming"
    );

}

// =====================================
// 12. CALL PRODUCT FUNCTIONS
// =====================================

recommendedproduct();

topproduct();

dealsproduct();

menproduct();

womenproduct();

kidsproduct();

electronicsproduct();

footwearproduct();

gamingproduct();

// =====================================
// 13. ADD TO CART AND BUY NOW
// =====================================

document.addEventListener("click", async function (event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const isBuyNow = button.classList.contains("buy-now");

    if (!button.classList.contains("add-cart") && !isBuyNow) {
        return;
    }

    const productId = button.dataset.productId;

    const token = localStorage.getItem("token");

    if (!token) {

        alert("Please login before adding products to your cart.");

        return;

    }

    console.log("Product ID:", productId);

    try {

        if (!productId) {
            throw new Error("Product ID is missing.");
        }

        const response = await fetch("http://localhost:3000/cart", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            },

            body: JSON.stringify({
                productId: productId
            })

        });

        const result = await response.json();

        console.log("Server response:", result);

        if (response.ok && isBuyNow) {

            window.location.href =
                `checkout.html?productId=${encodeURIComponent(productId)}`;

        } else if (response.ok) {

            window.location.href = "cart.html";

        } else {

            alert(result.message || "Failed to add product to cart");

        }

    } catch (error) {

        console.error("Error adding product:", error);

        alert("Something went wrong");

    }

});


document.addEventListener("click", async function(event) {

    // 1. Find the Wishlist button that was clicked
    const wishlistButton = event.target.closest(".add-wishlist");

    // 2. Ignore clicks that are not on a Wishlist button
    if (!wishlistButton) return;

    event.preventDefault();

    // 3. Check whether the user is logged in
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to add products to your wishlist.");
        window.location.href = "login.html";
        return;
    }

    // 4. Get the product ID from the clicked button
    const productId = wishlistButton.dataset.productId;

    if (!productId) {
        console.error("Product ID is missing.");
        return;
    }

    console.log("Product ID:", productId);

    // 5. Send the product ID to the backend
    try {

        const response = await fetch("http://localhost:3000/wishlist", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            },

            body: JSON.stringify({
                productId: productId
            })
        });

        const result = await response.json();

        // 6. Check whether the product was added successfully
        if (response.ok) {
            alert("Product added to wishlist");
            console.log("Wishlist response:", result);
        } else {
            alert(result.message || "Failed to add product to wishlist");
            console.error("Wishlist error:", result);
        }

    } catch (error) {

        console.error("Wishlist error:", error);
        alert("Something went wrong. Please try again.");

    }

});