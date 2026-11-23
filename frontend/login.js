const form = document.getElementById("form");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const user = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    });

    const data = await response.json();

    document.getElementById("loginMessage").textContent = data.message;

    if (response.ok) {
        localStorage.setItem("token", data.token);

        window.location.href = "index.html";

        const token = localStorage.getItem("token");

        const profileResponse = await fetch(
            "http://localhost:3000/profile",
            {
                headers: {
                    "Authorization": token
                }
            }
        );

        const profileData = await profileResponse.json();

        console.log(profileData);
    }
});