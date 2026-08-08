from flask import Flask, render_template, request, redirect, url_for, flash, session, jsonify
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = 'TY591ba'  # Needed for flash messages

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///velora.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Database Models
class Category(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    title = db.Column(db.String(100), nullable=False)
    blurb_title = db.Column(db.String(100))
    banner_image = db.Column(db.String(255))
    blurb = db.Column(db.Text)
    sections = db.relationship('Section', backref='category', lazy=True)

class Section(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('category.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    blurb = db.Column(db.Text)
    products = db.relationship('Product', backref='section', lazy=True)

class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    section_id = db.Column(db.Integer, db.ForeignKey('section.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    desc = db.Column(db.String(255))
    price = db.Column(db.Integer, nullable=False)
    image = db.Column(db.String(255))

def _get_cart():
    cart = session.get('cart')
    if not isinstance(cart, dict):
        cart = {}
    return cart

def _cart_totals(cart: dict):
    subtotal = 0
    for item in cart.values():
        price = int(item.get('price') or 0)
        qty = int(item.get('qty') or 0)
        subtotal += price * qty
    shipping = 350 if subtotal > 0 else 0
    total = subtotal + shipping
    return subtotal, shipping, total

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/faq')
def faq():
    return render_template('faq.html')

@app.route('/collection')
def collection():
    return render_template('collection.html')

@app.route('/products/<category_slug>')
def products(category_slug):
    category_slug = (category_slug or '').lower().strip()
    cat = Category.query.filter_by(slug=category_slug).first()
    
    if not cat:
        return redirect(url_for('collection'))
    
    # Prepare data structure for template
    sections_data = []
    for section in cat.sections:
        products_data = []
        for p in section.products:
            products_data.append({
                'name': p.name,
                'desc': p.desc,
                'price': p.price,
                'image': p.image
            })
        sections_data.append({
            'name': section.name,
            'blurb': section.blurb,
            'products': products_data
        })

    return render_template(
        'products.html',
        category=category_slug,
        title=cat.title,
        sections=sections_data,
        blurb_title=cat.blurb_title,
        blurb=cat.blurb,
        banner_image=cat.banner_image,
    )

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/add_to_cart', methods=['POST'])
def add_to_cart():
    data = request.get_json(silent=True) or {}

    name = (data.get('name') or '').strip()
    image = (data.get('image') or '').strip()
    price = data.get('price')

    try:
        price = int(price)
    except (TypeError, ValueError):
        price = 0

    if not name:
        return jsonify({'ok': False, 'error': 'Missing product name'}), 400

    cart = _get_cart()
    key = f"{name}|{image}" if image else name

    if key in cart:
        cart[key]['qty'] = int(cart[key].get('qty') or 1) + 1
    else:
        cart[key] = {
            'name': name,
            'image': image,
            'price': price,
            'qty': 1,
        }

    session['cart'] = cart
    session.modified = True
    return jsonify({'ok': True, 'count': sum(int(i.get('qty') or 0) for i in cart.values())})

@app.route('/update_cart_item', methods=['POST'])
def update_cart_item():
    data = request.get_json(silent=True) or {}
    key = (data.get('key') or '').strip()
    qty = data.get('qty')

    if not key:
        return jsonify({'ok': False, 'error': 'Missing key'}), 400

    try:
        qty = int(qty)
    except (TypeError, ValueError):
        qty = 1

    if qty < 1:
        qty = 1

    cart = _get_cart()
    if key in cart:
        cart[key]['qty'] = qty
        session['cart'] = cart
        session.modified = True

    return jsonify({'ok': True})

@app.route('/remove_cart_item', methods=['POST'])
def remove_cart_item():
    data = request.get_json(silent=True) or {}
    key = (data.get('key') or '').strip()

    if not key:
        return jsonify({'ok': False, 'error': 'Missing key'}), 400

    cart = _get_cart()
    if key in cart:
        del cart[key]
        session['cart'] = cart
        session.modified = True

    return jsonify({'ok': True})

@app.route('/cart')
def cart():
    cart = _get_cart()
    items = list(cart.items())
    subtotal, shipping, total = _cart_totals(cart)
    return render_template('cart.html', cart_items=items, subtotal=subtotal, shipping=shipping, total=total)

@app.route('/submit', methods=['POST'])
def submit():
    name = request.form['name']
    email = request.form['email']
    message = request.form['message']

    flash('Thank you for contacting us! We will get back to you very soon.', 'success')
    return redirect(url_for('contact'))

if __name__ == '__main__':
    app.run(debug=True)