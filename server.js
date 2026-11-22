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
    console.log(error);
  } else {
    console.log("MySql connected... ");
  }
})

app.set('view engine', 'ejs');

// 1. Add this middleware so Express can read form data in req.body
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
  console.log("(get) login runs");
  res.render('login')
});
app.post('/login', (req, res) => {
  console.log("(post) login runs");
  res.render('login')
});


app.get('/signup', (req, res) => {
  console.log("(get) sign up runs");
  res.render('signup')
});
app.post('/signup', (req, res) => {
  console.log("(post) sign up runs");
  console.log(req.body);
  const {firstname, lastname, email, password} = req.body;

  db.query('SELECT email FROM users WHERE email = ?', [email], (err, result) => {
    if(err){
      console.log(err);
    }

    if( result.length > 0 ) {
      console.log('This email is already in use');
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
        console.error('User registered');
      }
    );
  });

  res.render('login')
});


app.post('/', (req, res) => {
  console.log("(post) homepage runs");
  
  let email = req.body.email;
  let password = req.body.password;

  db.query(
    'SELECT firstname, lastname, email, password_hash FROM users WHERE email = ?', //shoudlt it also include pass.. = ?
    [email], 
    (err, rows) => {
      if(err){ throw err; }

      if (rows.length == 0) {
        console.log('email doesn\'t exist');
        res.status(401).send("email or password is incorrect");
        return;
      }

      let user = rows[0];
      let email_exists = false, password_matches = false;

      if (rows[0].email == email) {
        email_exists = true;
        if(rows[0].password_hash == password){ password_matches = true; }
      }

      if(email_exists && password_matches){
        const name = user.firstname + " " + user.lastname;
        res.render('homepage', { name });
      } else {
        res.status(401).send("email or password is incorrect");
      }
  });
});

