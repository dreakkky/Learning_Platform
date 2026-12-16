const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv')
const bcrypt = require('bcrypt');
const saltRounds = 10;
const port = 3000;

const app = express();

dotenv.config({ path: './.env'})

// create connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// connect to database
db.connect((err) => {
  if(err) {
    console.error('MySQL connection failed:', err);
    return;
  } else {
    console.log("MySql connected... ");
  }
})

app.set('view engine', 'ejs');

//add this middleware so Express can read form data in req.body
//app.use(express.urlencoded({ extended: true }))
app.use(express.urlencoded({extended: 'false'}))

//can access the styles.css
app.use(express.static('public'));
app.use(express.json()); // using json format

// ---------------------------------------- routes

app.listen(port, () => {
  console.log(`Example app listening on port http://localhost:${port}/login`)
});


app.get('/login', (req, res) => {
  console.log("(get) login runs"); // DELETE
  res.render('login')
});
app.post('/login', (req, res) => {
  console.log("(post) login runs"); // DELETE

  let email = req.body.email;
  let password = req.body.password;

  db.query(
    'SELECT firstname, lastname, email, password_hash FROM users WHERE email = ?', //shoudlt it also include pass.. = ?
    [email], 
    (err, rows) => {
      if(err){ throw err; }

      if (rows.length == 0) {
        console.log('email doesn\'t exist'); // DELETE
        return res.status(401).send("email or password is incorrect");
      }

      let user = rows[0];
      let email_exists = false, password_matches = false;

      if (rows[0].email == email) {
        email_exists = true;
        if(rows[0].password_hash == password){ password_matches = true; }
      }

      if(email_exists && password_matches){
        const name = user.firstname + " " + user.lastname;
        console.log("(post) home page loading...");
        res.render('homepage', { name });
      } else {
        console.log("email or password is incorrect");
        return;
      }
  });
});


app.get('/signup', (req, res) => {
  console.log("(get) sign up runs"); // DELETE
  res.render('signup')
});
app.post('/signup', (req, res) => {
  console.log("(post) sign up runs"); // DELETE
  console.log(req.body); // DELETE
  const {firstname, lastname, email, password, confirm_password} = req.body;

  db.query('SELECT email FROM users WHERE email = ?', [email], (err, result) => {
    if(err){ 
      console.log(err);
    }

    if( result.length > 0 ) {
      res.status(401).send("This email is already in use");
    }

    if(password != confirm_password){
      res.status(401).send('Passwords don\'t match');
    }

    const password_hash = bcrypt.hash(password, saltRounds);

    db.query(
      'INSERT INTO users (firstname, lastname, email, password_hash) VALUES (?, ?, ?, ?)',
      [firstname, lastname, email, password_hash],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Could not register user' });
        }
        console.log('User registered'); // DELETE
      }
    );
  });

  res.render('login')
});


app.get('/', (req, res) => {
  console.log("(get) homepage runs");
  res.render('homepage')
});
app.post('/', (req, res) => {
  console.log("(post) homepage runs"); // DELETE
  
  // let email = req.body.email;
  // let password = req.body.password;

  // db.query(
  //   'SELECT firstname, lastname, email, password_hash FROM users WHERE email = ?', //shoudlt it also include pass.. = ?
  //   [email], 
  //   (err, rows) => {
  //     if(err){ throw err; }

  //     if (rows.length == 0) {
  //       console.log('email doesn\'t exist'); // DELETE
  //       res.status(401).send("email or password is incorrect");
  //       return;
  //     }

  //     let user = rows[0];
  //     let email_exists = false, password_matches = false;

  //     if (rows[0].email == email) {
  //       email_exists = true;
  //       if(rows[0].password_hash == password){ password_matches = true; }
  //     }

  //     if(email_exists && password_matches){
  //       const name = user.firstname + " " + user.lastname;
  //       res.render('homepage', { name });
  //     } else {
  //       res.status(401).send("email or password is incorrect");
  //     }
  // });
});

