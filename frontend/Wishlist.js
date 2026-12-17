
const continueShoppingBtn = document.getElementById("continueShoppingBtn");
const wishlistContainer = document.getElementById("wishlistProducts");
const emptyWishlist = document.getElementById("emptyWishlist");
const wishlistCount = document.getElementById("wishlistCount");

// Continue Shopping
function goToShopping() {
    window.location.href = "index.html";
}

if (continueShoppingBtn) {
    continueShoppingBtn.addEventListener("click", goToShopping);
}

// Load Wishlist Products
async function loadWishlist() {

    try {

        const token = localStorage.getItem("token");

        // Check login
        if (!token) {
            window.location.href = "login.html";
            return;
        }

        // Check wishlist container
        if (!wishlistContainer) {
            console.error("Wishlist container not found");
            return;
        }

        // Fetch wishlist data
        const response = await fetch("http://localhost:3000/wishlist", {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        // Check response status
        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load wishlist");
        }

        const wishlistProducts = await response.json();

        // Check empty wishlist
        if (!Array.isArray(wishlistProducts) || wishlistProducts.length === 0) {
            wishlistContainer.replaceChildren();
            emptyWishlist.style.display = "block";
            wishlistCount.textContent = "0 items";
            return;
        }

        emptyWishlist.style.display = "none";
        wishlistCount.textContent = `${wishlistProducts.length} ${
            wishlistProducts.length === 1 ? "item" : "items"
        }`;

        wishlistContainer.innerHTML = wishlistProducts.map(product => `
            <div class="wishlist-item">
                <button class="remove-wishlist"
                        data-id="${product.id}"
                        type="button"
                        aria-label="Remove ${product.name} from wishlist">
                    ×
                </button>
                <a href="product-detail.html?id=${encodeURIComponent(product.id)}"
                   class="wishlist-product-link">
                    <img src="${String(product.image || "").replaceAll("\\", "/")}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p>₹${product.price}</p>
                </a>
            </div>
        `).join("");

    } catch (error) {

        console.error("Wishlist Error:", error);

        if (wishlistContainer) {
            wishlistContainer.innerHTML = `
                <p>Unable to load wishlist. Please try again.</p>
            `;
        }

    }

}

// Call function
loadWishlist();


// Remove product from wishlist
wishlistContainer.addEventListener("click", async function(event) {

    const removeButton = event.target.closest(".remove-wishlist");

    if (!removeButton) return;

    const productId = removeButton.dataset.id;

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(
            `http://localhost:3000/wishlist/${productId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to remove product");
            return;
        }

        // Reload wishlist after removing product
        loadWishlist();

    } catch (error) {

        console.error("Remove Wishlist Error:", error);

        alert("Something went wrong");

    }

});