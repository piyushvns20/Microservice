const express = require('express');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3001;
// In production, use environment variables: process.env.JWT_SECRET
const SECRET_KEY = process.env.JWT_SECRET || 'supersecretkey';

app.use(bodyParser.json());
app.use(cors());

// Mock database
const users = [];

// Gateway strips /auth, so we listen on /register and /login
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // SECURITY NOTE: In a real application, NEVER store passwords in plain text.
    // Use a library like 'bcrypt' or 'argon2' to hash passwords.
    // Example: const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: users.length + 1, username, password };
    users.push(newUser);
    console.log(`User registered: ${username}`);
    res.status(201).json({ message: 'User registered successfully' });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    // SECURITY NOTE: In a real application, compare hashed passwords.
    // Example: const match = await bcrypt.compare(password, user.password);
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });
    console.log(`User logged in: ${username}`);
    res.json({ token });
});

// Endpoint for gateway to verify token if needed, or other services
app.post('/verify', (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json({ valid: true, user: decoded });
    } catch (err) {
        res.status(401).json({ valid: false, message: 'Invalid token' });
    }
});

app.listen(PORT, () => {
    console.log(`Auth Service running on port ${PORT}`);
});
