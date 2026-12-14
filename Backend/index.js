const verifyFirebaseToken = require('./verifyToken');
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@month-exp.lfnzy1d.mongodb.net/?retryWrites=true&w=majority&appName=Month-Exp`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();

        const db = client.db("expenseDB");
        const expenseCollection = db.collection("expenses");
        const userExpenseCollection = db.collection("userExpenses");

        await client.db("admin").command({ ping: 1 });

        console.log("MongoDB connected successfully!");

        // POST: Save Expense
        app.post('/addExpense', async (req, res) => {
            try {
                const addItem = req.body;
                const result = await expenseCollection.insertOne(addItem);

                res.send({
                    message: "Expense Added Successfully",
                    insertedId: result.insertedId
                });
            } catch (error) {
                console.log("Insert Error:", error);
                res.status(500).send({ message: "Data Insert Failed" });
            }
        });

        // GET: Fetch All Expenses
        app.get('/expenses', async (req, res) => {
            try {
                const result = await expenseCollection.find().toArray();
                res.send(result);
            } catch (error) {
                console.log("Fetch Error:", error);
                res.status(500).send({ message: "Data Fetch Failed" });
            }
        });

        // DELETE: Remove Expense
        app.delete('/deleteExpense/:id', async (req, res) => {
            try {
                const id = req.params.id;

                const result = await expenseCollection.deleteOne({
                    _id: new ObjectId(id)
                });

                res.send({
                    message: "Expense Deleted",
                    deletedCount: result.deletedCount
                });
            } catch (error) {
                console.log("Delete Error:", error);
                res.status(500).send({ message: "Delete Failed" });
            }
        });

        // POST: Add Private User Expense
        app.post('/userExpenses', verifyFirebaseToken, async (req, res) => {
            try {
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
                    message: "Personal Expense Added Successfully",
                    insertedId: result.insertedId
                });

            } catch (error) {
                console.log("User Expense Insert Error:", error);
                res.status(500).send({ message: "Data Save Failed" });
            }
        });


        // GET: Fetch Only Logged-in User Expenses
        app.get('/userExpenses', verifyFirebaseToken, async (req, res) => {
            try {
                const result = await userExpenseCollection
                    .find({ userId: req.user.uid })
                    .sort({ date: -1 })
                    .toArray();

                res.send(result);

            } catch (error) {
                console.log("User Expense Fetch Error:", error);
                res.status(500).send({ message: "Data Fetch Failed" });
            }
        });


        // DELETE: Delete Only Own Expense
        app.delete('/userExpenses/:id', verifyFirebaseToken, async (req, res) => {
            try {
                const id = req.params.id;

                if (!ObjectId.isValid(id)) {
                    return res.status(400).send({
                        message: "Invalid Expense ID"
                    });
                }

                const result = await userExpenseCollection.deleteOne({
                    _id: new ObjectId(id),
                    userId: req.user.uid
                });

                if (result.deletedCount === 0) {
                    return res.status(404).send({
                        message: "Expense Not Found"
                    });
                }

                res.send({
                    message: "Expense Deleted Successfully",
                    deletedCount: result.deletedCount
                });

            } catch (error) {
                console.log("User Expense Delete Error:", error);
                res.status(500).send({ message: "Delete Failed" });
            }
        });


    } catch (error) {
        console.log("MongoDB Connection Error:", error);
    }
}


run();

app.get('/', (req, res) => {
    res.send('Server is Running');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
