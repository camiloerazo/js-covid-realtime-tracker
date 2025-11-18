class LoginService {
    constructor() {
        if (LoginService.instance) {
            return LoginService.instance;
        }
        LoginService.instance = this;
    }

    login(email, password) {
        return fetch("https://reqres.in/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": "reqres-free-v1"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    return Promise.reject({
                        ok: false,
                        message: err.error || "Invalid credentials"
                    });
                });
            }

            return response.json().then(data => {
                return {
                    ok: true,
                    token: data.token
                };
            });
        })
        .catch(error => {
            console.error("Login error:", error);
            return {
                ok: false,
                message: "Network or server error"
            };
        });
    }

    fetchUsers() {
    return fetch("https://reqres.in/api/users?page=2", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": "reqres-free-v1"
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => {
                return Promise.reject({
                    ok: false,
                    message: err.error || "Failed to fetch users"
                });
            });
        }

        return response.json().then(data => {
            return {
                ok: true,
                data: data    // full API response
            };
        });
    })
    .catch(error => {
        console.error("Fetch users error:", error);
        return {
            ok: false,
            message: "Network or server error"
        };
    });
}

}

const loginService = new LoginService();
export default loginService;
