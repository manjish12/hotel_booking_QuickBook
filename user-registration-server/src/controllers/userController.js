class UserController {
    async registerUser(req, res) {
        const { username, email, password } = req.body;

        // Here you would typically validate the input and check if the user already exists

        try {
            // Assuming you have a User model to handle user creation
            const newUser = await User.create({ username, email, password });
            res.status(201).json({ message: 'User registered successfully', user: newUser });
        } catch (error) {
            res.status(500).json({ message: 'Error registering user', error: error.message });
        }
    }
}

export default UserController;