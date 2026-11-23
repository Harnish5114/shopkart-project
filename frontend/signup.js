const form  = document.getElementById("form1");

form.addEventListener("submit",async(event)=>{
    event.preventDefault();

    const user = {
        name:document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        dob: document.getElementById("dob").value
    };

    const response = await fetch("http://localhost:3000/signup", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(user)
   });

   const data = await response.json();

   console.log(data);
   
   if (response.ok) {

        alert("Signup successful!");

        window.location.href = "login.html";

    } else {

        alert(data.message);

    }

})