from flask import Blueprint, request, jsonify
from app.models import User, db
from flask_jwt_extended import create_access_token

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"msg": "User already exists"}), 400
    
    user = User(email=data['email'], full_name=data['name'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({"msg": "User registered successfully"}), 201

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.check_password(data['password']):
        # Create a JWT token that lasts for 24 hours
        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            "token": access_token,
            "user": {"id": user.id, "name": user.full_name, "email": user.email}
        }), 200
        
    return jsonify({"msg": "Invalid email or password"}), 401