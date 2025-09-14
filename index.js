const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const { MONGODB_URI, PORT } = require('./config');
const authRoutes = require("./src/routes/auth");
const tenantRoutes = require("./src/routes/tenants");
const notesRoutes = require("./src/routes/notes");





const app = express();
app.use(cors()); // allow all origins for automated tests per requirement
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/tenants', tenantRoutes);
app.use('/notes', notesRoutes);

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
});
