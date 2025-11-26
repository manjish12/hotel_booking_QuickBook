const express = require('express');
const mongoose = require('mongoose');
const userRoutes = require('./routes/userRoutes');
const db = require('./utils/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

db.connect();

app.use('/api/users', userRoutes());

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});