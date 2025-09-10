class RecipeManager {
    constructor() {
        this.recipes = JSON.parse(localStorage.getItem('recipes')) || [];
        this.editingId = null;
        this.deleteId = null;
        this.ingredientDatabase = this.initIngredientDatabase();
        this.substitutions = this.initSubstitutions();
        this.recipeTemplates = this.initRecipeTemplates();
        this.currentGeneratedRecipe = null;
        this.pantryItems = JSON.parse(localStorage.getItem('pantryItems')) || [];
        this.shoppingList = JSON.parse(localStorage.getItem('shoppingList')) || [];
        this.cookingSession = null;
        this.timer = null;
        this.timerInterval = null;
        this.chatResponses = this.initChatResponses();
        this.currentReviewRecipeId = null;
        this.selectedRating = 0;
        this.init();
    }

    initIngredientDatabase() {
        return {
            breakfast: ['eggs', 'milk', 'flour', 'butter', 'sugar', 'baking powder', 'vanilla extract', 'oats', 'banana', 'berries', 'maple syrup', 'cinnamon', 'bread', 'bacon', 'cheese'],
            lunch: ['chicken breast', 'rice', 'vegetables', 'olive oil', 'onion', 'garlic', 'tomatoes', 'lettuce', 'cucumber', 'bell peppers', 'pasta', 'ground beef', 'cheese', 'herbs', 'lemon'],
            dinner: ['salmon', 'potatoes', 'broccoli', 'carrots', 'onion', 'garlic', 'olive oil', 'herbs', 'rice', 'chicken thighs', 'beef', 'mushrooms', 'wine', 'stock', 'pasta'],
            snack: ['nuts', 'fruits', 'yogurt', 'crackers', 'cheese', 'hummus', 'vegetables', 'chocolate', 'honey', 'granola'],
            dessert: ['flour', 'sugar', 'eggs', 'butter', 'vanilla extract', 'chocolate', 'cream', 'milk', 'baking powder', 'cocoa powder', 'berries', 'nuts']
        };
    }

    initSubstitutions() {
        return {
            'butter': ['margarine', 'coconut oil', 'vegetable oil', 'applesauce'],
            'milk': ['almond milk', 'soy milk', 'coconut milk', 'oat milk'],
            'eggs': ['flax eggs', 'chia eggs', 'applesauce', 'mashed banana'],
            'flour': ['almond flour', 'coconut flour', 'oat flour', 'rice flour'],
            'sugar': ['honey', 'maple syrup', 'stevia', 'coconut sugar'],
            'cream': ['coconut cream', 'cashew cream', 'greek yogurt'],
            'cheese': ['nutritional yeast', 'cashew cheese', 'tofu'],
            'chicken': ['tofu', 'tempeh', 'mushrooms', 'jackfruit'],
            'beef': ['lentils', 'mushrooms', 'black beans', 'tempeh'],
            'fish': ['tofu', 'tempeh', 'mushrooms'],
            'yogurt': ['coconut yogurt', 'cashew yogurt', 'soy yogurt'],
            'bread': ['lettuce wraps', 'cauliflower bread', 'sweet potato slices'],
            'pasta': ['zucchini noodles', 'shirataki noodles', 'spaghetti squash'],
            'rice': ['cauliflower rice', 'quinoa', 'bulgur wheat']
        };
    }

    initRecipeTemplates() {
        return {
            pasta: {
                name: 'Simple Pasta',
                category: 'lunch',
                baseIngredients: ['pasta', 'olive oil', 'garlic'],
                instructions: '1. Boil pasta according to package directions\n2. Heat olive oil in a pan\n3. Add minced garlic and cook for 1 minute\n4. Toss cooked pasta with the oil and garlic\n5. Season with salt and pepper\n6. Serve hot',
                cookTime: 20,
                servings: 4
            },
            salad: {
                name: 'Fresh Salad',
                category: 'lunch',
                baseIngredients: ['lettuce', 'tomatoes', 'cucumber'],
                instructions: '1. Wash and chop all vegetables\n2. Mix vegetables in a large bowl\n3. Add dressing of choice\n4. Toss well and serve immediately',
                cookTime: 10,
                servings: 2
            },
            stirfry: {
                name: 'Vegetable Stir Fry',
                category: 'dinner',
                baseIngredients: ['vegetables', 'oil', 'garlic', 'soy sauce'],
                instructions: '1. Heat oil in a wok or large pan\n2. Add garlic and cook for 30 seconds\n3. Add vegetables and stir fry for 5-7 minutes\n4. Add soy sauce and toss\n5. Serve over rice',
                cookTime: 15,
                servings: 3
            },
            soup: {
                name: 'Simple Soup',
                category: 'lunch',
                baseIngredients: ['vegetables', 'stock', 'onion'],
                instructions: '1. Chop all vegetables\n2. Sauté onion until translucent\n3. Add other vegetables and cook for 5 minutes\n4. Add stock and bring to boil\n5. Simmer for 20 minutes\n6. Season and serve hot',
                cookTime: 35,
                servings: 4
            },
            omelet: {
                name: 'Vegetable Omelet',
                category: 'breakfast',
                baseIngredients: ['eggs', 'milk', 'vegetables'],
                instructions: '1. Beat eggs with milk\n2. Heat pan with a little oil\n3. Pour in egg mixture\n4. Add vegetables to one half\n5. Fold omelet in half\n6. Cook until set and serve',
                cookTime: 10,
                servings: 1
            },
            smoothie: {
                name: 'Fruit Smoothie',
                category: 'breakfast',
                baseIngredients: ['fruits', 'milk', 'honey'],
                instructions: '1. Add all ingredients to blender\n2. Blend until smooth\n3. Add ice if desired\n4. Blend again briefly\n5. Pour into glass and serve',
                cookTime: 5,
                servings: 1
            }
        };
    }

    initChatResponses() {
        return {
            'help': 'I can help you with cooking tips, ingredient substitutions, timing advice, and answer questions about your recipe!',
            'time': 'Check the timer above for your current cooking step. I can help you set reminders for different cooking stages.',
            'temperature': 'For most recipes: Low heat (200-250°F), Medium (300-350°F), High (400°F+). What are you cooking?',
            'substitute': 'I can suggest ingredient substitutions! What ingredient do you need to replace?',
            'done': 'Great question! Food is usually done when it reaches the right internal temperature or texture. What are you checking?',
            'seasoning': 'Taste as you go! Start with small amounts and add more. Salt enhances flavors, herbs add freshness.',
            'timing': 'Cooking times can vary based on your equipment and ingredients. Use visual and texture cues as your guide!',
            'default': 'I\'m here to help with your cooking! Ask me about ingredients, techniques, timing, or any cooking questions.'
        };
    }

    init() {
        this.bindEvents();
        this.displayRecipes();
        this.displayPantryItems();
        this.setDefaultExpiryDate();
    }

    setDefaultExpiryDate() {
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        document.getElementById('pantryExpiry').value = nextWeek.toISOString().split('T')[0];
    }

    saveRecipes() {
        localStorage.setItem('recipes', JSON.stringify(this.recipes));
    }

    savePantryItems() {
        localStorage.setItem('pantryItems', JSON.stringify(this.pantryItems));
    }

    saveShoppingList() {
        localStorage.setItem('shoppingList', JSON.stringify(this.shoppingList));
    }

    bindEvents() {
        // Recipe events
        document.getElementById('recipeForm').addEventListener('submit', (e) => this.saveRecipe(e));
        document.getElementById('cancelBtn').addEventListener('click', () => this.cancelEdit());
        document.getElementById('generateIngredients').addEventListener('click', () => this.generateIngredients());
        document.getElementById('generateRecipe').addEventListener('click', () => this.generateRecipeFromIngredients());
        document.getElementById('searchInput').addEventListener('input', (e) => this.filterRecipes());
        document.getElementById('categoryFilter').addEventListener('change', () => this.filterRecipes());
        
        // Modal events
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        document.querySelector('.close-sub').addEventListener('click', () => this.closeSubstitutionModal());
        document.querySelector('.close-gen').addEventListener('click', () => this.closeGeneratedRecipeModal());
        document.getElementById('useGeneratedRecipe').addEventListener('click', () => this.useGeneratedRecipe());
        document.getElementById('regenerateRecipe').addEventListener('click', () => this.generateRecipeFromIngredients());
        document.getElementById('addToPantry').addEventListener('click', () => this.addToPantry());
        document.getElementById('usePantryIngredients').addEventListener('click', () => this.findPantryRecipes());
        document.getElementById('generateShoppingList').addEventListener('click', () => this.generateShoppingList());
        document.querySelector('.close-pantry').addEventListener('click', () => this.closePantryRecipesModal());
        document.querySelector('.close-shopping').addEventListener('click', () => this.closeShoppingListModal());
        document.getElementById('clearShoppingList').addEventListener('click', () => this.clearShoppingList());
        document.getElementById('exportShoppingList').addEventListener('click', () => this.exportShoppingList());
        document.querySelector('.close-cooking').addEventListener('click', () => this.closeCookingAssistant());
        document.getElementById('nextStep').addEventListener('click', () => this.nextCookingStep());
        document.getElementById('prevStep').addEventListener('click', () => this.prevCookingStep());
        document.getElementById('finishCooking').addEventListener('click', () => this.finishCooking());
        document.getElementById('startTimer').addEventListener('click', () => this.startTimer());
        document.getElementById('pauseTimer').addEventListener('click', () => this.pauseTimer());
        document.getElementById('resetTimer').addEventListener('click', () => this.resetTimer());
        document.getElementById('sendMessage').addEventListener('click', () => this.sendChatMessage());
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendChatMessage();
        });
        
        // Widget chat events
        document.getElementById('chatToggle').addEventListener('click', () => this.toggleChatWidget());
        document.getElementById('closeChatWidget').addEventListener('click', () => this.closeChatWidget());
        document.getElementById('widgetSendMessage').addEventListener('click', () => this.sendWidgetChatMessage());
        document.getElementById('widgetChatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendWidgetChatMessage();
        });
        
        // Review events
        document.querySelector('.close-review').addEventListener('click', () => this.closeReviewModal());
        document.getElementById('submitReview').addEventListener('click', () => this.submitReview());
        document.getElementById('cancelReview').addEventListener('click', () => this.closeReviewModal());
        document.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', (e) => this.setRating(parseInt(e.target.dataset.rating)));
            star.addEventListener('mouseover', (e) => this.highlightStars(parseInt(e.target.dataset.rating)));
        });
        document.querySelector('.star-rating').addEventListener('mouseleave', () => this.highlightStars(this.selectedRating));
        document.getElementById('confirmDelete').addEventListener('click', () => this.confirmDelete());
        document.getElementById('cancelDelete').addEventListener('click', () => this.closeConfirmModal());
        
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('recipeModal')) {
                this.closeModal();
            }
            if (e.target === document.getElementById('confirmModal')) {
                this.closeConfirmModal();
            }
            if (e.target === document.getElementById('substitutionModal')) {
                this.closeSubstitutionModal();
            }
            if (e.target === document.getElementById('generatedRecipeModal')) {
                this.closeGeneratedRecipeModal();
            }
            if (e.target === document.getElementById('pantryRecipesModal')) {
                this.closePantryRecipesModal();
            }
            if (e.target === document.getElementById('cookingAssistantModal')) {
                this.closeCookingAssistant();
            }
            if (e.target === document.getElementById('shoppingListModal')) {
                this.closeShoppingListModal();
            }
            if (e.target === document.getElementById('reviewModal')) {
                this.closeReviewModal();
            }
        });
    }

    saveRecipe(e) {
        e.preventDefault();
        
        const recipe = {
            id: this.editingId || Date.now(),
            name: document.getElementById('recipeName').value,
            category: document.getElementById('category').value,
            ingredients: document.getElementById('ingredients').value.split('\n').filter(i => i.trim()),
            instructions: document.getElementById('instructions').value,
            cookTime: parseInt(document.getElementById('cookTime').value),
            servings: parseInt(document.getElementById('servings').value),
            dateAdded: this.editingId ? this.recipes.find(r => r.id === this.editingId).dateAdded : new Date().toLocaleDateString(),
            lastModified: new Date().toLocaleDateString(),
            rating: this.editingId ? this.recipes.find(r => r.id === this.editingId).rating || 0 : 0,
            reviews: this.editingId ? this.recipes.find(r => r.id === this.editingId).reviews || [] : []
        };

        if (this.editingId) {
            const index = this.recipes.findIndex(r => r.id === this.editingId);
            this.recipes[index] = recipe;
            this.editingId = null;
            this.resetForm();
        } else {
            this.recipes.push(recipe);
        }
        
        this.saveRecipes();
        this.displayRecipes();
        document.getElementById('recipeForm').reset();
    }

    editRecipe(id) {
        const recipe = this.recipes.find(r => r.id === id);
        if (!recipe) return;
        
        this.editingId = id;
        document.getElementById('editId').value = id;
        document.getElementById('recipeName').value = recipe.name;
        document.getElementById('category').value = recipe.category;
        document.getElementById('ingredients').value = recipe.ingredients.join('\n');
        document.getElementById('instructions').value = recipe.instructions;
        document.getElementById('cookTime').value = recipe.cookTime;
        document.getElementById('servings').value = recipe.servings;
        
        document.getElementById('formTitle').textContent = 'Edit Recipe';
        document.getElementById('submitBtn').textContent = 'Update Recipe';
        document.getElementById('cancelBtn').style.display = 'block';
        
        document.querySelector('.add-recipe').scrollIntoView({ behavior: 'smooth' });
    }

    cancelEdit() {
        this.editingId = null;
        this.resetForm();
        document.getElementById('recipeForm').reset();
    }

    resetForm() {
        document.getElementById('formTitle').textContent = 'Add New Recipe';
        document.getElementById('submitBtn').textContent = 'Add Recipe';
        document.getElementById('cancelBtn').style.display = 'none';
    }

    deleteRecipe(id) {
        this.deleteId = id;
        document.getElementById('confirmModal').style.display = 'block';
    }

    confirmDelete() {
        this.recipes = this.recipes.filter(recipe => recipe.id !== this.deleteId);
        this.saveRecipes();
        this.displayRecipes();
        this.closeConfirmModal();
    }

    closeConfirmModal() {
        document.getElementById('confirmModal').style.display = 'none';
        this.deleteId = null;
    }

    filterRecipes() {
        const searchQuery = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        
        let filtered = this.recipes.filter(recipe => {
            const matchesSearch = !searchQuery || 
                recipe.name.toLowerCase().includes(searchQuery) ||
                recipe.ingredients.some(ing => ing.toLowerCase().includes(searchQuery)) ||
                recipe.instructions.toLowerCase().includes(searchQuery);
            
            const matchesCategory = !categoryFilter || recipe.category === categoryFilter;
            
            return matchesSearch && matchesCategory;
        });
        
        this.displayRecipes(filtered);
    }

    displayRecipes(recipesToShow = this.recipes) {
        const container = document.getElementById('recipesList');
        
        if (recipesToShow.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #718096;">No recipes found. Add your first recipe above!</p>';
            return;
        }

        container.innerHTML = recipesToShow.map((recipe, index) => `
            <div class="recipe-card" onclick="recipeManager.viewRecipe(${recipe.id})" style="animation-delay: ${index * 0.1}s">
                <h3>${recipe.name}</h3>
                <div class="recipe-category">${recipe.category}</div>
                <div class="recipe-rating">
                    <div class="recipe-stars">${this.generateStarDisplay(recipe.rating || 0)}</div>
                    <div class="recipe-rating-text">(${recipe.reviews ? recipe.reviews.length : 0} reviews)</div>
                </div>
                <div class="recipe-meta">
                    Cook Time: ${recipe.cookTime} min | Servings: ${recipe.servings} | Added: ${recipe.dateAdded}
                </div>
                <div class="recipe-preview">
                    ${recipe.ingredients.slice(0, 3).join(', ')}${recipe.ingredients.length > 3 ? '...' : ''}
                </div>
                <div class="recipe-actions">
                    <button class="edit-btn" onclick="event.stopPropagation(); recipeManager.editRecipe(${recipe.id})">Edit</button>
                    <button class="delete-btn" onclick="event.stopPropagation(); recipeManager.deleteRecipe(${recipe.id})">Delete</button>
                    <button class="edit-btn" onclick="event.stopPropagation(); recipeManager.showSubstitutions(${recipe.id})">Substitutions</button>
                    <button class="cook-btn" onclick="event.stopPropagation(); recipeManager.startCooking(${recipe.id})">Start Cooking</button>
                    <button class="edit-btn" onclick="event.stopPropagation(); recipeManager.addToShoppingList(${recipe.id})">Add to Shopping List</button>
                    <button class="rate-btn" onclick="event.stopPropagation(); recipeManager.openReviewModal(${recipe.id})">Rate & Review</button>
                </div>
            </div>
        `).join('');
        
        // Add staggered animation to new cards
        setTimeout(() => {
            document.querySelectorAll('.recipe-card').forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
            });
        }, 10);
    }

    viewRecipe(id) {
        const recipe = this.recipes.find(r => r.id === id);
        if (!recipe) return;

        const modal = document.getElementById('recipeModal');
        const modalBody = document.getElementById('modalBody');
        
        modalBody.innerHTML = `
            <h3>${recipe.name}</h3>
            <div class="recipe-category">${recipe.category}</div>
            <div class="modal-section">
                <h4>Details</h4>
                <p>Cook Time: ${recipe.cookTime} minutes | Servings: ${recipe.servings}</p>
                <p>Added: ${recipe.dateAdded}${recipe.lastModified ? ` | Last Modified: ${recipe.lastModified}` : ''}</p>
                <div class="recipe-rating">
                    <div class="recipe-stars">${this.generateStarDisplay(recipe.rating || 0)}</div>
                    <div class="recipe-rating-text">(${recipe.reviews ? recipe.reviews.length : 0} reviews)</div>
                </div>
            </div>
            <div class="modal-section">
                <h4>Ingredients</h4>
                <ul>
                    ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
                </ul>
            </div>
            <div class="modal-section">
                <h4>Instructions</h4>
                <p>${recipe.instructions.replace(/\n/g, '<br>')}</p>
            </div>
        `;
        
        modal.style.display = 'block';
        
        // Trigger animation
        setTimeout(() => {
            modal.querySelector('.modal-content').style.animation = 'modalSlideIn 0.4s ease-out forwards';
        }, 10);
    }

    generateIngredients() {
        const recipeName = document.getElementById('recipeName').value.toLowerCase();
        const category = document.getElementById('category').value;
        
        if (!category) {
            alert('Please select a category first!');
            return;
        }
        
        let suggestedIngredients = [...this.ingredientDatabase[category]];
        
        // Add specific ingredients based on recipe name
        if (recipeName.includes('chocolate')) suggestedIngredients.push('chocolate chips', 'cocoa powder');
        if (recipeName.includes('pasta')) suggestedIngredients.push('pasta', 'parmesan cheese', 'tomato sauce');
        if (recipeName.includes('salad')) suggestedIngredients.push('lettuce', 'tomatoes', 'cucumber', 'dressing');
        if (recipeName.includes('soup')) suggestedIngredients.push('stock', 'vegetables', 'herbs');
        if (recipeName.includes('cake')) suggestedIngredients.push('flour', 'sugar', 'eggs', 'baking powder');
        if (recipeName.includes('pizza')) suggestedIngredients.push('pizza dough', 'tomato sauce', 'mozzarella cheese');
        if (recipeName.includes('sandwich')) suggestedIngredients.push('bread', 'lettuce', 'tomatoes');
        
        // Remove duplicates and take first 8-10 ingredients
        const uniqueIngredients = [...new Set(suggestedIngredients)].slice(0, 10);
        
        document.getElementById('ingredients').value = uniqueIngredients.join('\n');
    }

    showSubstitutions(id) {
        const recipe = this.recipes.find(r => r.id === id);
        if (!recipe) return;
        
        const modal = document.getElementById('substitutionModal');
        const modalBody = document.getElementById('substitutionBody');
        
        let substitutionHtml = '';
        
        recipe.ingredients.forEach(ingredient => {
            const cleanIngredient = ingredient.toLowerCase().trim();
            let foundSubs = [];
            
            // Find substitutions for this ingredient
            Object.keys(this.substitutions).forEach(key => {
                if (cleanIngredient.includes(key)) {
                    foundSubs = this.substitutions[key];
                }
            });
            
            if (foundSubs.length > 0) {
                substitutionHtml += `
                    <div class="substitution-item">
                        <h4>${ingredient}</h4>
                        <div class="substitution-list">
                            Can be substituted with: ${foundSubs.join(', ')}
                        </div>
                    </div>
                `;
            }
        });
        
        if (substitutionHtml === '') {
            substitutionHtml = '<p style="text-align: center; color: #718096;">No common substitutions found for the ingredients in this recipe.</p>';
        }
        
        modalBody.innerHTML = substitutionHtml;
        modal.style.display = 'block';
    }

    closeSubstitutionModal() {
        document.getElementById('substitutionModal').style.display = 'none';
    }

    generateRecipeFromIngredients() {
        const availableIngredients = document.getElementById('availableIngredients').value
            .split('\n')
            .map(ing => ing.trim().toLowerCase())
            .filter(ing => ing.length > 0);
        
        if (availableIngredients.length < 2) {
            alert('Please enter at least 2 ingredients!');
            return;
        }
        
        // Find best matching recipe template
        let bestMatch = null;
        let maxMatches = 0;
        
        Object.keys(this.recipeTemplates).forEach(key => {
            const template = this.recipeTemplates[key];
            let matches = 0;
            
            template.baseIngredients.forEach(baseIng => {
                if (availableIngredients.some(userIng => 
                    userIng.includes(baseIng.toLowerCase()) || baseIng.toLowerCase().includes(userIng)
                )) {
                    matches++;
                }
            });
            
            if (matches > maxMatches) {
                maxMatches = matches;
                bestMatch = { key, template, matches };
            }
        });
        
        // Generate recipe based on best match or create generic recipe
        let generatedRecipe;
        
        if (bestMatch && bestMatch.matches >= 2) {
            generatedRecipe = {
                name: this.generateRecipeName(availableIngredients, bestMatch.key),
                category: bestMatch.template.category,
                ingredients: this.combineIngredients(availableIngredients, bestMatch.template.baseIngredients),
                instructions: this.adaptInstructions(bestMatch.template.instructions, availableIngredients),
                cookTime: bestMatch.template.cookTime,
                servings: bestMatch.template.servings
            };
        } else {
            generatedRecipe = this.createGenericRecipe(availableIngredients);
        }
        
        this.currentGeneratedRecipe = generatedRecipe;
        this.showGeneratedRecipe(generatedRecipe);
    }

    generateRecipeName(ingredients, recipeType) {
        const mainIngredient = ingredients[0];
        const typeNames = {
            pasta: 'Pasta',
            salad: 'Salad',
            stirfry: 'Stir Fry',
            soup: 'Soup',
            omelet: 'Omelet',
            smoothie: 'Smoothie'
        };
        
        return `${mainIngredient.charAt(0).toUpperCase() + mainIngredient.slice(1)} ${typeNames[recipeType] || 'Recipe'}`;
    }

    combineIngredients(userIngredients, baseIngredients) {
        const combined = [...userIngredients];
        
        baseIngredients.forEach(base => {
            if (!userIngredients.some(user => 
                user.includes(base.toLowerCase()) || base.toLowerCase().includes(user)
            )) {
                combined.push(base);
            }
        });
        
        // Add common seasonings
        if (!combined.some(ing => ing.includes('salt'))) combined.push('salt');
        if (!combined.some(ing => ing.includes('pepper'))) combined.push('pepper');
        
        return combined;
    }

    adaptInstructions(baseInstructions, ingredients) {
        let instructions = baseInstructions;
        
        // Add specific ingredient mentions
        const mainIngredient = ingredients[0];
        instructions = instructions.replace(/vegetables/gi, ingredients.filter(ing => 
            !['salt', 'pepper', 'oil', 'water'].includes(ing)
        ).join(', '));
        
        return instructions;
    }

    createGenericRecipe(ingredients) {
        const category = this.guessCategory(ingredients);
        
        return {
            name: `${ingredients[0].charAt(0).toUpperCase() + ingredients[0].slice(1)} Recipe`,
            category: category,
            ingredients: [...ingredients, 'salt', 'pepper', 'oil'],
            instructions: `1. Prepare all ingredients by washing and chopping as needed\n2. Heat oil in a pan over medium heat\n3. Add ${ingredients.join(', ')} to the pan\n4. Cook for 10-15 minutes, stirring occasionally\n5. Season with salt and pepper to taste\n6. Serve hot and enjoy!`,
            cookTime: 20,
            servings: 2
        };
    }

    guessCategory(ingredients) {
        const breakfastItems = ['eggs', 'milk', 'oats', 'banana', 'berries'];
        const dessertItems = ['chocolate', 'sugar', 'cream', 'vanilla'];
        
        if (ingredients.some(ing => breakfastItems.includes(ing))) return 'breakfast';
        if (ingredients.some(ing => dessertItems.includes(ing))) return 'dessert';
        
        return 'lunch';
    }

    showGeneratedRecipe(recipe) {
        const modal = document.getElementById('generatedRecipeModal');
        const modalBody = document.getElementById('generatedRecipeBody');
        
        modalBody.innerHTML = `
            <div class="generated-recipe">
                <h4>${recipe.name}</h4>
                <div class="recipe-category">${recipe.category}</div>
                <div class="modal-section">
                    <h4>Details</h4>
                    <p>Cook Time: ${recipe.cookTime} minutes | Servings: ${recipe.servings}</p>
                </div>
                <div class="modal-section">
                    <h4>Ingredients</h4>
                    <ul>
                        ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
                    </ul>
                </div>
                <div class="modal-section">
                    <h4>Instructions</h4>
                    <p>${recipe.instructions.replace(/\n/g, '<br>')}</p>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    useGeneratedRecipe() {
        if (!this.currentGeneratedRecipe) return;
        
        const recipe = this.currentGeneratedRecipe;
        
        // Fill the form with generated recipe
        document.getElementById('recipeName').value = recipe.name;
        document.getElementById('category').value = recipe.category;
        document.getElementById('ingredients').value = recipe.ingredients.join('\n');
        document.getElementById('instructions').value = recipe.instructions;
        document.getElementById('cookTime').value = recipe.cookTime;
        document.getElementById('servings').value = recipe.servings;
        
        this.closeGeneratedRecipeModal();
        
        // Scroll to form
        document.querySelector('.add-recipe').scrollIntoView({ behavior: 'smooth' });
    }

    closeGeneratedRecipeModal() {
        document.getElementById('generatedRecipeModal').style.display = 'none';
        this.currentGeneratedRecipe = null;
    }

    addToPantry() {
        const name = document.getElementById('pantryItemName').value.trim();
        const quantity = parseInt(document.getElementById('pantryQuantity').value);
        const expiry = document.getElementById('pantryExpiry').value;
        
        if (!name) {
            alert('Please enter an ingredient name!');
            return;
        }
        
        const pantryItem = {
            id: Date.now(),
            name: name.toLowerCase(),
            quantity: quantity,
            expiry: expiry,
            dateAdded: new Date().toLocaleDateString()
        };
        
        this.pantryItems.push(pantryItem);
        this.savePantryItems();
        this.displayPantryItems();
        
        // Clear form
        document.getElementById('pantryItemName').value = '';
        document.getElementById('pantryQuantity').value = '1';
        this.setDefaultExpiryDate();
    }

    removePantryItem(id) {
        this.pantryItems = this.pantryItems.filter(item => item.id !== id);
        this.savePantryItems();
        this.displayPantryItems();
    }

    displayPantryItems() {
        const container = document.getElementById('pantryList');
        
        if (this.pantryItems.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.8);">No items in pantry. Add ingredients above!</p>';
            return;
        }
        
        const today = new Date();
        
        container.innerHTML = this.pantryItems.map(item => {
            const expiryDate = new Date(item.expiry);
            const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
            
            let statusClass = '';
            let statusText = '';
            
            if (daysUntilExpiry < 0) {
                statusClass = 'expired';
                statusText = 'Expired';
            } else if (daysUntilExpiry <= 3) {
                statusClass = 'expiring';
                statusText = `Expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}`;
            } else {
                statusText = `Expires in ${daysUntilExpiry} days`;
            }
            
            return `
                <div class="pantry-item ${statusClass}">
                    <div class="pantry-item-name">${item.name}</div>
                    <div class="pantry-item-details">
                        Qty: ${item.quantity} | ${statusText}
                    </div>
                    <div class="pantry-item-actions">
                        <button class="pantry-remove" onclick="recipeManager.removePantryItem(${item.id})">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    findPantryRecipes() {
        if (this.pantryItems.length === 0) {
            alert('Your pantry is empty! Add some ingredients first.');
            return;
        }
        
        const availableIngredients = this.pantryItems.map(item => item.name);
        const possibleRecipes = [];
        
        this.recipes.forEach(recipe => {
            const recipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase());
            const matchingIngredients = recipeIngredients.filter(ing => 
                availableIngredients.some(available => 
                    ing.includes(available) || available.includes(ing)
                )
            );
            
            const missingIngredients = recipeIngredients.filter(ing => 
                !availableIngredients.some(available => 
                    ing.includes(available) || available.includes(ing)
                )
            );
            
            if (matchingIngredients.length > 0) {
                possibleRecipes.push({
                    recipe: recipe,
                    matchingCount: matchingIngredients.length,
                    totalIngredients: recipeIngredients.length,
                    missingIngredients: missingIngredients,
                    canMake: missingIngredients.length === 0
                });
            }
        });
        
        // Sort by recipes you can make first, then by matching ingredient count
        possibleRecipes.sort((a, b) => {
            if (a.canMake && !b.canMake) return -1;
            if (!a.canMake && b.canMake) return 1;
            return b.matchingCount - a.matchingCount;
        });
        
        this.showPantryRecipes(possibleRecipes);
    }

    showPantryRecipes(possibleRecipes) {
        const modal = document.getElementById('pantryRecipesModal');
        const modalBody = document.getElementById('pantryRecipesBody');
        
        if (possibleRecipes.length === 0) {
            modalBody.innerHTML = '<p style="text-align: center; color: #718096;">No recipes found with your current pantry ingredients. Try adding more ingredients!</p>';
        } else {
            modalBody.innerHTML = possibleRecipes.map(item => {
                const recipe = item.recipe;
                const percentage = Math.round((item.matchingCount / item.totalIngredients) * 100);
                
                return `
                    <div class="pantry-recipe-card" onclick="recipeManager.viewRecipe(${recipe.id})">
                        <h4>${recipe.name} ${item.canMake ? '✅' : ''}</h4>
                        <div class="recipe-category">${recipe.category}</div>
                        <div style="margin: 8px 0; color: #4a5568;">
                            ${item.matchingCount}/${item.totalIngredients} ingredients available (${percentage}%)
                        </div>
                        ${item.missingIngredients.length > 0 ? 
                            `<div class="missing-ingredients">Missing: ${item.missingIngredients.slice(0, 3).join(', ')}${item.missingIngredients.length > 3 ? '...' : ''}</div>` 
                            : '<div style="color: #38a169; font-weight: bold;">You can make this recipe!</div>'
                        }
                    </div>
                `;
            }).join('');
        }
        
        modal.style.display = 'block';
    }

    closePantryRecipesModal() {
        document.getElementById('pantryRecipesModal').style.display = 'none';
    }

    startCooking(id) {
        const recipe = this.recipes.find(r => r.id === id);
        if (!recipe) return;
        
        this.cookingSession = {
            recipe: recipe,
            currentStep: 0,
            steps: this.parseInstructions(recipe.instructions),
            startTime: new Date()
        };
        
        this.showCookingAssistant();
        this.displayCurrentStep();
        this.addChatMessage('bot', `Welcome! I'm here to help you cook ${recipe.name}. Let's start with step 1!`);
    }

    parseInstructions(instructions) {
        return instructions.split('\n')
            .map(step => step.trim())
            .filter(step => step.length > 0)
            .map((step, index) => ({
                number: index + 1,
                text: step.replace(/^\d+\.\s*/, ''),
                hasTimer: this.detectTimer(step)
            }));
    }

    detectTimer(step) {
        const timerKeywords = ['minutes', 'mins', 'seconds', 'hours', 'cook for', 'bake for', 'simmer for'];
        return timerKeywords.some(keyword => step.toLowerCase().includes(keyword));
    }

    showCookingAssistant() {
        document.getElementById('cookingAssistantModal').style.display = 'block';
        document.getElementById('cookingRecipeName').textContent = `Cooking: ${this.cookingSession.recipe.name}`;
        document.getElementById('chatMessages').innerHTML = '';
    }

    displayCurrentStep() {
        const session = this.cookingSession;
        const step = session.steps[session.currentStep];
        const progress = ((session.currentStep + 1) / session.steps.length) * 100;
        
        document.getElementById('cookingProgress').innerHTML = `<div class="progress-bar" style="width: ${progress}%"></div>`;
        
        document.getElementById('currentStep').innerHTML = `
            <div class="step-number">Step ${step.number} of ${session.steps.length}</div>
            <div class="step-text">${step.text}</div>
        `;
        
        // Show/hide timer section
        const timerSection = document.getElementById('timerSection');
        if (step.hasTimer) {
            timerSection.style.display = 'block';
            this.resetTimer();
        } else {
            timerSection.style.display = 'none';
        }
        
        // Update navigation buttons
        document.getElementById('prevStep').disabled = session.currentStep === 0;
        
        if (session.currentStep === session.steps.length - 1) {
            document.getElementById('nextStep').style.display = 'none';
            document.getElementById('finishCooking').style.display = 'block';
        } else {
            document.getElementById('nextStep').style.display = 'block';
            document.getElementById('finishCooking').style.display = 'none';
        }
    }

    nextCookingStep() {
        if (this.cookingSession.currentStep < this.cookingSession.steps.length - 1) {
            this.cookingSession.currentStep++;
            this.displayCurrentStep();
            
            const stepNum = this.cookingSession.currentStep + 1;
            this.addChatMessage('bot', `Great! Moving to step ${stepNum}. Let me know if you need any help!`);
        }
    }

    prevCookingStep() {
        if (this.cookingSession.currentStep > 0) {
            this.cookingSession.currentStep--;
            this.displayCurrentStep();
        }
    }

    finishCooking() {
        this.addChatMessage('bot', `Congratulations! You've finished cooking ${this.cookingSession.recipe.name}. Enjoy your meal! 🍽️`);
        setTimeout(() => {
            this.closeCookingAssistant();
        }, 2000);
    }

    startTimer() {
        if (!this.timer) {
            this.timer = { minutes: 0, seconds: 0, running: false };
        }
        
        this.timer.running = true;
        document.getElementById('startTimer').style.display = 'none';
        document.getElementById('pauseTimer').style.display = 'block';
        
        this.timerInterval = setInterval(() => {
            this.timer.seconds++;
            if (this.timer.seconds >= 60) {
                this.timer.minutes++;
                this.timer.seconds = 0;
            }
            this.updateTimerDisplay();
        }, 1000);
    }

    pauseTimer() {
        this.timer.running = false;
        clearInterval(this.timerInterval);
        document.getElementById('startTimer').style.display = 'block';
        document.getElementById('pauseTimer').style.display = 'none';
    }

    resetTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timer = { minutes: 0, seconds: 0, running: false };
        this.updateTimerDisplay();
        document.getElementById('startTimer').style.display = 'block';
        document.getElementById('pauseTimer').style.display = 'none';
    }

    updateTimerDisplay() {
        const mins = String(this.timer.minutes).padStart(2, '0');
        const secs = String(this.timer.seconds).padStart(2, '0');
        document.getElementById('timerDisplay').textContent = `${mins}:${secs}`;
    }

    sendChatMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addChatMessage('user', message);
        input.value = '';
        
        // Generate bot response
        setTimeout(() => {
            const response = this.generateChatResponse(message);
            this.addChatMessage('bot', response);
        }, 500);
    }

    addChatMessage(sender, message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}-message`;
        messageDiv.textContent = message;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateChatResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for specific keywords
        for (const [keyword, response] of Object.entries(this.chatResponses)) {
            if (lowerMessage.includes(keyword)) {
                return response;
            }
        }
        
        // Context-aware responses
        if (lowerMessage.includes('how long') || lowerMessage.includes('when')) {
            return 'Cooking times can vary! Use visual cues like color, texture, and aroma. I can help you set a timer if needed.';
        }
        
        if (lowerMessage.includes('next') || lowerMessage.includes('done')) {
            return 'When you\'re ready, click "Next Step" to continue. Take your time and cook at your own pace!';
        }
        
        if (lowerMessage.includes('ingredient')) {
            return 'Need ingredient help? I can suggest substitutions or explain preparation techniques. What ingredient are you asking about?';
        }
        
        return this.chatResponses.default;
    }

    closeCookingAssistant() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        document.getElementById('cookingAssistantModal').style.display = 'none';
        this.cookingSession = null;
        this.timer = null;
    }

    generateShoppingList() {
        if (this.recipes.length === 0) {
            alert('No recipes found! Add some recipes first.');
            return;
        }
        
        const pantryIngredients = this.pantryItems.map(item => item.name.toLowerCase());
        const missingIngredients = new Map();
        
        this.recipes.forEach(recipe => {
            recipe.ingredients.forEach(ingredient => {
                const cleanIngredient = ingredient.toLowerCase().trim();
                
                // Check if ingredient is not in pantry
                const isInPantry = pantryIngredients.some(pantryItem => 
                    cleanIngredient.includes(pantryItem) || pantryItem.includes(cleanIngredient)
                );
                
                if (!isInPantry) {
                    if (missingIngredients.has(cleanIngredient)) {
                        missingIngredients.get(cleanIngredient).recipes.push(recipe.name);
                    } else {
                        missingIngredients.set(cleanIngredient, {
                            ingredient: ingredient,
                            recipes: [recipe.name]
                        });
                    }
                }
            });
        });
        
        // Add to shopping list
        missingIngredients.forEach((data, ingredient) => {
            const existingItem = this.shoppingList.find(item => 
                item.ingredient.toLowerCase() === ingredient
            );
            
            if (!existingItem) {
                this.shoppingList.push({
                    id: Date.now() + Math.random(),
                    ingredient: data.ingredient,
                    recipes: data.recipes,
                    checked: false,
                    dateAdded: new Date().toLocaleDateString()
                });
            }
        });
        
        this.saveShoppingList();
        this.showShoppingList();
    }

    addToShoppingList(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        
        const pantryIngredients = this.pantryItems.map(item => item.name.toLowerCase());
        
        recipe.ingredients.forEach(ingredient => {
            const cleanIngredient = ingredient.toLowerCase().trim();
            
            // Check if ingredient is not in pantry and not already in shopping list
            const isInPantry = pantryIngredients.some(pantryItem => 
                cleanIngredient.includes(pantryItem) || pantryItem.includes(cleanIngredient)
            );
            
            const isInShoppingList = this.shoppingList.some(item => 
                item.ingredient.toLowerCase() === cleanIngredient
            );
            
            if (!isInPantry && !isInShoppingList) {
                this.shoppingList.push({
                    id: Date.now() + Math.random(),
                    ingredient: ingredient,
                    recipes: [recipe.name],
                    checked: false,
                    dateAdded: new Date().toLocaleDateString()
                });
            }
        });
        
        this.saveShoppingList();
        alert(`Ingredients from "${recipe.name}" added to shopping list!`);
    }

    showShoppingList() {
        const modal = document.getElementById('shoppingListModal');
        const modalBody = document.getElementById('shoppingListBody');
        
        if (this.shoppingList.length === 0) {
            modalBody.innerHTML = '<p style="text-align: center; color: #718096;">Your shopping list is empty. Generate a list or add ingredients from recipes!</p>';
        } else {
            const totalItems = this.shoppingList.length;
            const checkedItems = this.shoppingList.filter(item => item.checked).length;
            
            modalBody.innerHTML = `
                <div class="shopping-summary">
                    <h4>Shopping Progress</h4>
                    <p>${checkedItems}/${totalItems} items completed</p>
                </div>
                ${this.shoppingList.map(item => `
                    <div class="shopping-item ${item.checked ? 'checked' : ''}">
                        <div class="shopping-item-text">
                            ${item.ingredient}
                            <div class="shopping-item-recipe">For: ${item.recipes.join(', ')}</div>
                        </div>
                        <div class="shopping-item-actions">
                            <button class="check-btn" onclick="recipeManager.toggleShoppingItem(${item.id})">
                                ${item.checked ? 'Uncheck' : 'Check'}
                            </button>
                            <button class="remove-btn" onclick="recipeManager.removeShoppingItem(${item.id})">Remove</button>
                        </div>
                    </div>
                `).join('')}
            `;
        }
        
        modal.style.display = 'block';
    }

    toggleShoppingItem(id) {
        const item = this.shoppingList.find(item => item.id === id);
        if (item) {
            item.checked = !item.checked;
            this.saveShoppingList();
            this.showShoppingList();
        }
    }

    removeShoppingItem(id) {
        this.shoppingList = this.shoppingList.filter(item => item.id !== id);
        this.saveShoppingList();
        this.showShoppingList();
    }

    clearShoppingList() {
        if (confirm('Are you sure you want to clear the entire shopping list?')) {
            this.shoppingList = [];
            this.saveShoppingList();
            this.showShoppingList();
        }
    }

    exportShoppingList() {
        if (this.shoppingList.length === 0) {
            alert('Shopping list is empty!');
            return;
        }
        
        const uncheckedItems = this.shoppingList.filter(item => !item.checked);
        const listText = uncheckedItems.map(item => 
            `• ${item.ingredient} (for ${item.recipes.join(', ')})`
        ).join('\n');
        
        const fullText = `Shopping List - ${new Date().toLocaleDateString()}\n\n${listText}`;
        
        // Create downloadable text file
        const blob = new Blob([fullText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shopping-list-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    closeShoppingListModal() {
        document.getElementById('shoppingListModal').style.display = 'none';
    }

    toggleChatWidget() {
        const chatWindow = document.getElementById('chatWindow');
        if (chatWindow.style.display === 'none') {
            chatWindow.style.display = 'flex';
            // Add welcome message if first time opening
            const messages = document.getElementById('widgetChatMessages');
            if (messages.children.length === 0) {
                this.addWidgetChatMessage('bot', 'Hi! I\'m your Recipe AI Assistant. Ask me about cooking tips, ingredient substitutions, recipe suggestions, or any cooking questions!');
            }
        } else {
            chatWindow.style.display = 'none';
        }
    }

    closeChatWidget() {
        document.getElementById('chatWindow').style.display = 'none';
    }

    sendWidgetChatMessage() {
        const input = document.getElementById('widgetChatInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addWidgetChatMessage('user', message);
        input.value = '';
        
        // Generate bot response
        setTimeout(() => {
            const response = this.generateWidgetChatResponse(message);
            this.addWidgetChatMessage('bot', response);
        }, 500);
    }

    addWidgetChatMessage(sender, message) {
        const chatMessages = document.getElementById('widgetChatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `widget-chat-message widget-${sender}-message`;
        messageDiv.textContent = message;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    generateWidgetChatResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Recipe-specific responses
        if (lowerMessage.includes('recipe') && lowerMessage.includes('suggest')) {
            const categories = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert'];
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            return `I\'d suggest trying a ${randomCategory} recipe! Check your recipe collection or use the Recipe Generator to create something new with your available ingredients.`;
        }
        
        if (lowerMessage.includes('pantry') || lowerMessage.includes('ingredient')) {
            return 'You can manage your pantry above to track ingredients and expiration dates. I can also help you find recipes based on what you have available!';
        }
        
        if (lowerMessage.includes('shopping') || lowerMessage.includes('buy')) {
            return 'Use the Shopping List Generator to automatically create a list of ingredients you need based on your recipes and current pantry inventory!';
        }
        
        if (lowerMessage.includes('cook') || lowerMessage.includes('start')) {
            return 'Ready to cook? Click "Start Cooking" on any recipe card for step-by-step guidance with timers and cooking tips!';
        }
        
        // Use existing chat responses
        for (const [keyword, response] of Object.entries(this.chatResponses)) {
            if (lowerMessage.includes(keyword)) {
                return response;
            }
        }
        
        // Context-aware responses
        if (lowerMessage.includes('how') && lowerMessage.includes('use')) {
            return 'This recipe manager helps you organize recipes, manage your pantry, generate shopping lists, and get cooking assistance. What would you like to know more about?';
        }
        
        if (lowerMessage.includes('feature') || lowerMessage.includes('what can')) {
            return 'I can help with: recipe suggestions, ingredient substitutions, cooking tips, pantry management, shopping lists, and step-by-step cooking guidance!';
        }
        
        return 'I\'m here to help with all your cooking and recipe needs! Ask me about ingredients, cooking techniques, recipe suggestions, or how to use any features of this app.';
    }

    generateStarDisplay(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '';
        
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars += '★'; // filled star
            } else if (i === fullStars && hasHalfStar) {
                stars += '☆'; // half star (using empty star as approximation)
            } else {
                stars += '☆'; // empty star
            }
        }
        return stars;
    }

    openReviewModal(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;
        
        this.currentReviewRecipeId = recipeId;
        this.selectedRating = 0;
        
        document.getElementById('reviewRecipeName').textContent = `Rate & Review: ${recipe.name}`;
        document.getElementById('reviewText').value = '';
        
        this.highlightStars(0);
        this.displayExistingReviews(recipe.reviews || []);
        
        document.getElementById('reviewModal').style.display = 'block';
    }

    setRating(rating) {
        this.selectedRating = rating;
        this.highlightStars(rating);
    }

    highlightStars(rating) {
        document.querySelectorAll('.star').forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    submitReview() {
        if (this.selectedRating === 0) {
            alert('Please select a rating!');
            return;
        }
        
        const reviewText = document.getElementById('reviewText').value.trim();
        if (!reviewText) {
            alert('Please write a review!');
            return;
        }
        
        const recipe = this.recipes.find(r => r.id === this.currentReviewRecipeId);
        if (!recipe) return;
        
        // Initialize reviews array if it doesn't exist
        if (!recipe.reviews) recipe.reviews = [];
        
        // Add new review
        const newReview = {
            id: Date.now(),
            rating: this.selectedRating,
            text: reviewText,
            date: new Date().toLocaleDateString()
        };
        
        recipe.reviews.push(newReview);
        
        // Calculate average rating
        const totalRating = recipe.reviews.reduce((sum, review) => sum + review.rating, 0);
        recipe.rating = totalRating / recipe.reviews.length;
        
        this.saveRecipes();
        this.displayRecipes();
        this.displayExistingReviews(recipe.reviews);
        
        // Clear form
        document.getElementById('reviewText').value = '';
        this.selectedRating = 0;
        this.highlightStars(0);
        
        alert('Review submitted successfully!');
    }

    displayExistingReviews(reviews) {
        const container = document.getElementById('existingReviews');
        
        if (!reviews || reviews.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #718096;">No reviews yet. Be the first to review this recipe!</p>';
            return;
        }
        
        container.innerHTML = `
            <h4>Reviews (${reviews.length})</h4>
            ${reviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <div class="review-rating">${this.generateStarDisplay(review.rating)}</div>
                        <div class="review-date">${review.date}</div>
                    </div>
                    <div class="review-content">${review.text}</div>
                </div>
            `).join('')}
        `;
    }

    closeReviewModal() {
        document.getElementById('reviewModal').style.display = 'none';
        this.currentReviewRecipeId = null;
        this.selectedRating = 0;
    }

    closeModal() {
        const modal = document.getElementById('recipeModal');
        const modalContent = modal.querySelector('.modal-content');
        
        modalContent.style.animation = 'modalSlideOut 0.3s ease-in forwards';
        
        setTimeout(() => {
            modal.style.display = 'none';
            modalContent.style.animation = '';
        }, 300);
    }
}

const recipeManager = new RecipeManager();