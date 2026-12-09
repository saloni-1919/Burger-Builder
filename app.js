
const $ = id => document.getElementById(id);

const ingredients = [
    { id: 'brioche', name: 'Brioche Bun', category: 'bun', price: 40 },
    { id: 'sesame', name: 'Sesame Bun', category: 'bun', price: 35 },
    { id: 'wheat', name: 'Whole Wheat Bun', category: 'bun', price: 45 },

    { id: 'veggie', name: 'Grilled Veggie Patty', category: 'patty', price: 65 },
    { id: 'paneer', name: 'Grilled Paneer', category: 'patty', price: 85 },
    { id: 'chicken', name: 'Smoky Chicken Patty', category: 'patty', price: 95, nonveg: true },

    { id: 'cheddar', name: 'Cheddar Cheese', category: 'cheese', price: 25 },
    { id: 'mozzarella', name: 'Mozzarella Cheese', category: 'cheese', price: 30 },

    { id: 'lettuce', name: 'Fresh Lettuce', category: 'vegetables', price: 10 },
    { id: 'tomato', name: 'Sliced Tomatoes', category: 'vegetables', price: 15 },
    { id: 'onion', name: 'Red Onion', category: 'vegetables', price: 10 },
    { id: 'pickles', name: 'Crunchy Pickles', category: 'vegetables', price: 15 },

    { id: 'mayo', name: 'Creamy Mayo', category: 'sauces', price: 15 },
    { id: 'ketchup', name: 'Tomato Ketchup', category: 'sauces', price: 10 },
    { id: 'bbq', name: 'Smoky BBQ Sauce', category: 'sauces', price: 20 }
];

const catalog = Object.fromEntries(
    ingredients.map(item => [item.id, item])
);

const presets = {
    classic: {
        name: 'Classic Veggie',
        layers: {
            sesame: 1,
            veggie: 1,
            cheddar: 1,
            lettuce: 1,
            tomato: 1,
            ketchup: 1
        }
    },

    cheesy: {
        name: 'Cheese Lover',
        layers: {
            brioche: 1,
            paneer: 1,
            cheddar: 2,
            mozzarella: 2,
            lettuce: 1,
            mayo: 1
        }
    },

    smoky: {
        name: 'Smoky Chicken',
        layers: {
            sesame: 1,
            chicken: 1,
            cheddar: 1,
            lettuce: 1,
            onion: 1,
            bbq: 1
        }
    }
};

const money = amount => `₹${amount.toLocaleString('en-IN')}`;

const node = (tag, className, text) => {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
};

function button(text, className, action) {
    const element = node('button', className, text);

    element.type = 'button';
    element.onclick = action;

    return element;
}

let selected = { ...presets.classic.layers };
let burgerName = presets.classic.name;
let category = 'bun';
let editing = null;
let cart = [];
let toastTimer;

function notify(message) {
    $('toast').textContent = message;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $('toast').textContent = '';
    }, 2500);
}

function price(layers = selected) {
    return Object.entries(layers).reduce(
        (total, [id, quantity]) =>
            total + catalog[id].price * quantity,
        0
    );
}

function describe(layers) {
    return Object.entries(layers)
        .filter(([, quantity]) => quantity > 0)
        .map(([id, quantity]) =>
            `${catalog[id].name}${quantity > 1 ? ` ×${quantity}` : ''}`
        )
        .join(' · ');
}

function bunColor(id) {
    return {
        brioche: '#e5a546',
        sesame: '#d99742',
        wheat: '#ad7744'
    }[id] || '#e5a546';
}

function topBun(id) {
    const color = bunColor(id);

    const seeds = id === 'sesame'
        ? [
            [40, 48], [65, 28], [90, 20],
            [120, 24], [150, 33], [165, 50],
            [82, 46], [124, 51], [110, 32]
        ].map(([x, y], index) =>
            `<ellipse cx="${x}" cy="${y}" rx="4"
                ry="1.6" fill="#fff1c6"
                transform="rotate(${index % 2 ? 30 : -30} ${x} ${y})"/>`
        ).join('')
        : '';

    return `
        <path d="M3 65Q4 0 105 0Q206 0 207 65
                 Q105 79 3 65Z"
              fill="${color}" stroke="#a9672b" stroke-width="1.5"/>

        <path d="M14 53Q28 10 99 7"
              stroke="#fff3cc" stroke-width="6"
              opacity=".25" fill="none" stroke-linecap="round"/>

        <path d="M7 62Q105 76 203 62"
              fill="none" stroke="#ab672d" stroke-width="3"/>

        ${seeds}
    `;
}

function bottomBun(id) {
    return `
        <path d="M3 0Q105 -7 207 0L203 21
                 Q105 42 7 21Z"
              fill="${bunColor(id)}" stroke="#a9672b" stroke-width="1.5"/>

        <path d="M9 8Q105 19 201 8"
              stroke="#f9cd7a" stroke-width="3" fill="none"/>
    `;
}

function layerArt(id) {
    const item = catalog[id];

    if (!item) return '';

    if (item.category === 'bun') {
        return topBun(id);
    }

    if (item.category === 'patty') {
        const color = {
            veggie: '#75452c',
            paneer: '#dfb36c',
            chicken: '#b7773b'
        }[id];

        const marks = Array.from({ length: 12 }, (_, i) =>
            `<path d="M${15 + i * 16} ${8 + (i % 3) * 4}l7 3"
              stroke="#593322" stroke-width="2.5"
              stroke-linecap="round" opacity=".55"/>`
        ).join('');

        return `
            <rect x="1" y="0" width="208" height="29" rx="13"
                  fill="${color}" stroke="#75472c" stroke-width="1.5"/>

            <path d="M8 21Q105 31 202 21"
                  stroke="#49271b" stroke-width="4"
                  opacity=".25" fill="none"/>

            ${marks}
        `;
    }

    if (item.category === 'cheese') {
        const color = id === 'cheddar' ? '#f6bd38' : '#f5e4b4';

        return `
            <path d="M2 0L208 0L204 9L173 10L151 25
                     L124 9L86 15L53 10L9 18Z"
                  fill="${color}" stroke="#d7ab49" stroke-width="1"/>
        `;
    }

    if (id === 'lettuce') {
        return `
            <path d="M0 6Q12 -6 25 4T50 4T75 4T100 4
                     T125 4T150 4T175 4T210 6L205 20
                     Q188 10 172 20T140 18T108 20
                     T76 18T44 20T5 17Z"
                  fill="#6c9d39" stroke="#437a2e" stroke-width="1.3"/>

            <path d="M8 9Q105 20 202 9"
                  fill="none" stroke="#9fc65b" stroke-width="2"/>
        `;
    }

    if (id === 'tomato') {
        return `
            <rect x="4" y="0" width="202" height="20" rx="8"
                  fill="#cc4633" stroke="#a53024"/>

            <path d="M14 5Q105 16 196 5"
                  fill="none" stroke="#f1845d" stroke-width="3"/>
        `;
    }

    if (id === 'onion') {
        return `
            <ellipse cx="65" cy="9" rx="60" ry="9"
                     fill="#a5689e" stroke="#874f80"/>

            <ellipse cx="145" cy="9" rx="60" ry="9"
                     fill="#b47bab" stroke="#874f80"/>

            <ellipse cx="65" cy="9" rx="43" ry="5"
                     fill="none" stroke="#f3d5e8" stroke-width="2"/>

            <ellipse cx="145" cy="9" rx="43" ry="5"
                     fill="none" stroke="#f3d5e8" stroke-width="2"/>
        `;
    }

    if (id === 'pickles') {
        return [38, 105, 172].map(x => `
            <ellipse cx="${x}" cy="8" rx="34" ry="9"
                     fill="#91a84c" stroke="#587a32" stroke-width="3"/>

            <ellipse cx="${x}" cy="8" rx="22" ry="4"
                     fill="#bccb76"/>
        `).join('');
    }

    const sauceColor = {
        mayo: '#f4e7bd',
        ketchup: '#bb3026',
        bbq: '#794128'
    }[id];

    return `
        <path d="M8 6Q30 -3 51 6T94 6T137 6T180 6L202 6"
              fill="none" stroke="${sauceColor}"
              stroke-width="9" stroke-linecap="round"/>

        <path d="M35 6L35 14M130 6L130 12"
              stroke="${sauceColor}" stroke-width="6"
              stroke-linecap="round"/>
    `;
}

function layerHeight(id) {
    const type = catalog[id].category;

    return {
        patty: 29,
        cheese: 12,
        vegetables: 18,
        sauces: 9
    }[type] || 18;
}

function burgerGraphic(layers) {
    const bun = Object.keys(layers).find(
        id => catalog[id].category === 'bun'
    ) || 'brioche';

    const order = [
        'sauces',
        'vegetables',
        'patty',
        'cheese'
    ];

    const stack = [];

    for (const type of order) {
        ingredients
            .filter(item => item.category === type)
            .forEach(item => {
                for (let i = 0; i < (layers[item.id] || 0); i++) {
                    stack.push(item.id);
                }
            });
    }

    const height = 112 + stack.reduce(
        (sum, id) => sum + layerHeight(id) + 3,
        0
    );

    const scale = Math.min(1.3, 285 / height);

    let y = height - 38;

    let art = `
        <g transform="translate(0 ${y})">
            ${bottomBun(bun)}
        </g>
    `;

    for (const id of stack) {
        y -= layerHeight(id) + 3;

        art += `
            <g transform="translate(0 ${y})" class="layer">
                ${layerArt(id)}
            </g>
        `;
    }

    art += `
        <g transform="translate(0 ${y - 70})">
            ${topBun(bun)}
        </g>
    `;

    return `
        <ellipse cx="170" cy="335" rx="142" ry="14"
                 fill="#c9af87" opacity=".65"/>

        <ellipse cx="170" cy="329" rx="151" ry="17"
                 fill="#fff8e7" stroke="#d8c5a7"/>

        <ellipse cx="170" cy="328" rx="128" ry="10"
                 fill="none" stroke="#e3d4bb"/>

        <g transform="translate(${170 - 105 * scale}
            ${324 - (height - 6) * scale}) scale(${scale})">
            ${art}
        </g>
    `;
}

function renderBurger() {
    $('burger').innerHTML = burgerGraphic(selected);

    $('burger').setAttribute(
        'aria-label',
        `Customized burger: ${describe(selected)}`
    );

    $('burger-name').textContent = burgerName;

    const layers = Object.values(selected)
        .reduce((sum, quantity) => sum + quantity, 0);

    $('layer-count').textContent =
        `${layers} selected ingredient${layers === 1 ? '' : 's'}`;

    const nonveg = Object.keys(selected).some(
        id => selected[id] > 0 && catalog[id].nonveg
    );

    $('diet-badge').textContent =
        nonveg ? 'Non-Vegetarian' : 'Vegetarian';

    $('diet-badge').classList.toggle('nonveg', nonveg);

    $('selected-items').replaceChildren();

    for (const [id, quantity] of Object.entries(selected)) {
        if (quantity < 1) continue;

        $('selected-items').append(
            node(
                'span',
                'selected-chip',
                `${catalog[id].name}${quantity > 1 ? ` ×${quantity}` : ''}`
            )
        );
    }

    $('total').textContent = money(price());

    const hasPatty = ingredients.some(item =>
        item.category === 'patty' && selected[item.id] > 0
    );

    $('add-to-cart').disabled = !hasPatty;

    $('add-to-cart').textContent = hasPatty
        ? editing === null ? 'Add to Order ＋' : 'Update Order ✓'
        : 'Choose a Patty';
}

function changeIngredient(id, amount) {
    const item = catalog[id];

    if (item.category === 'bun') {
        ingredients
            .filter(entry => entry.category === 'bun')
            .forEach(entry => delete selected[entry.id]);

        selected[id] = 1;
    } else {
        const next = (selected[id] || 0) + amount;

        if (next < 0 || next > 3) return;

        const totalLayers = Object.entries(selected)
            .filter(([key]) => catalog[key].category !== 'bun')
            .reduce((sum, [, quantity]) => sum + quantity, 0);

        if (amount > 0 && totalLayers >= 12) {
            notify('Your burger can hold up to 12 fillings.');
            return;
        }

        if (next === 0) {
            delete selected[id];
        } else {
            selected[id] = next;
        }
    }

    burgerName = 'Your Signature Burger';

    render();
}

function quantityControl(quantity, minus, plus, max) {
    const controls = node('div', 'quantity');

    const decrease = button('−', '', minus);
    const increase = button('+', '', plus);

    decrease.disabled = quantity <= 0;
    increase.disabled = quantity >= max;

    decrease.setAttribute('aria-label', 'Decrease quantity');
    increase.setAttribute('aria-label', 'Increase quantity');

    controls.append(
        decrease,
        node('span', '', quantity),
        increase
    );

    return controls;
}

function renderIngredients() {
    const container = $('ingredient-list');

    container.replaceChildren();

    ingredients
        .filter(item => item.category === category)
        .forEach(item => {
            const quantity = selected[item.id] || 0;

            const row = node(
                'div',
                `ingredient${quantity ? ' chosen' : ''}`
            );

            const icon = node('div', 'ingredient-icon');

            icon.innerHTML = `
                <svg viewBox="0 -4 210 ${item.category === 'bun' ? 85 : 45}"
                     aria-hidden="true">
                    ${layerArt(item.id)}
                </svg>
            `;

            const info = node('div', 'ingredient-info');

            info.append(
                node('strong', '', item.name),
                node('small', '', money(item.price))
            );

            row.append(icon, info);

            if (item.category === 'bun') {
                const select = button(
                    quantity ? 'Selected' : 'Select',
                    `select-bun${quantity ? ' active' : ''}`,
                    () => changeIngredient(item.id, 1)
                );

                select.setAttribute(
                    'aria-pressed',
                    Boolean(quantity)
                );

                row.append(select);
            } else {
                row.append(
                    quantityControl(
                        quantity,
                        () => changeIngredient(item.id, -1),
                        () => changeIngredient(item.id, 1),
                        3
                    )
                );
            }

            container.append(row);
        });
}

function renderTabs() {
    document.querySelectorAll('[data-category]').forEach(element => {
        const active = element.dataset.category === category;

        element.classList.toggle('active', active);
        element.setAttribute('aria-pressed', active);
    });
}

function render() {
    renderTabs();
    renderIngredients();
    renderBurger();
}

document.querySelectorAll('[data-category]').forEach(element => {
    element.onclick = () => {
        category = element.dataset.category;
        render();
    };
});

document.querySelectorAll('[data-preset]').forEach(element => {
    element.onclick = () => {
        const preset = presets[element.dataset.preset];

        selected = { ...preset.layers };
        burgerName = preset.name;

        render();
        notify(`${preset.name} selected.`);
    };
});

function resetBuilder() {
    selected = { brioche: 1 };
    burgerName = 'Your Signature Burger';
    category = 'bun';
    editing = null;

    render();
}

$('reset').onclick = resetBuilder;

$('home').onclick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function updateCartCount() {
    $('cart-count').textContent = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
}

function configurationKey(layers) {
    return JSON.stringify(
        Object.entries(layers).sort(([a], [b]) => a.localeCompare(b))
    );
}

$('add-to-cart').onclick = () => {
    if ($('add-to-cart').disabled) return;

    const item = {
        name: burgerName,
        layers: { ...selected },
        quantity: 1
    };

    if (editing !== null && cart[editing]) {
        item.quantity = cart[editing].quantity;
        cart[editing] = item;

        editing = null;

        notify('Your burger has been updated.');
    } else {
        const existing = cart.find(entry =>
            configurationKey(entry.layers) ===
            configurationKey(item.layers)
        );

        if (existing) {
            if (existing.quantity >= 20) {
                notify('Maximum quantity reached.');
                return;
            }

            existing.quantity++;
        } else {
            cart.push(item);
        }

        notify('Burger added to your order!');
    }

    updateCartCount();
    render();
};

function cartTotal() {
    return cart.reduce(
        (sum, item) =>
            sum + price(item.layers) * item.quantity,
        0
    );
}

function renderCart() {
    const container = $('cart-items');

    container.replaceChildren();

    if (!cart.length) {
        container.append(
            node('p', 'empty', 'Your order is empty. Build something delicious!')
        );
    }

    cart.forEach((item, index) => {
        const row = node('article', 'cart-item');

        const heading = node('div', 'cart-item-header');

        heading.append(
            node('strong', '', item.name),
            node('strong', '', money(price(item.layers) * item.quantity))
        );

        const actions = node('div', 'cart-item-actions');

        const controls = quantityControl(
            item.quantity,
            () => {
                if (item.quantity > 1) {
                    item.quantity--;
                    renderCart();
                }
            },
            () => {
                if (item.quantity < 20) {
                    item.quantity++;
                    renderCart();
                }
            },
            20
        );

        controls.firstChild.disabled = item.quantity <= 1;

        const edit = button('Edit', '', () => {
            selected = { ...item.layers };
            burgerName = item.name;
            editing = index;

            $('cart-dialog').close();

            render();
            notify('Customize your saved burger.');
        });

        const remove = button('Remove', '', () => {
            cart.splice(index, 1);

            if (editing === index) {
                editing = null;
            } else if (editing !== null && editing > index) {
                editing--;
            }

            renderCart();
            renderBurger();
        });

        actions.append(controls, edit, remove);

        row.append(
            heading,
            node('p', '', describe(item.layers)),
            actions
        );

        container.append(row);
    });

    $('cart-total').textContent = money(cartTotal());
    $('place-order').disabled = cart.length === 0;

    updateCartCount();
}

$('open-cart').onclick = () => {
    renderCart();
    $('cart-dialog').showModal();
};

function receiptRow(label, value) {
    const row = node('div', 'receipt-row');

    row.append(
        node('span', '', label),
        node('strong', '', value)
    );

    return row;
}

$('place-order').onclick = () => {
    if (!cart.length) return;

    const orderId = `BB-${Date.now().toString(36).toUpperCase()}`;
    const total = cartTotal();
    const content = $('receipt-content');

    content.replaceChildren();

    content.append(
        receiptRow('Demo Order', orderId),
        receiptRow('Date', new Date().toLocaleDateString())
    );

    content.append(document.createElement('hr'));

    cart.forEach(item => {
        content.append(
            receiptRow(
                `${item.quantity} × ${item.name}`,
                money(price(item.layers) * item.quantity)
            )
        );

        content.append(
            node('p', 'receipt-note', describe(item.layers))
        );
    });

    content.append(document.createElement('hr'));

    content.append(
        receiptRow('Order Total', money(total)),
        receiptRow('Payment Collected', money(0))
    );

    cart = [];
    editing = null;

    updateCartCount();
    resetBuilder();

    $('cart-dialog').close();
    $('receipt-dialog').showModal();
};

$('new-order').onclick = () => {
    $('receipt-dialog').close();
};

render();
updateCartCount();
