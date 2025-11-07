import express from 'express'
import { MongoClient, ObjectId } from 'mongodb';
import path from 'path'
import { title } from 'process';


const app = express();
app.set("view engine",'ejs');

const dbName = "node-project"
const collectionName = "todo"
const url = "mongodb://localhost:27017"
const client = new MongoClient(url);

const connection = async () =>{
    const connect = await client.connect();
    return await connect.db(dbName);
}

app.use(express.urlencoded({extended:true}));

const publicPath = path.resolve('public')
app.use(express.static(publicPath));

app.get("/",  async (req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = await collection.find().toArray();
    console.log(result);
    
    res.render("list",{result});
})

app.get("/add",(req,res)=>{
    res.render("add");
})

app.get("/update",(req,res)=>{
    res.render("update");
})

app.post("/update",(req,res)=>{
    res.redirect("/");
})

app.post("/add",async(req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body);
    if (result) {
        
        res.redirect("/");
    }else{
        res.redirect("/add");
    }
})

app.get("/delete/:id",async(req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = collection.deleteOne({_id:new ObjectId(req.params.id)});
    if (result) {
        res.redirect("/");
    }else{
        res.send("some error");
    }
})
app.get("/update/:id",async(req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = await collection.findOne({_id:new ObjectId(req.params.id)});
    console.log(result);
    
    if (result) {
        res.render("update",{result})
    }else{
        res.send("some error")
    }
})

app.post("/update/:id",async(req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const filter = {_id:new ObjectId(req.params.id)};
    const updateData = {$set:{title:req.body.title, description:req.body.description}}
    const result = await collection.updateOne(filter,updateData)
    console.log(result);
    
    if (result) {
        res.redirect("/")
    }else{
        res.send("some error")
    }
})
app.post("/multi-delete",async(req,res)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    let selectedTask = undefined;
    if (Array.isArray(req.body.selectedTask)) {
        selectedTask = req.body.selectedTask.map((id)=> new ObjectId(id))
    }else{
        selectedTask = [new ObjectId(req.body.selectedTask)]
    }
    const result = await collection.deleteMany({_id:{$in:selectedTask}})

    if (result) {
        res.redirect("/")
    }else{
        res.send("some error")
    }
})

app.listen(3000);