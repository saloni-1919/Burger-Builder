// Write your code on this file. Please don't change the existing code
// unless absolutely needed.

//Initial price of the burger
var wholeWheatBun = 10;

//Ingredients of the burger along with the price
// Clue: the name is same as the textcontent of the button. Will be useful later on :)
var ingredients = {
  Patty: 80,
  Cheese: 10,
  Tomatoes: 20,
  Onions: 20,
  Lettuce: 20
};

//Current state of the ingredients in the burger
var state = {
  Patty: true,
  Cheese: true,
  Tomatoes: true,
  Onions: true,
  Lettuce: true
};

// This function renders the entire screen everytime the state changes accordingly
function renderAll() {
  renderPatty();
  renderCheese();
  renderTomatoes();
  renderOnions();
  renderLettuce();
  renderButtons();
  renderIngredientsBoard();
  renderPrice();
}

function renderPatty() {
  const p = document.querySelector("#patty");
  p.style.display = state.Patty ? "block" : "none";
}

function renderCheese() {
  //Trial 1 - Change the visibility of cheese based on state by manipulating the DOM
  const c = document.querySelector("#cheese");
  c.style.display = state.Cheese ? "block" : "none";
}

function renderTomatoes() {
  //Trial 1 - Change the visibility of Tomatoes based on state by manipulating the DOM
  const t = document.querySelector("#tomato");
  t.style.display = state.Tomatoes ? "block" : "none";
}

function renderOnions() {
  //Trial 1 - Change the visibility of Onions based on state by manipulating the DOM
  const o = document.querySelector("#onion");
  o.style.display = state.Onions ? "block" : "none";
}

function renderLettuce() {
  //Trial 1 - Change the visibility of Lettuce based on state by manipulating the DOM
  const l = document.querySelector("#lettuce");
  l.style.display = state.Lettuce ? "block" : "none";
}

document.querySelector(".btn-patty").onclick = function () {
  state.Patty = !state.Patty;
  renderAll();
};

// Trial 2 - Setup event listener for the cheese button
document.querySelector(".btn-cheese").onclick = function () {
  state.Cheese = !state.Cheese;
  renderAll();
};

// Trial 2 - Setup event listener for the tomatoes button
document.querySelector(".btn-tomatoes").onclick = function () {
  state.Tomatoes = !state.Tomatoes;
  renderAll();
};

// Trial 2 - Setup event listener for the onion button
document.querySelector(".btn-onions").onclick = function () {
  state.Onions = !state.Onions;
  renderAll();
};

// Trial 2 - Setup event listener for the lettuce button
document.querySelector(".btn-lettuce").onclick = function () {
  state.Lettuce = !state.Lettuce;
  renderAll();
};

//Challenge 1 - Add/Remove the class active to the buttons based on state

function renderButtons() {
  const bton= document.querySelectorAll('.btn');
  bton.forEach(bton => {
    const ingr = bton.textContent.trim();
    bton.classList.toggle('active', state[ingr]);
  });
}
//Challenge 2 - Render only the items selected in the ingredients board based on the state
function renderIngredientsBoard() {
  const items = document.querySelectorAll('.item');
  items.forEach(item => {
    const ingr= item.getAttribute('d');
    item.style.visibility = state[ingr] ? 'visible' : 'hidden';
  });
}

//Judgement 1
//In the p element having price-details as the class, display the calculated price based on ingredients
function renderPrice() {
  let total = wholeWheatBun;
  for (const ingr in ingredients) {
    if (state[ingr]) {
      total += ingredients[ingr];
    }
  }
  document.querySelector(".price-details").innerText = "INR " + total;
}
renderAll();
