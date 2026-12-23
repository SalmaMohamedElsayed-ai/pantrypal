CREATE DATABASE IF NOT EXISTS pantrypal
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pantrypal;

CREATE TABLE IF NOT EXISTS recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    cuisine VARCHAR(50) NOT NULL,
    cooking_time INT NOT NULL,
    calories INT NOT NULL,
    beginner TINYINT(1) NOT NULL DEFAULT 0,
    ingredients TEXT NOT NULL,
    description VARCHAR(500) NOT NULL,
    steps TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(80) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO recipes (name, cuisine, cooking_time, calories, beginner, ingredients, description, steps) VALUES
('Ful Medames', 'Egyptian', 15, 380, 1,
 '["fava beans","tomato","onion"]',
 'A simple Egyptian dish made with cooked fava beans.',
 '["Heat the fava beans in a pot.","Mash them lightly with a fork.","Add chopped tomato and onion.","Season and serve."]'),
('Lentil Soup', 'Egyptian', 30, 250, 1,
 '["lentils","carrot","onion"]',
 'A warm and easy soup made with lentils and vegetables.',
 '["Wash the lentils.","Cut the carrot and onion.","Put everything in a pot with water.","Cook until soft, then blend."]'),
('Cheese Omelette', 'Quick', 10, 300, 1,
 '["eggs","cheese","milk"]',
 'An easy omelette filled with cheese.',
 '["Beat the eggs with a little milk.","Pour the mixture into a warm pan.","Add the cheese.","Fold the omelette and cook until ready."]'),
('Tomato Pasta', 'Quick', 25, 420, 1,
 '["pasta","tomato","onion"]',
 'Pasta served with a simple tomato sauce.',
 '["Boil the pasta.","Chop the tomato and onion.","Cook the vegetables in a pan.","Add the pasta and mix."]'),
('Chicken and Rice', 'Main Meals', 45, 520, 0,
 '["chicken","rice","onion"]',
 'A basic chicken meal served with rice.',
 '["Cut the chicken into small pieces.","Cook the chicken with onion.","Cook the rice in a separate pot.","Serve the chicken with the rice."]');
