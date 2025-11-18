import loginService from "./api/auth/LoginService.js";
import store from "./src/store.js";
import { setUser } from "./src/features/auth/authSlice.js";

document.getElementById("loginBtn").addEventListener("click", () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    loginService.login(email, password)
        .then(result => {
            if (!result.ok) {
                alert(result.message);
                return;
            }

            // Reqres doesn't return user info, just a token.
            store.dispatch(setUser({
                email: email,
                token: result.token
            }));

            localStorage.setItem("reduxState", JSON.stringify(store.getState()));

            window.location.href = "dashboard.html";
        });
});
