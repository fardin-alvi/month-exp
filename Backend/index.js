
const verifyFirebaseToken = require('./verifyToken');
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();


app.use(cors({
    origin: [
        'https://month-exp.web.app',
        'https://month-exp.firebaseapp.com',
        'https://month-exp-client.vercel.app',
        'http://localhost:5173'
    ],
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));


app.use(express.json());

// MongoDB Connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@month-exp.lfnzy1d.mongodb.net/?retryWrites=true&w=majority&appName=Month-Exp`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

// Reuse MongoDB connection
let clientPromise;

const getCollections = async () => {
    if (!clientPromise) {
        clientPromise = client.connect().catch(error => {
            clientPromise = null;
            throw error;
        });
    }

    await clientPromise;

    const db = client.db('expenseDB');

    return {
        expenseCollection: db.collection('expenses'),
        userExpenseCollection: db.collection('userExpenses')
    };
};

// Server Status
app.get('/', (req, res) => {
    res.send('Server is Running');
});

// MongoDB Health Check
app.get('/health', async (req, res) => {
    try {
        await getCollections();
        res.send({ message: 'MongoDB Connected Successfully' });
    } catch (error) {
        console.log('MongoDB Health Error:', error);
        res.status(500).send({ message: 'MongoDB Connection Failed' });
    }
});

// POST: Save Common Expense
app.post('/addExpense', async (req, res) => {
    try {
        const { expenseCollection } = await getCollections();

        const result = await expenseCollection.insertOne(req.body);

        res.send({
            message: 'Expense Added Successfully',
            insertedId: result.insertedId
        });
    } catch (error) {
        console.log('Insert Error:', error);
        res.status(500).send({ message: 'Data Insert Failed' });
    }
});

// GET: Fetch All Common Expenses
app.get('/expenses', async (req, res) => {
    try {
        const { expenseCollection } = await getCollections();

        const result = await expenseCollection.find().toArray();

        res.send(result);
    } catch (error) {
        console.log('Fetch Error:', error);
        res.status(500).send({ message: 'Data Fetch Failed' });
    }
});

// DELETE: Remove Common Expense
app.delete('/deleteExpense/:id', async (req, res) => {
    try {
        const { expenseCollection } = await getCollections();
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).send({
                message: 'Invalid Expense ID'
            });
        }

        const result = await expenseCollection.deleteOne({
            _id: new ObjectId(id)
        });

        res.send({
            message: 'Expense Deleted',
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.log('Delete Error:', error);
        res.status(500).send({ message: 'Delete Failed' });
    }
});

// POST: Add Private User Expense
app.post('/userExpenses', verifyFirebaseToken, async (req, res) => {
    try {
        const { userExpenseCollection } = await getCollections();

        const { date, product, price } = req.body;

        const newExpense = {
            userId: req.user.uid,
            date,
            product,
            price: Number(price),
            createdAt: new Date()
        };

        const result = await userExpenseCollection.insertOne(newExpense);

        res.send({
            message: 'Personal Expense Added Successfully',
            insertedId: result.insertedId
        });
    } catch (error) {
        console.log('User Expense Insert Error:', error);
        res.status(500).send({ message: 'Data Save Failed' });
    }
});

// GET: Fetch Only Logged-in User Expenses
app.get('/userExpenses', verifyFirebaseToken, async (req, res) => {
    try {
        const { userExpenseCollection } = await getCollections();

        const result = await userExpenseCollection
            .find({ userId: req.user.uid })
            .sort({ date: -1 })
            .toArray();

        res.send(result);
    } catch (error) {
        console.log('User Expense Fetch Error:', error);
        res.status(500).send({ message: 'Data Fetch Failed' });
    }
});

// DELETE: Delete Only Own Expense
app.delete('/userExpenses/:id', verifyFirebaseToken, async (req, res) => {
    try {
        const { userExpenseCollection } = await getCollections();
        const id = req.params.id;

        if (!ObjectId.isValid(id)) {
            return res.status(400).send({
                message: 'Invalid Expense ID'
            });
        }

        const result = await userExpenseCollection.deleteOne({
            _id: new ObjectId(id),
            userId: req.user.uid
        });

        if (result.deletedCount === 0) {
            return res.status(404).send({
                message: 'Expense Not Found'
            });
        }

        res.send({
            message: 'Expense Deleted Successfully',
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.log('User Expense Delete Error:', error);
        res.status(500).send({ message: 'Delete Failed' });
    }
});

// Export Express App for Vercel
module.exports = app;
