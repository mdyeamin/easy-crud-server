const express = require("express");
const app = express();
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 5000;
const uri = `mongodb+srv://SimpleCrudUser:fXHUwWLpjQicL3M7@cluster0.ls6ewug.mongodb.net/?appName=Cluster0`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// middleware
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("easy crud operation is serving");
});

const run = async () => {
  try {
    await client.connect();

    const database = client.db("easyCrud");
    const userCollection = database.collection("users");
    // all users date
    app.get("/users", async (req, res) => {
      const cursor = userCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    // specific user by ID
    app.get("/users/:id", async (req, res) => {
      const id = req.params.id;
      // console.log(req.params.id);
      // mongo db te _id er sathe req.params.id er id set korbe
      const query = {
        _id: new ObjectId(id),
      };
      const user = await userCollection.findOne(query);
      res.send(user);
    });

    // add user
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      console.log("user to be inserted", newUser);

      const result = await userCollection.insertOne(newUser);
      console.log("new user inserted", result);
      res.send(result);
    });
    // update user

    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;

      const filter = {
        _id: new ObjectId(id),
      };

      const userInfo = req.body;
      const updatedUser = {
        $set: {
          name: userInfo.name,
          email: userInfo.email,
          role: userInfo.role,
        },
      };
      const result = await userCollection.updateOne(filter, updatedUser);
      console.log("updated user from backend", result);
      res.send(result);
    });

    // delete user
    app.delete("/users/:id", async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };

      const user = await userCollection.deleteOne(query);
      res.send(user);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close()
  }
};

app.listen(port, () => {
  console.log(`crud app listening on port ${port}`);
});

run().catch(console.dir);
