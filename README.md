# Pantry Pal – Ingredient Based Recipe Finder

## Project Description

Pantry Pal is a web application that helps users find recipes based on the ingredients they already have. It also allows users to browse recipe categories, calculate food calories, and create an account.

The project was developed using HTML, CSS, JavaScript, PHP, and MySQL.

## Technologies Used

- HTML – Website structure
- CSS – Website styling and responsive design
- JavaScript – Interactive features and validation
- PHP – Backend operations and database communication
- MySQL – Database management
- XAMPP – Local server environment

## Project Features

- **Home Page:** Introduces the website and its purpose.
- **Find Recipes:** Allows users to search for recipes using available ingredients.
- **Categories:** Organizes recipes into different categories.
- **Recipe Details:** Displays recipe ingredients and preparation instructions.
- **Calorie Counter:** Calculates calories based on food type and quantity.
- **Sign Up:** Allows new users to register an account.
- **About Us:** Provides information about the project.

## Requirements

Before running the project, install:

1. [XAMPP](https://www.apachefriends.org/)
2. A web browser (Google Chrome, Firefox, or Microsoft Edge).

## How to Run the Project

### Step 1: Download the Project

1. Open the GitHub repository:
   https://github.com/SalmaMohamedElsayed-ai/pantrypal
2. Click the green **Code** button.
3. Select **Download ZIP**.
4. Extract the downloaded ZIP file.
5. Rename the extracted project folder to `PantryPal`.

### Step 2: Move the Project to XAMPP

1. Open the XAMPP installation folder.
2. Open the `htdocs` folder.
3. Copy the `PantryPal` folder into `htdocs`.

The project should be located at:

`C:\xampp\htdocs\PantryPal`

### Step 3: Start XAMPP

1. Open the XAMPP Control Panel.
2. Start **Apache**.
3. Start **MySQL**.

Both services should be running.

### Step 4: Set Up the Database

1. Open your browser.
2. Visit: `http://localhost/phpmyadmin`
3. Create a database named:

   `pantrypal`

4. Select the newly created database.
5. Open the **Import** tab.
6. Choose the SQL file provided in the project's `database` folder.
7. Click **Import** or **Go** to create the required database tables.

### Step 5: Check the Database Connection

The PHP API is located in:

`PantryPal/api/api.php`

Make sure the database connection settings match your local MySQL configuration.

The default local XAMPP settings used in this project are:

- Host: `localhost`
- Database: `pantrypal`
- Username: `root`
- Password: Empty (default XAMPP configuration)

### Step 6: Run the Website

Open your browser and enter:

`http://localhost/PantryPal/index.html`

The Pantry Pal home page should now appear.

You can navigate through the website and test its different features.

## Project Structure

```text
PantryPal/
│
├── api/
│   └── api.php
│
├── css/
│   └── style.css
│
├── database/
│   └── SQL database file
│
├── js/
│   └── script.js
│
├── index.html
├── recipes.html
├── calories.html
├── about.html
├── signup.html
└── README.md
```

## Important Notes

- Apache and MySQL must be running while using the website's PHP and database features.
- The database must be imported before testing features that require database access.
- Make sure the database connection settings match your local XAMPP configuration.

## Project Repository

GitHub: https://github.com/SalmaMohamedElsayed-ai/pantrypal

**Pantry Pal – Making everyday cooking easier, one ingredient at a time.**
