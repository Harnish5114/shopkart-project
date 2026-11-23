

console.log("productdetail")

async function loadProducts(){
    const response = await fetch("http://localhost:3000/eleproduct");

    const products = await response.json();

    for (let i = 0; i < products.length; i++) {

       const product = products[i];

        console.log(product.image);


        document.getElementById("productImage" + (i + 1)).src =
    product.image.replaceAll("\\", "/");
        document.getElementById("productName" + (i + 1)).textContent = product.name;

        document.getElementById("productPrice" + (i + 1)).textContent =
            "₹" + product.price;
}
}

const urlParams = new URLSearchParams(window.location.search);

const productId = urlParams.get("id");

console.log(productId);



async function manyproduct(){
    const response = await fetch("http://localhost:3000/eleproduct");

    const products = await response.json();

    const product = products.find(
    item => item.id == productId
);

if (!product) {
    document.body.innerHTML = "<h2>Product not found</h2>";
    return;
}

    document.getElementById("productImage").src =
        product.image.replaceAll("\\", "/");

    document.getElementById("productName").textContent =
        product.name;

    document.getElementById("productPrice").textContent =
        "₹" + product.price;

    document.getElementById("productDescription").textContent =
        product.description;

    document.getElementById("productFeatures").innerHTML =
        product.feature.map(
            item => `<li>${item}</li>`
        ).join("");
}




loadProducts();

if (productId) {
    manyproduct();
}

const cartButtons = document.querySelectorAll(".add-cart");

cartButtons.forEach(button => {


    button.addEventListener("click", async () => {

        window.location.href = "cart.html";

        const productCard = button.parentElement;

        const productId = productCard.id.replace("product", "");

        console.log(productId);

        const response = await fetch("http://localhost:3000/cart", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": localStorage.getItem("token") || ""
            },
            body: JSON.stringify({
                productId: productId
            })
        });

        const result = await response.json();

        console.log(result);

    });

});
