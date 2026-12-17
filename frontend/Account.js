
// ======================================
// 1. LOAD USER PROFILE
// ======================================

async function loadProfile() {

    const token = localStorage.getItem("token");

    // Check whether the user is logged in
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/profile", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                window.location.href = "login.html";
                return;
            }

            throw new Error("Failed to fetch profile");
        }

        const data = await response.json();

        // Display first name and avatar
        const firstName = data.name.split(" ")[0];

        document.getElementById("accountUserFirstName").textContent = firstName;

        document.getElementById("accountUserAvatar").textContent =
            firstName.charAt(0).toUpperCase();

        // Display profile details
        displayProfile(data);

        // Connect navigation buttons
        document.getElementById("viewProfileBtn").onclick = () => {
            displayProfile(data);
        };

        document.getElementById("editProfileBtn").onclick = () => {
            editProfile(data);
        };

        document.getElementById("changePasswordBtn").onclick = () =>{
            changePassword(data);
        }

    } catch (error) {
        console.error("Profile loading error:", error);
    }
}


// ======================================
// 2. DISPLAY PROFILE
// ======================================

function displayProfile(data) {

    const display = document.getElementById("accountContent");

    display.innerHTML = `

        <div class="profile-details">

            <h2>My Profile</h2>

            <p><strong>Name:</strong> ${data.name}</p>

            <p><strong>Email:</strong> ${data.email}</p>

            <p><strong>Date of Birth:</strong> ${data.dob}</p>

        </div>

    `;
}


// ======================================
// 3. EDIT PROFILE
// ======================================

function editProfile(data) {

    const display = document.getElementById("accountContent");

    display.innerHTML = `

        <form id="editProfileForm">

            <h2>Edit Profile</h2>

            <div>
                <label for="editName">Username</label>

                <input
                    type="text"
                    id="editName"
                    value="${data.name}"
                    disabled
                    required
                >

                <button type="button" id="editNameBtn">
                    Edit
                </button>
            </div>


            <div>
                <label for="editEmail">Email</label>

                <input
                    type="email"
                    id="editEmail"
                    value="${data.email}"
                    disabled
                    required
                >

                <button type="button" id="editEmailBtn">
                    Edit
                </button>
            </div>


            <div>
                <label for="editDob">Date of Birth</label>

                <input
                    type="date"
                    id="editDob"
                    value="${data.dob}"
                    disabled
                    required
                >

                <button type="button" id="editDobBtn">
                    Edit
                </button>
            </div>


            <button type="submit" id="saveChangesBtn">
                Save Changes
            </button>

            <button type="button" id="cancelBtn">
                Cancel
            </button>

        </form>

    `;


    // ======================================
    // 4. ENABLE INDIVIDUAL INPUT FIELDS
    // ======================================

    document.getElementById("editNameBtn").addEventListener("click", () => {

        document.getElementById("editName").disabled = false;

        document.getElementById("editName").focus();

    });


    document.getElementById("editEmailBtn").addEventListener("click", () => {

        document.getElementById("editEmail").disabled = false;

        document.getElementById("editEmail").focus();

    });


    document.getElementById("editDobBtn").addEventListener("click", () => {

        document.getElementById("editDob").disabled = false;

        document.getElementById("editDob").focus();

    });


    // ======================================
    // 5. CANCEL EDITING
    // ======================================

    document.getElementById("cancelBtn").addEventListener("click", () => {

        displayProfile(data);

    });


    // ======================================
    // 6. SAVE PROFILE CHANGES
    // ======================================

    const editProfileForm = document.getElementById("editProfileForm");

    editProfileForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        console.log("SAVE BUTTON CLICKED - FORM SUBMITTED");

        // Get updated values
        const updateName = document.getElementById("editName").value.trim();

        const updateEmail = document.getElementById("editEmail").value.trim();

        const updatedob = document.getElementById("editDob").value;

        console.log("SENDING PUT REQUEST TO BACKEND");
        try {

            const response = await fetch("http://localhost:3000/profile", {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },

                body: JSON.stringify({

                    name: updateName,

                    email: updateEmail,

                    dob: updatedob

                })

            });


            const responseText = await response.text();

            console.log("Status:", response.status);
            console.log("URL:", response.url);
            console.log("Response body:", responseText);

            let result;

            try {
                result = JSON.parse(responseText);
            } catch (error) {
                console.log("Response is not JSON");
                return;
            }

            if (response.ok) {

                alert("Profile updated successfully!");

                // Load updated profile from the database
                await loadProfile();

            } else {

                alert(result.message || "Failed to update profile");

            }

        } catch (error) {

            console.error("Profile update error:", error);

            alert("Unable to update profile. Please try again.");

        }

    });

}

// ======================================
// CHANGE PASSWORD FUNCTION
// ======================================


function changePassword(data) {

    const display = document.getElementById("accountContent");

    display.innerHTML = `
        <form id="changePasswordForm">

            <h2>Change Password</h2>

            <div>
                <label for="currentPassword">Current Password</label>
                <input
                    type="password"
                    id="currentPassword"
                    required
                >
            </div>

            <div>
                <label for="newPassword">New Password</label>
                <input
                    type="password"
                    id="newPassword"
                    required
                >
            </div>

            <div>
                <label for="confirmPassword">Confirm Password</label>
                <input
                    type="password"
                    id="confirmPassword"
                    required
                >
            </div>

            <button type="submit" id="updatePasswordBtn">
                Save Changes
            </button>

            <button type="button" id="cancelPasswordBtn">
                Cancel
            </button>

        </form>
    `;

    // Get form and buttons
    const changePasswordForm =
        document.getElementById("changePasswordForm");

    const cancelBtn =
        document.getElementById("cancelPasswordBtn");

    // Cancel button
    cancelBtn.addEventListener("click", () => {
        displayProfile(data);
    });

    // Form submit
    changePasswordForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        // Get password values
        const currentPasswordValue =
            document.getElementById("currentPassword").value;

        const newPasswordValue =
            document.getElementById("newPassword").value;

        const confirmPasswordValue =
            document.getElementById("confirmPassword").value;

        // Validate new password length
        if (newPasswordValue.length < 8) {
            alert("Password must contain at least 8 characters");
            return;
        }

        // Confirm password validation
        if (newPasswordValue !== confirmPasswordValue) {
            alert("New password and confirm password do not match");
            return;
        }

        // Prepare data
        const passwordData = {
            currentPassword: currentPasswordValue,
            newPassword: newPasswordValue
        };

        // Get token
        const token = localStorage.getItem("token");

        try {

            // Send data to backend
            const response = await fetch(
                "http://localhost:3000/change-password",
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(passwordData)
                }
            );

            const result = await response.json();

            if (response.ok) {

                alert(result.message);

                // Clear form
                changePasswordForm.reset();

                // Return to profile
                displayProfile(data);

            } else {

                alert(result.message || "Password update failed");

            }

        } catch (error) {

            console.error("Change password error:", error);

            alert("Something went wrong. Please try again.");

        }

    });

}

    

// ======================================
// 7. LOGOUT
// ======================================

document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("token");

    window.location.href = "login.html";

});


// ======================================
// 8. START PROFILE PAGE
// ======================================

loadProfile();
