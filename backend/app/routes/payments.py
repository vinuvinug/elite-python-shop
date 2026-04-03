import os
import razorpay
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Order
from flask_jwt_extended import jwt_required, get_jwt_identity

payments_bp = Blueprint('payments', __name__)

client = razorpay.Client(auth=(os.getenv('RAZORPAY_KEY_ID'), os.getenv('RAZORPAY_KEY_SECRET')))

# --- FIX START ---
@payments_bp.route('/api/payments/order', methods=['POST']) # ONLY ONCE
@jwt_required() # This makes sure the user is logged in

def create_order():
    # 1. Get the Identity of the logged-in user from the JWT Token
    current_user_id = get_jwt_identity() 
    
    data = request.json
    if not data or 'amount' not in data:
        return jsonify({"error": "Amount is required"}), 400

    try:
        # 2. Create Order in Razorpay
        # We multiply by 100 because Razorpay works in Paise (500 INR = 50000 Paise)
        razorpay_order = client.order.create({
            "amount": int(float(data['amount']) * 100), 
            "currency": "INR",
            "payment_capture": 1
        })
        
        # 3. Save "PENDING" order to PostgreSQL
        # We link it to current_user_id so we can show "My Orders" later
        new_order = Order(
            razorpay_order_id=razorpay_order['id'], 
            amount=float(data['amount']),
            user_id=int(current_user_id), # <--- LINKED TO USER
            status='PENDING'
        )
        
        db.session.add(new_order)
        db.session.commit()
        
        # 4. Return the Razorpay Order Object to React
        return jsonify(razorpay_order), 200

    except Exception as e:
        db.session.rollback() # Undo any DB changes if something fails
        print(f"Payment Error: {str(e)}")
        return jsonify({"error": "Could not create order with payment gateway"}), 500

@payments_bp.route('/api/payments/verify', methods=['POST'])
def verify_payment():
    data = request.json
    try:
        client.utility.verify_payment_signature(data)
        order = Order.query.filter_by(razorpay_order_id=data['razorpay_order_id']).first()
        if order:
            order.status = 'PAID'
            db.session.commit()
        return jsonify({"status": "success"})
    except:
        return jsonify({"status": "failed"}), 400
    
# 3. Get History (THIS IS THE ONE THAT WAS DUPLICATED)
@payments_bp.route('/api/payments/my-orders', methods=['GET'])
@jwt_required()
def get_my_orders(): # Unique Name
    user_id = get_jwt_identity()
    orders = Order.query.filter_by(user_id=user_id, status='PAID').all()
    return jsonify([{
        "id": o.id,
        "amount": o.amount,
        "order_id": o.razorpay_order_id,
        "date": o.created_at.strftime("%d %b %Y")
    } for o in orders])