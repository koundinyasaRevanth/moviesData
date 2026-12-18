const express = require('express')
const app = express();


// Database connection here
 const {open}= require('sqlite')

// Now we need the data file (for this need path)

 const path = require('path')
 const dbPath= path.join(__dirname,"moviesData.db")

// Now we need the driver for communicate with DB
 const sqlite3 = require("sqlite3");
const { request } = require('http');


 
// we use for the json send file format 
app.use(express.json()); 


let db = null; 






const initializeDbAndServer = async() => {
    try {
        db = await open({
            filename: dbPath,
            driver:sqlite3.Database,
        })

        // create the DATABASE TABLE
        await db.exec(`
            CREATE TABLE IF NOT EXISTS director (
            director_id INTEGER PRIMARY KEY AUTOINCREMENT,
            director_name TEXT
            );

            CREATE TABLE IF NOT EXISTS movie (
            movie_id INTEGER PRIMARY KEY AUTOINCREMENT,
            director_id INTEGER,
            movie_name TEXT,
            lead_actor TEXT,
            FOREIGN KEY (director_id) REFERENCES director(director_id)

            );
            `);

        //  Insert the data in table
         const directorCount = await db.get(`SELECT COUNT(*) AS count FROM director`) 
         if (directorCount.count === 0 ) {
            await db.run(`
                INSERT INTO director (director_id, director_name)
                VALUES 
                (1,'Christopher Nolan'),
                (2,'Steven Spielberg');
            `)
         }

        const movieCount = await db.get(`SELECT COUNT(*) AS count FROM movie`)
        if(movieCount.count === 0){
            await db.run(`
                INSERT INTO movie (movie_id,director_id,movie_name,lead_actor)
                VALUES
                (1,1,'Inception','Leonardo DiCaprio'),
                (2, 1, 'Interstellar', 'Matthew McConaughey'),
                (3, 2, 'Jaws', 'Roy Scheider');
                `)
        }

        app.listen(3000, ()=> {
            console.log(`Database Server is Running http://localhost:3000`);
        })
    }
    catch(e) {
        console.log(`DB ERROR ${e.message}`);
        process.exit(1)
    }

}

initializeDbAndServer();




// to get the all details of movie and director 

app.get("/movies/", async(request,response) => {
     const movies = await db.all(`SELECT * FROM movie`)
     response.send(movies)
})


app.get('/directors/', async(request,response) => {
     const directors = await db.all(`SELECT * FROM director`)
     response.send(directors)
})




// GET ALL MOVIE NAMES
app.get('/movies_name/', async(request, response)=>{
     const movieNames = await db.all(`SELECT movie_name FROM movie`)
     response.send(movieNames)
})


// create the new movie

app.post('/movie_create/', async(request, response)=>{
     const {movie_name , lead_actor, director_id } = request.body;

     const query =`
        INSERT INTO movie (movie_name, lead_actor, director_id)
        VALUES 
        (?, ?,?)   
     `;

     await db.run(query,[movie_name, lead_actor, director_id])

     response.send("Movie Successfully Added")
})




// GET MOVIE BY ID (API 3)

app.get('/movies/:movieId/', async(request, response) => {
     const {movieId} = request.params;

     const query = `
      SELECT * FROM movie WHERE movie_id = ?
     `;

      const movie = await db.get(query,[movieId])
      response.send(movie)
})




// UPDATE THE MOVIE 
// UPDATE THE MOVIE
app.put("/movies/:movieId/", async (request, response) => {
  try {
    const { movieId } = request.params;
    const { directorId, movieName, leadActor } = request.body;

    const query = `
      UPDATE movie
      SET director_id = ?, movie_name = ?, lead_actor = ?
      WHERE movie_id = ?
    `;

    const result = await db.run(query, [
      directorId,
      movieName,
      leadActor,
      movieId,
    ]);

    if (result.changes === 0) {
      return response.status(404).send("Movie not found");
    }

    response.send("Movie Details Updated");
  } catch (e) {
    console.log(e.message);
    response.status(500).send(e.message);
  }
});


// delete the movie

app.delete("/movies/:movieId/", async(request,response)=>{
    const {movieId}= request.params;

    const query  = `
    DELETE FROM movie WHERE movie_id = ?`;

    await db.run(query,[movieId]);
    response.send("Movie Removed");
})



// ge all directors

app.get("/directors/", async(request,response)=>{
   const directors = await db.all(`SELECT * FROM director`);
   response.send(directors)
})



// Get Movies by director 
app.get('/directors/:directorId/movies/', async(request,response)=>{
   const {directorId}= request.params;

   const query = `
   SELECT movie_name FROM movie WHERE director_id = ?
   `;

     const movies = await db.get(query,[directorId])
     response.send(movies)
})





