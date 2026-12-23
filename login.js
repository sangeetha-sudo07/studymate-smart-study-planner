const loginForm = document.getElementById("loginForm");
const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const message = document.getElementById("message");

togglePassword.addEventListener("click", function () {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        password.type = "password";
        togglePassword.textContent = "Show";
    }
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const passwordValue = password.value;

    message.style.color = "#d97706";
    message.textContent = "Checking login...";

    try {
        const response = await fetch("http://localhost:8081/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: passwordValue
            })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            message.style.color = "green";
            message.textContent = "Login successful!";
            sessionStorage.setItem("studymateLoggedIn", "true");
window.location.href = "index.html";
            
        } else {
            message.style.color = "red";
            message.textContent = data.message || "Invalid login details.";
        }

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Cannot connect to Java server.";
        console.error(error);
    }
});

document.getElementById("showRegister").addEventListener("click", function (event) {
    event.preventDefault();
    message.style.color = "#7962d8";
    message.textContent = "Registration is not available.";
});

document.getElementById("forgotPassword").addEventListener("click", function (event) {
    event.preventDefault();
    message.style.color = "#7962d8";
    message.textContent = "Password recovery will be added later.";
});
