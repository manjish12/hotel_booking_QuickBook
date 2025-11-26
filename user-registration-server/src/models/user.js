class User {
    constructor(username, email, password) {
        this.username = username;
        this.email = email;
        this.password = password;
    }

    save() {
        // Logic to save the user to the database
    }

    static findByEmail(email) {
        // Logic to find a user by email
    }
}

export default User;