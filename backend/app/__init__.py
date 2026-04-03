import os
from flask import Flask, send_from_directory
from urllib.parse import quote_plus
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from .extensions import db, cors, swagger
from .models import Product

# Import all Blueprints
from .routes.products import products_bp
from .routes.payments import payments_bp
from .routes.auth import auth_bp
from .routes.cart import cart_bp  # Ensure this file exists

def create_app():
    app = Flask(__name__)

    # 1. Professional CORS Setup
    # Allows React (5173) to send JWT tokens and handle preflight (OPTIONS)
    CORS(app, resources={r"/api/*": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }})

      # Use an absolute path to be 100% safe
    # This finds the 'backend/uploads' folder regardless of where you start the app
    basedir = os.path.abspath(os.path.dirname(__file__)) # inside app/
    backend_dir = os.path.dirname(basedir) # root backend/
    upload_path = os.path.join(backend_dir, 'uploads')

    if not os.path.exists(upload_path):
        os.makedirs(upload_path)

    app.config['UPLOAD_FOLDER'] = upload_path

    # THE CRITICAL ROUTE: This serves the image to React
    @app.route('/uploads/<filename>')
    def uploaded_file(filename):
        # This tells Flask: "Look in the physical uploads folder and return the file"
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
    
    
    # 3. Database Configuration (Handling @ in password)
    raw_url = os.getenv('DATABASE_URL')
    if raw_url and raw_url.count('@') > 1:
        prefix, rest = raw_url.split('://')
        user_pass, host_db = rest.rsplit('@', 1) 
        app.config['SQLALCHEMY_DATABASE_URI'] = f"{prefix}://{user_pass}@{host_db}"
    else:
        app.config['SQLALCHEMY_DATABASE_URI'] = raw_url

    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # 4. JWT Configuration
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your-super-secret-key')
    JWTManager(app)

    # 5. Initialize Extensions
    db.init_app(app)
    # cors.init_app(app) # We already called CORS(app) above
    swagger.init_app(app)

    # 6. Register ALL Blueprints (Must be outside any IF blocks)
    app.register_blueprint(products_bp)
    app.register_blueprint(payments_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(cart_bp) # FIX: Moved outside seeding logic

    # 7. Seed Database with Initial Products
    with app.app_context():
        db.create_all()
        if not Product.query.first():
            print("Seeding initial products...")
            p1 = Product(name="Python Mastery", price=500, description="Full Course")
            p2 = Product(name="React Frontend", price=800, description="Professional Course")
            db.session.add_all([p1, p2])
            db.session.commit()

    return app