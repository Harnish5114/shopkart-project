(function () {
    const userAvatar = document.getElementById("userAvatar");
    const userFirstName = document.getElementById("userFirstName");
    const userName = document.getElementById("userName");
    const token = localStorage.getItem("token");

    if (!token || !userAvatar || !userFirstName || !userName) {
        return;
    }

    fetch("http://localhost:3000/profile", {
        headers: {
            "Authorization": token
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to load your profile.");
            }
            return response.json();
        })
        .then(data => {
            if (data.name) {
                const firstName = data.name.trim().split(/\s+/)[0];
                userFirstName.textContent = firstName;
                userAvatar.textContent = firstName.charAt(0).toUpperCase();
                userAvatar.style.display = "flex";
                userName.href = "Account.html";
            }
        })
        .catch(error => console.error("Profile error:", error));
})();
