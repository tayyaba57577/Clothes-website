from flask_sqlalchemy import SQLAlchemy
from app import app, PRODUCT_CATALOG

# Configure SQLite database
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

def init_db():
    with app.app_context():
        db.create_all()
        
        # Check if data already exists
        if Category.query.first():
            print("Database already contains data.")
            return

        print("Migrating PRODUCT_CATALOG to database...")
        for cat_slug, cat_data in PRODUCT_CATALOG.items():
            category = Category(
                slug=cat_slug,
                title=cat_data['title'],
                blurb_title=cat_data.get('blurb_title'),
                banner_image=cat_data.get('banner_image'),
                blurb=cat_data.get('blurb')
            )
            db.session.add(category)
            db.session.flush() # Get category ID

            for sec_data in cat_data.get('sections', []):
                section = Section(
                    category_id=category.id,
                    name=sec_data['name'],
                    blurb=sec_data.get('blurb')
                )
                db.session.add(section)
                db.session.flush()

                for prod_data in sec_data.get('products', []):
                    product = Product(
                        section_id=section.id,
                        name=prod_data['name'],
                        desc=prod_data.get('desc'),
                        price=prod_data['price'],
                        image=prod_data['image']
                    )
                    db.session.add(product)
        
        db.session.commit()
        print("Migration complete!")

if __name__ == '__main__':
    init_db()
