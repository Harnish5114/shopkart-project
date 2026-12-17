const siteHeader = document.getElementById("siteHeader");

if (siteHeader) {
    siteHeader.className = "site-header";
    siteHeader.innerHTML = `
        <div class="header-main">
            <a class="brand" href="index.html" aria-label="ShopKart home">ShopKart</a>

            <div class="searchbox">
                <label class="visually-hidden" for="searchInput">Search products</label>
                <input
                    type="text"
                    id="searchInput"
                    placeholder="Search products"
                    autocomplete="off"
                    aria-label="Search products"
                    aria-controls="searchResults"
                >
                <button id="clearSearch" type="button" aria-label="Clear search" hidden>×</button>
                <button id="searchbtn" type="button" aria-label="Search">⌕</button>
                <div id="searchResults" class="search-suggestions" role="listbox"></div>
            </div>

            <a href="login.html" id="userName" class="user-profile">
                <span id="userAvatar" class="user-avatar" aria-hidden="true"></span>
                <span id="userFirstName">Login</span>
            </a>
        </div>

        <nav class="navigation" aria-label="Main navigation">
            <a href="index.html">Home</a>
            <a href="Wishlist.html">Wishlist</a>
            <a href="Account.html">Account</a>
            <a href="cart.html">Cart</a>
        </nav>

        
        <nav class="categories-product" aria-label="Shop by category">

            <a href="men.html" class="category-item">
                <img src="images/men.jpg" alt="Men">
                <span>Men</span>
            </a>

            <a href="women.html" class="category-item">
                <img src="images/women.jpg" alt="Women">
                <span>Women</span>
            </a>

            <a href="kids.html" class="category-item">
                <img src="images/kids.jpg" alt="Kids">
                <span>Kids</span>
            </a>

            <a href="electronics.html" class="category-item">
                <img src="images/electronics.jpg" alt="Electronics">
                <span>Electronics</span>
            </a>

            <a href="footwear.html" class="category-item">
                <img src="images/footwear.jpg" alt="Footwear">
                <span>Footwear</span>
            </a>

            <a href="gaming.html" class="category-item">
                <img src="images/gaming.jpg" alt="Gaming">
                <span>Gaming</span>
            </a>

        </nav>
    `;
}
