
(function () {
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchbtn");
const searchResults = document.getElementById("searchResults");
const searchBox = document.querySelector(".searchbox");
const clearSearch = document.getElementById("clearSearch");
let allProducts = [];

async function loadProducts() {
    try {
        const response = await fetch("http://localhost:3000/product");

        if (!response.ok) {
            throw new Error("Unable to load products for search.");
        }

        allProducts = await response.json();
    } catch (error) {
        console.error("Product loading error:", error);
    }
}

function renderSearchResults(query) {
    searchResults.replaceChildren();

    if (!query) {
        return;
    }

    const searchWords = query.toLowerCase().split(/\s+/);
    const matchedProducts = allProducts.filter(product => {
        const searchableText = [
            product.name,
            product.category,
            product.subcategory
        ].filter(Boolean).join(" ").toLowerCase();
        const productWords = searchableText.split(/\s+/);

        return searchWords.every(searchWord =>
            productWords.some(productWord => productWord.startsWith(searchWord))
        );
    });

    if (matchedProducts.length === 0) {
        const noResults = document.createElement("p");
        noResults.textContent = "No products found";
        searchResults.appendChild(noResults);
        return;
    }

    matchedProducts.forEach(product => {
        const result = document.createElement("button");
        result.type = "button";
        result.className = "search-product";
        result.dataset.id = product.id;
        result.setAttribute("role", "option");

        const image = document.createElement("img");
        image.src = String(product.image || "").replaceAll("\\", "/");
        image.alt = "";

        const details = document.createElement("span");
        details.className = "search-product-details";

        const name = document.createElement("span");
        name.className = "search-product-name";
        name.textContent = product.name || "Product";

        const category = document.createElement("span");
        category.className = "search-product-category";
        category.textContent = `in ${product.subcategory || product.category || ""}`;

        details.append(name, category);
        result.append(image, details);
        searchResults.appendChild(result);
    });
}

if (searchInput && searchResults && searchBox && clearSearch && searchButton) {
    loadProducts();

    searchInput.addEventListener("input", () => {
        clearSearch.hidden = searchInput.value.trim() === "";
        renderSearchResults(searchInput.value.trim());
    });

    searchButton.addEventListener("click", () => searchInput.focus());

    searchResults.addEventListener("click", event => {
        const selectedProduct = event.target.closest(".search-product");
        if (selectedProduct) {
            window.location.href = `product-detail.html?id=${encodeURIComponent(selectedProduct.dataset.id)}`;
        }
    });

    document.addEventListener("click", event => {
        if (!searchBox.contains(event.target)) {
            searchResults.replaceChildren();
        }
    });

    clearSearch.addEventListener("click", () => {
        searchInput.value = "";
        clearSearch.hidden = true;
        renderSearchResults("");
        searchInput.focus();
    });
}
})();