from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import db, CartItem, Product

cart_bp = Blueprint('cart', __name__)

@cart_bp.route('/api/cart', methods=['POST'])
@jwt_required()
def add_to_db_cart():
    user_id = get_jwt_identity()
    data = request.json
    product_id = data.get('product_id')
    
    if not product_id:
        return jsonify({"error": "product_id is required"}), 400

    # Prevent duplicate items for the same user
    exists = CartItem.query.filter_by(user_id=int(user_id), product_id=product_id).first()
    if not exists:
        new_item = CartItem(user_id=int(user_id), product_id=product_id)
        db.session.add(new_item)
        db.session.commit()
        return jsonify({"msg": "Saved to Database"}), 201
    
    return jsonify({"msg": "Already in cart"}), 200

@cart_bp.route('/api/cart', methods=['GET'])
@jwt_required()
def get_db_cart():
    try:
        user_id = get_jwt_identity()
        # Query all items for this user
        items = CartItem.query.filter_by(user_id=int(user_id)).all()
        
        # Return full product details so React can show them instantly
        return jsonify([{
            "id": i.product.id,
            "name": i.product.name,
            "price": i.product.price,
            "image_url": i.product.image_url,
            "description": i.product.description
        } for i in items]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
    
@cart_bp.route('/api/cart/<int:product_id>', methods=['DELETE'])
@jwt_required()
def remove_from_db_cart(product_id):
    user_id = get_jwt_identity()
    
    # 1. Find the specific cart item for THIS user
    item = CartItem.query.filter_by(user_id=int(user_id), product_id=product_id).first()
    
    if item:
        # 2. Delete it from PostgreSQL
        db.session.delete(item)
        db.session.commit()
        return jsonify({"msg": "Removed from Database"}), 200
    
    return jsonify({"msg": "Item not found in cart"}), 404


@cart_bp.route('/api/cart/clear', methods=['DELETE'])
@jwt_required()
def clear_db_cart():
    user_id = get_jwt_identity()
    # Delete all items belonging to this user
    CartItem.query.filter_by(user_id=int(user_id)).delete()
    db.session.commit()
    return jsonify({"msg": "Database cart cleared"}), 200