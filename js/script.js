var ingredients = ["fava beans", "tomato", "onion", "lentils", "carrot", "eggs", "cheese", "milk", "pasta", "chicken", "rice"];
var foods = [
    { name: "Rice", calories: 130 }, { name: "Pasta", calories: 158 },
    { name: "Egg", calories: 143 }, { name: "Chicken", calories: 165 },
    { name: "Tomato", calories: 18 }, { name: "Cheese", calories: 350 }
];
var calorieItems = [];

function getElement(id) { return document.getElementById(id); }

function showRecipePanel(panelName) {
    var panelIds = ["page-search", "page-categories", "page-results", "page-details"];
    for (var i = 0; i < panelIds.length; i++) {
        var panel = getElement(panelIds[i]);
        if (panel) panel.classList.remove("active");
    }
    var target = getElement("page-" + panelName);
    if (target) target.classList.add("active");
    window.scrollTo(0, 0);
}

function makeRecipeCard(recipe) {
    var destination = getElement("details-box") ? "" : ' onclick="window.location.href=\'recipes.html?recipe=' + Number(recipe.id) + '\'"';
    return '<div class="recipe-card"><div class="card-body">' +
        '<h3>' + escapeHTML(recipe.name) + '</h3>' +
        '<p>' + escapeHTML(recipe.cuisine) + '</p>' +
        '<p>Cooking time: ' + Number(recipe.time) + ' minutes</p>' +
        '<p>Calories: ' + Number(recipe.calories) + ' kcal</p>' +
        '<button type="button" class="button small" data-recipe="' + Number(recipe.id) + '"' + destination + '>View Recipe</button>' +
        '</div></div>';
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[character];
    });
}

function showResults(list, title) {
    var html = "";
    getElement("results-title").textContent = title;
    getElement("results-info").textContent = list.length + " recipe(s) found.";
    for (var i = 0; i < list.length; i++) html += makeRecipeCard(list[i]);
    if (list.length === 0) html = "<p>No recipes found. Try different ingredients.</p>";
    getElement("results-grid").innerHTML = html;
    showRecipePanel("results");
}

async function loadRecipes(selectedIngredients, maxTime, category) {
    var params = new URLSearchParams();
    if (selectedIngredients && selectedIngredients.length) params.set("ingredients", selectedIngredients.join(","));
    if (maxTime) params.set("max_time", String(maxTime));
    if (category) params.set("category", category);
    var response = await fetch("api/api.php?action=recipes&" + params.toString(), {
        headers: {"Accept": "application/json"}
    });
    var data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || "Could not load recipes.");
    return data.recipes;
}

async function showRecipe(id) {
    try {
        var response = await fetch("api/api.php?action=recipe&id=" + encodeURIComponent(id));
        var data = await response.json();
        if (!response.ok || !data.success || !data.recipe) throw new Error("Recipe not found.");
        var recipe = data.recipe;
        var ingredientList = recipe.ingredients.map(function (item) { return "<li>" + escapeHTML(item) + "</li>"; }).join("");
        var stepsList = recipe.steps.map(function (item) { return "<li>" + escapeHTML(item) + "</li>"; }).join("");
        getElement("details-box").innerHTML =
            "<h1>" + escapeHTML(recipe.name) + "</h1>" +
            "<p>" + escapeHTML(recipe.description) + "</p>" +
            "<p>Cooking time: " + Number(recipe.time) + " minutes</p>" +
            "<p>Calories: " + Number(recipe.calories) + " kcal</p>" +
            "<h2>Ingredients</h2><ul>" + ingredientList + "</ul>" +
            "<h2>Steps</h2><ol>" + stepsList + "</ol>";
        showRecipePanel("details");
        history.replaceState(null, "", "recipes.html?recipe=" + encodeURIComponent(id));
    } catch (error) {
        alert(error.message);
    }
}

function buildIngredients() {
    var html = "";
    for (var i = 0; i < ingredients.length; i++) {
        html += '<label class="ingredient-option"><input type="checkbox" value="' +
            escapeHTML(ingredients[i]) + '" /> ' + escapeHTML(ingredients[i]) + '</label>';
    }
    getElement("ingredient-list").innerHTML = html;
}

async function searchRecipes(event) {
    event.preventDefault();
    var selected = document.querySelectorAll("#ingredient-list input:checked");
    var chosen = [];
    for (var i = 0; i < selected.length; i++) chosen.push(selected[i].value);
    var maxTime = Number(getElement("filter-time").value);
    if (chosen.length === 0 && maxTime === 0) {
        getElement("search-error").textContent = "Please choose an ingredient or cooking time.";
        return;
    }
    getElement("search-error").textContent = "";
    try {
        var found = await loadRecipes(chosen, maxTime, "");
        showResults(found, "Search Results");
    } catch (error) {
        getElement("search-error").textContent = error.message;
    }
}

async function openCategory(category) {
    try {
        var found = await loadRecipes([], 0, category);
        showResults(found, category + " Recipes");
    } catch (error) {
        alert(error.message);
    }
}

function buildFoodList() {
    var html = "";
    for (var i = 0; i < foods.length; i++) html += '<option value="' + i + '">' + foods[i].name + '</option>';
    getElement("food-select").innerHTML = html;
}

function updateCalories() {
    var total = 0, html = "";
    for (var i = 0; i < calorieItems.length; i++) {
        total += calorieItems[i].calories;
        html += "<tr><td>" + escapeHTML(calorieItems[i].name) + "</td><td>" + calorieItems[i].grams +
            "</td><td>" + calorieItems[i].calories +
            '</td><td><button type="button" class="remove-button" data-remove="' + i + '">Remove</button></td></tr>';
    }
    if (calorieItems.length === 0) html = '<tr><td colspan="4">No food added yet.</td></tr>';
    getElement("calorie-body").innerHTML = html;
    getElement("calorie-total").textContent = total;
    var goal = Number(getElement("calorie-goal").value);
    getElement("calorie-remaining").textContent = "Calories remaining: " + (goal - total);
}

function addFood(event) {
    event.preventDefault();
    var food = foods[Number(getElement("food-select").value)];
    var grams = Number(getElement("food-grams").value);
    if (!food || !Number.isFinite(grams) || grams <= 0) {
        alert("Please enter a valid amount of grams.");
        return;
    }
    calorieItems.push({name: food.name, grams: grams, calories: Math.round(food.calories * grams / 100)});
    updateCalories();
}

async function signUp(event) {
    event.preventDefault();
    var name = getElement("su-name").value.trim();
    var email = getElement("su-email").value.trim();
    var password = getElement("su-pass").value;
    var confirmPassword = getElement("su-pass2").value;
    var message = getElement("signup-msg");
    message.className = "error";
    message.textContent = "";

    if (!/^[A-Za-z][A-Za-z .'-]{1,79}$/.test(name)) {
        message.textContent = "Enter a valid name using 2 to 80 letters.";
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        message.textContent = "Enter a valid email address.";
        return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        message.textContent = "Password must contain at least 8 characters, including a letter and a number.";
        return;
    }
    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    try {
        var response = await fetch("api/api.php?action=signup", {
            method: "POST",
            headers: {"Content-Type": "application/json", "Accept": "application/json"},
            body: JSON.stringify({name: name, email: email, password: password, confirmPassword: confirmPassword})
        });
        var data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Sign up failed.");
        message.className = "success";
        message.textContent = data.message;
        getElement("signup-form").reset();
    } catch (error) {
        message.className = "error";
        message.textContent = error.message;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    var menuToggle = getElement("menu-toggle");
    if (menuToggle) menuToggle.addEventListener("click", function () {
        getElement("main-nav").classList.toggle("open");
    });

    if (getElement("home-featured")) {
        loadRecipes([], 0, "featured").then(function (featured) {
            getElement("home-featured").innerHTML = featured.slice(0, 3).map(makeRecipeCard).join("");
        }).catch(function () {
            getElement("home-featured").textContent = "Recipes will appear after the database is connected.";
        });
    }

    if (getElement("ingredient-list")) buildIngredients();
    if (getElement("search-form")) {
        getElement("search-form").addEventListener("submit", searchRecipes);
        getElement("clear-search").addEventListener("click", function () {
            getElement("search-form").reset();
            getElement("search-error").textContent = "";
        });
        getElement("category-grid").addEventListener("click", function (event) {
            var category = event.target.getAttribute("data-category");
            if (category) openCategory(category);
        });
        getElement("new-search-link").addEventListener("click", function (event) {
            event.preventDefault();
            showRecipePanel("search");
        });
        getElement("back-results-link").addEventListener("click", function (event) {
            event.preventDefault();
            showRecipePanel("results");
        });
        getElement("results-grid").addEventListener("click", function (event) {
            var recipeId = event.target.getAttribute("data-recipe");
            if (recipeId) showRecipe(recipeId);
        });

        var recipeId = new URLSearchParams(window.location.search).get("recipe");
        if (recipeId) showRecipe(recipeId);
    }

    if (getElement("food-select")) {
        buildFoodList();
        updateCalories();
        getElement("calorie-form").addEventListener("submit", addFood);
        getElement("calorie-goal").addEventListener("input", updateCalories);
        getElement("calorie-clear").addEventListener("click", function () {
            calorieItems = [];
            updateCalories();
        });
        getElement("calorie-body").addEventListener("click", function (event) {
            var removeIndex = event.target.getAttribute("data-remove");
            if (removeIndex !== null) {
                calorieItems.splice(Number(removeIndex), 1);
                updateCalories();
            }
        });
    }

       if (getElement("signup-form")) {
        getElement("signup-form").addEventListener("submit", signUp);
    }

    var page = window.location.hash.replace("#", "");

    if (page === "categories") {
        showRecipePanel("categories");
    } else {
        showRecipePanel("search");
    }

window.addEventListener("hashchange", function () {
    var page = window.location.hash.replace("#", "");

    if (page === "categories") {
        showRecipePanel("categories");
    } else if (page === "search" || page === "") {
        showRecipePanel("search");
    }
});
});
