const express = require("express");
const cors = require("cors");
const app = express();
const port = 5000;
require("dotenv").config();

const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = process.env.MONGODB_URL;
app.use(cors());
app.use(express.json());

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

async function run() {
  try {
    const db = client.db("hireloop_user");
    const jobs = db.collection("jobs");
    const companiesCollections = db.collection("companies");
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    // Send a ping to confirm a successful connection
    app.get("/api/jobs", async (req, res) => {
      const query = {};
      if (req.query.companyId) {
        query.companyId = req.query.companyId;
      }
      if (req.query.status) {
        query.status = req.query.status;
      }
      const cursor = jobs.find(query);
      const result = await cursor.toArray();

      res.send(result);
    });
    app.post("/api/jobs", async (req, res) => {
      const job = req.body;
      const result = await jobs.insertOne(job);
      res.send(result);
    });
    app.get("/api/company", async (req, res) => {
      const query = {};
      if (req?.query?.recruiterId) {
        query.recruiterId = req.query.recruiterId;
      }
      const result = await companiesCollections.findOne(query);
      res.send(result);
    });
    app.post("/api/company", async (req, res) => {
      const company = req.body;

      const result = await companiesCollections.insertOne(company);
      res.send(result);
    });
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
