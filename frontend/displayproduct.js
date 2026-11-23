console.log("hello everyone");

async function topproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);

    const topProducts = products.filter(
        product => product.isTopPick === true
    );

    if (topProducts.length === 0) {
        document.getElementById("topPicks").innerHTML =
            "<h2>Products not found</h2>";
        return;
    }

    const topPicks = document.getElementById("topPicks");

    topProducts.forEach(product => {

        topPicks.innerHTML += `
            <div class="product_class" data-product-id="${product.id}">

                <a href="product-detail.html?id=${product.id}">
                    <img 
                        src="${product.image.replaceAll("\\", "/")}" 
                        alt="${product.name}">
                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button class="add-cart" data-product-id="${product.id}">Add to Cart</button>
                <button> buy now </button>

            </div>
        `;

    });
}


async function dealsproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);

    const dealProducts = products.filter(
        product => product.isDeal === true
    );

    if (dealProducts.length === 0) {
        document.getElementById("deals").innerHTML =
            "<h2>Products not found</h2>";
        return;
    }

    const dealPicks = document.getElementById("deals");

    dealProducts.forEach(product => {

        dealPicks.innerHTML += `
            <div class="product_class" data-product-id="${product.id}">

                <a href="product-detail.html?id=${product.id}">
                    <img 
                        src="${product.image.replaceAll("\\", "/")}" 
                        alt="${product.name}">
                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button class="add-cart" data-product-id="${product.id}">Add to Cart</button>
                <button> buy now </button>

            </div>
        `;

    });
}

async function recommendedproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    const recommendedProducts = products.filter(
        product => product.isRecommended === true
    );

    if (recommendedProducts.length === 0) {
        document.getElementById("recommendedProducts").innerHTML =
            "<h2>Products not found</h2>";
        return;
    }

    const container = document.getElementById("recommendedProducts");

    recommendedProducts.forEach(product => {

        container.innerHTML += `
            <div class="product_class" data-product-id="${product.id}">

                <a href="product-detail.html?id=${product.id}">
                    <img
                        src="${product.image}"
                        alt="${product.name}">
                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button class="add-cart" data-product-id="${product.id}">Add to Cart</button>
                <button> buy now </button>

            </div>
        `;

    });
}

recommendedproduct();

topproduct();
dealsproduct();

//const cartButtons = document.querySelectorAll(".add-cart");

document.addEventListener("click", async function (event) {

    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    const isBuyNow = button.textContent.trim().toLowerCase() === "buy now";
    if (!button.classList.contains("add-cart") && !isBuyNow) {
        return;
    }

    const productCard = button.closest(".product_class");
    const productId = button.dataset.productId ||
        (productCard && productCard.dataset.productId);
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
            window.location.href = `checkout.html?productId=${encodeURIComponent(productId)}`;
        } else if (response.ok) {

            // Redirect to cart after successfully adding
            window.location.href = "cart.html";

        } else {

            alert(result.message || "Failed to add product to cart");

        }

    } catch (error) {

        console.error("Error adding product:", error);

        alert("Something went wrong");

    }

});

async function menproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);


    // Filter only Men's products
    const menProducts = products.filter(
    product =>
        product.category === "Clothing" &&
        product.subcategory === "Men"
    );


    // If no products found
    if (menProducts.length === 0) {

        document.getElementById("menProducts").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }


    // Get the container
    const menproduct = document.getElementById("menProducts");


    // Display Men's products
    menProducts.forEach(product => {

        menproduct.innerHTML += `

            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>Buy Now</button>

            </div>

        `;

    });
}

menproduct();

async function womenproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);


    const womenProducts = products.filter(
        product =>
            product.category === "Clothing" &&
            product.subcategory === "Women"
    );


    if (womenProducts.length === 0) {

        document.getElementById("womenProducts").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }


    const womenContainer =
        document.getElementById("womenProducts");


    womenProducts.forEach(product => {

        womenContainer.innerHTML += `

            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>
                    Buy Now
                </button>

            </div>

        `;

    });

}

womenproduct();

async function kidsproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);


    // Get only Kids clothing products
    const kidProducts = products.filter(
        product =>
            product.category === "Clothing" &&
            product.subcategory === "Kids"
    );


    // If no products found
    if (kidProducts.length === 0) {

        document.getElementById("kidProducts").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }


    // Get container
    const kidContainer =
        document.getElementById("kidProducts");


    // Display products
    kidProducts.forEach(product => {

        kidContainer.innerHTML += `

            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>
                    Buy Now
                </button>

            </div>

        `;

    });

}


kidsproduct();

async function electronicsproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);

    const electronicsProducts = products.filter(
        product => product.category === "Electronics"
    );

    if (electronicsProducts.length === 0) {

        document.getElementById("ElectronicsProduct").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }

    const electronicsContainer =
        document.getElementById("ElectronicsProduct");

    electronicsProducts.forEach(product => {

        electronicsContainer.innerHTML += `
            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>Buy Now</button>

            </div>
        `;

    });
}

electronicsproduct();

async function footwearproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);


    const footwearProducts = products.filter(
        product => product.category === "Footwear"
    );


    if (footwearProducts.length === 0) {

        document.getElementById("FootProducts").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }


    const footwearContainer =
        document.getElementById("FootProducts");


    footwearProducts.forEach(product => {

        footwearContainer.innerHTML += `

            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>Buy Now</button>

            </div>

        `;

    });
}


footwearproduct();


async function gamingproduct() {

    const response = await fetch("http://localhost:3000/product");

    const products = await response.json();

    console.log(products);


    const gamingProducts = products.filter(
        product => product.category === "Gaming"
    );


    if (gamingProducts.length === 0) {

        document.getElementById("GamingProducts").innerHTML =
            "<h2>Products not found</h2>";

        return;
    }


    const gamingContainer =
        document.getElementById("GamingProducts");


    gamingProducts.forEach(product => {

        gamingContainer.innerHTML += `

            <div class="product_class">

                <a href="product-detail.html?id=${product.id}">

                    <img
                        src="${product.image.replaceAll("\\", "/")}"
                        alt="${product.name}"
                    >

                </a>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <button
                    class="add-cart"
                    data-product-id="${product.id}"
                >
                    Add to Cart
                </button>

                <button>Buy Now</button>

            </div>

        `;

    });
}


gamingproduct();