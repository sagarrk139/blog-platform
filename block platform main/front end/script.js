const API = "http://localhost:5000";


// ================= REGISTER =================

async function register(){

    try{

        const username =
            document.getElementById("username").value;

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        const res = await fetch(`${API}/register`,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                email,
                password
            })
        });

        const data = await res.json();

        console.log(data);

        alert(data);

        window.location = "login.html";

    }catch(err){

        console.log(err);

        alert("Registration Failed");
    }
}



// ================= LOGIN =================

async function login(){

    try{

        const email =
            document.getElementById("loginEmail").value;

        const password =
            document.getElementById("loginPassword").value;

        const res = await fetch(`${API}/login`,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                email,
                password
            })
        });

        const data = await res.json();

        console.log(data);

        if(data.token){

            localStorage.setItem("token", data.token);

            alert("Login Successful");

            window.location = "dashboard.html";

        }else{

            alert(data);
        }

    }catch(err){

        console.log(err);

        alert("Login Failed");
    }
}



// ================= CREATE POST =================

async function createPost(){

    try{

        const title =
            document.getElementById("title").value;

        const content =
            document.getElementById("content").value;

        const token =
            localStorage.getItem("token");

        const res = await fetch(`${API}/posts`,{

            method:"POST",

            headers:{
                "Content-Type":"application/json",
                token
            },

            body:JSON.stringify({
                title,
                content
            })
        });

        const data = await res.json();

        console.log(data);

        alert(data);

        fetchPosts();

    }catch(err){

        console.log(err);

        alert("Post Creation Failed");
    }
}



// ================= FETCH POSTS =================

async function fetchPosts(){

    try{

        const res = await fetch(`${API}/posts`);

        const posts = await res.json();

        let output = "";

        posts.reverse().forEach(post => {

            output += `
            <div class="post">

                <h3>${post.title}</h3>

                <p>${post.content}</p>

                <button onclick="deletePost(${post.id})">
                    Delete
                </button>

                <hr>

                <input
                    type="text"
                    id="comment-${post.id}"
                    placeholder="Add comment"
                >

                <button onclick="addComment(${post.id})">
                    Comment
                </button>

                <div id="comments-${post.id}"></div>

            </div>
            `;

            fetchComments(post.id);
        });

        document.getElementById("posts").innerHTML =
            output;

    }catch(err){

        console.log(err);
    }
}



// ================= DELETE POST =================

async function deletePost(id){

    try{

        const token =
            localStorage.getItem("token");

        const res = await fetch(`${API}/posts/${id}`,{

            method:"DELETE",

            headers:{
                token
            }
        });

        const data = await res.json();

        console.log(data);

        fetchPosts();

    }catch(err){

        console.log(err);
    }
}



// ================= ADD COMMENT =================

async function addComment(postId){

    try{

        const comment =
            document.getElementById(
                `comment-${postId}`
            ).value;

        const token =
            localStorage.getItem("token");

        const res = await fetch(
            `${API}/comments/${postId}`,
            {

                method:"POST",

                headers:{
                    "Content-Type":"application/json",
                    token
                },

                body:JSON.stringify({
                    comment
                })
            }
        );

        const data = await res.json();

        console.log(data);

        fetchComments(postId);

    }catch(err){

        console.log(err);
    }
}



// ================= FETCH COMMENTS =================

async function fetchComments(postId){

    try{

        const res = await fetch(
            `${API}/comments/${postId}`
        );

        const comments = await res.json();

        let output = "";

        comments.forEach(c => {

            output += `
            <p>${c.comment}</p>
            `;
        });

        document.getElementById(
            `comments-${postId}`
        ).innerHTML = output;

    }catch(err){

        console.log(err);
    }
}