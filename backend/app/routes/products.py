from app.models import Product
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
import os
from app.extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import User

products_bp = Blueprint('products', __name__)

@products_bp.route('/api/products', methods=['GET'])
def get_products():
    """Get all products"""
    products = Product.query.all()
    return jsonify([{
        "id": p.id, 
        "name": p.name, 
        "price": p.price,
        "description": p.description, # Added this
        "image_url": p.image_url      # Added this - CRITICAL!
    } for p in products])



@products_bp.route('/api/products/add', methods=['POST'])
@jwt_required() # <--- CRITICAL FIX 1: This was missing!

def add_product():

       # Step 2: Check Admin Status
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user or not user.is_admin:
        return jsonify({"msg": "Admin access required"}), 403
    name = request.form.get('name')
    price = request.form.get('price')
    description = request.form.get('description')
    file = request.files.get('image')

    if file:
        filename = secure_filename(file.filename)
        # Ensure 'uploads' folder exists in your backend root
        file.save(os.path.join('uploads', filename))
        image_url = f"http://127.0.0.1:5000/uploads/{filename}"
    
    new_product = Product(name=name, price=float(price), description=description, image_url=image_url)
    db.session.add(new_product)
    db.session.commit()
    return jsonify({"msg": "Success"}), 201

