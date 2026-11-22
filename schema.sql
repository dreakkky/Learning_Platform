-- creates the whole database (tables)
USE iv_project;

DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id int PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(50) NOT NULL UNIQUE, 
    password_hash VARCHAR(255) NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    lastname VARCHAR(100) NOT NULL
);

INSERT INTO users (firstname, lastname, email, password_hash) 
VALUES ('Dilyana', 'Dobreva', 'dilyana@gmail.com', "1234");