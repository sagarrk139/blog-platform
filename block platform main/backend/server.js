const express = require("express");
const cors = require("cors");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "blogsecret";


// READ JSON FILE
function readFile(file){
    return JSON.parse(fs.readFileSync(file));
}


// WRITE JSON FILE
function writeFile(file,data){
    fs.writeFileSync(file, JSON.stringify(data,null,2));
}


// REGISTER
app.post("/register", async(req,res)=>{

    const users = readFile("users.json");

    const {username,email,password} = req.body;

    const hashedPassword = await bcrypt.hash(password,10);

    const newUser = {
        id: Date.now(),
        username,
        email,
        password: hashedPassword
    };

    users.push(newUser);

    writeFile("users.json",users);

    res.json("User Registered");
});


// LOGIN
app.post("/login", async(req,res)=>{

    const users = readFile("users.json");

    const {email,password} = req.body;

    const user = users.find(u => u.email === email);

    if(!user){
        return res.status(400).json("User Not Found");
    }

    const valid = await bcrypt.compare(password,user.password);

    if(!valid){
        return res.status(400).json("Wrong Password");
    }

    const token = jwt.sign({id:user.id},SECRET);

    res.json({token});
});


// AUTH MIDDLEWARE
function auth(req,res,next){

    const token = req.headers.token;

    if(!token){
        return res.status(401).json("No Token");
    }

    try{
        const verified = jwt.verify(token,SECRET);
        req.user = verified;
        next();
    }catch(err){
        res.status(400).json("Invalid Token");
    }
}


// CREATE POST
app.post("/posts", auth, (req,res)=>{

    const posts = readFile("posts.json");

    const {title,content} = req.body;

    const newPost = {
        id: Date.now(),
        title,
        content,
        userId: req.user.id
    };

    posts.push(newPost);

    writeFile("posts.json",posts);

    res.json("Post Created");
});


// GET POSTS
app.get("/posts",(req,res)=>{

    const posts = readFile("posts.json");

    res.json(posts);
});


// DELETE POST
app.delete("/posts/:id", auth, (req,res)=>{

    let posts = readFile("posts.json");

    posts = posts.filter(p => p.id != req.params.id);

    writeFile("posts.json",posts);

    res.json("Post Deleted");
});


// ADD COMMENT
app.post("/comments/:postId", auth, (req,res)=>{

    const comments = readFile("comments.json");

    const newComment = {
        id: Date.now(),
        postId: req.params.postId,
        userId: req.user.id,
        comment: req.body.comment
    };

    comments.push(newComment);

    writeFile("comments.json",comments);

    res.json("Comment Added");
});


// GET COMMENTS
app.get("/comments/:postId",(req,res)=>{

    const comments = readFile("comments.json");

    const filtered = comments.filter(
        c => c.postId == req.params.postId
    );

    res.json(filtered);
});


app.listen(5000, ()=>{
    console.log("Server Running on Port 5000");
});