const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ocaqdcq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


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

    const taskCollection = client.db('taskDB').collection('tasks');
    const usersCollection = client.db('taskDB').collection('users');
    //my task
    app.get('/my-tasks', async (req, res) => {
      const email = req.query.email;
      // console.log('email from query', email);
      if (!email) {
        return res.status(400).send({ error: 'Email is required' });
      }

      const query = { userEmail: email };
      const result = await taskCollection.find(query).toArray();
      res.send(result);
    });




    //fratured get
    app.get('/tasks/home', async (req, res) => {
      const result = await taskCollection.find({})
        .sort({ deadline: 1 })
        .limit(6)
        .toArray();
      res.send(result);
    })
    app.get('/tasks', async (req, res) => {
      const result = await taskCollection.find({})
        .sort({ deadline: 1 })
        .toArray();
      res.send(result);
    })


    app.post('/tasks', async (req, res) => {
      const newTask = req.body;
      // console.log(newTask);

      // if (newTask.deadline) {
      //   newTask.deadline = new Date(newTask.deadline)
      // }
      const result = await taskCollection.insertOne(newTask);
      res.send(result);
    })

    app.get('/tasks/:id', async (req, res) => {
      const id = req.params.id;
      const result = await taskCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });
    // update
    app.put("/tasks/:id", async (req, res) => {
      const id = req.params.id;
      const updatedTask = req.body;

      const result = await taskCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedTask }
      );

      res.send(result);
    });


    app.delete('/tasks/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const result = await taskCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result);
      } catch (error) {
        res.status(500).send({ error: 'Failed to delete task' });
      }
    });

    const bidsCollection = client.db('taskDB').collection('bids');

    app.get('/bids/:taskId', async (req, res) => {
      const taskId = req.params.taskId;
      try {
        const bids = await bidsCollection.find({ taskId }).toArray();
        res.send(bids);
      } catch (err) {
        res.status(500).send({ message: "Error fetching bids", error: err });
      }
    });

    // Count user bids by email
    app.get("/user-bids-count", async (req, res) => {
      const email = req.query.email;
      if (!email) {
        return res.status(400).send({ error: "Email is required" });
      }

      try {
        const count = await bidsCollection.countDocuments({ bidderEmail: email });
        res.send({ count });
      } catch (error) {
        res.status(500).send({ error: "Failed to count bids" });
      }
    });



    //bids task related ApIs
    // Express server-side (e.g., server.js বা routes/bids.js)
    app.post("/bids", async (req, res) => {
      const bid = req.body;
      const result = await bidsCollection.insertOne(bid);
      res.send(result);
    });





    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
})