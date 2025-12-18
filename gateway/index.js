const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());

// Proxy for Auth Service
app.use('/auth', createProxyMiddleware({
    target: 'http://localhost:3001',
    changeOrigin: true,
    pathRewrite: {
        '^/auth': '' // Remove /auth prefix when forwarding
    },
    onProxyReq: (proxyReq, req, res) => {
        // ...
    }
}));

// Proxy for Form Service
app.use('/forms', createProxyMiddleware({
    target: 'http://localhost:3002',
    changeOrigin: true,
    pathRewrite: {
        '^/forms': '' // Remove /forms prefix when forwarding
    },
}));

app.get('/', (req, res) => {
    res.send('API Gateway is running');
});

app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});
