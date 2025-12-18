const express = require('express');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3002;
// In production, use environment variables: process.env.JWT_SECRET
const SECRET_KEY = process.env.JWT_SECRET || 'supersecretkey';

app.use(bodyParser.json());
app.use(cors());

// Middleware to authenticate
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: 'Authorization header missing' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
};

// Mock database
const forms = [];

// Gateway strips /forms, so we listen on /submit, /my-forms, /all
app.post('/submit', authenticate, (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required' });
    }
    const newForm = {
        id: forms.length + 1,
        userId: req.user.id,
        username: req.user.username,
        title,
        content,
        createdAt: new Date()
    };
    forms.push(newForm);
    console.log(`Form submitted by ${req.user.username}`);
    res.status(201).json({ message: 'Form submitted successfully', form: newForm });
});

app.get('/my-forms', authenticate, (req, res) => {
    const userForms = forms.filter(f => f.userId === req.user.id);
    res.json(userForms);
});

app.get('/all', authenticate, (req, res) => {
    // Maybe admin only? For now, let all auth users see it.
    res.json(forms);
});

app.listen(PORT, () => {
    console.log(`Form Service running on port ${PORT}`);
});
