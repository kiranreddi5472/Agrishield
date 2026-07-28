import os
import django
import sys

# Setup Django environment
sys.path.append(r"C:\Users\KIRAN\OneDrive\Desktop\Agrishiled3\backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()
client = APIClient()

def print_step(num, msg):
    print(f"\n[{num}] === {msg} ===")

def run_tests():
    print("Starting Deep End-to-End API Flow Verification...")

    # 5. Admin Login
    print_step(5, "Login as Admin")
    # Ensure admin exists
    admin, created = User.objects.get_or_create(username='testadmin', email='admin@test.com', is_superuser=True, is_staff=True, role='ADMIN')
    if created:
        admin.set_password('admin123')
        admin.save()

    res = client.post('/api/users/login/', {'username': 'testadmin', 'password': 'admin123'})
    admin_token = res.data.get('access')
    print(f"Admin Token Received: {admin_token[:20]}...")

    # 7. Farmer Flow
    print_step(7, "Farmer Registration & Login")
    res = client.post('/api/users/register/', {
        'username': 'e2e_farmer',
        'password': 'password123',
        'email': 'farmer@test.com',
        'role': 'FARMER',
        'farm_name': 'Green Acres'
    })
    
    res = client.post('/api/users/login/', {'username': 'e2e_farmer', 'password': 'password123'})
    farmer_token = res.data.get('access')
    print(f"Farmer Token Received: {farmer_token[:20]}...")

    print_step("7b", "Create Store")
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + farmer_token)
    res = client.post('/api/marketplace/stores/', {
        'name': 'Green Acres Store',
        'description': 'Best organic food',
        'contact_details': '9999999999'
    })
    store_id = res.data.get('id')
    print(f"Store Created. ID: {store_id}")

    # 6. Admin Approves Store
    print_step(6, "Admin Approves Store")
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + admin_token)
    res = client.patch(f'/api/marketplace/stores/{store_id}/', {'is_active': True})
    print(f"Store Approval Response: {res.status_code}")

    # 8. Add a Product
    print_step(8, "Farmer Adds Product")
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + farmer_token)
    res = client.post('/api/marketplace/products/', {
        'store': store_id,
        'name': 'Organic Tomatoes',
        'description': 'Fresh red tomatoes',
        'price': '85.00',
        'quantity': '1',
        'unit': 'kg',
        'available_quantity': 50,
        'category': 'Vegetables'
    })
    product_id = res.data.get('id')
    print(f"Product Added. ID: {product_id}")

    # 9. Customer Flow
    print_step(9, "Customer Registration & Login")
    res = client.post('/api/users/register/', {
        'username': 'e2e_cust',
        'password': 'password123',
        'email': 'cust@test.com',
        'role': 'CUSTOMER',
        'address': '123 Test St'
    })
    res = client.post('/api/users/login/', {'username': 'e2e_cust', 'password': 'password123'})
    cust_token = res.data.get('access')
    print(f"Customer Token Received: {cust_token[:20]}...")

    # 10. Place an Order
    print_step(10, "Place an Order")
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + cust_token)
    res = client.post('/api/marketplace/orders/', {
        'store': store_id,
        'total_amount': '85.00',
        'status': 'PENDING',
        'items': [
            {'product_id': product_id, 'quantity': 1}
        ]
    })
    print(f"Order Placement Response: {res.status_code}")
    print(f"Order Data: {res.data}")

    # 11. Test ML Feature
    print_step(11, "Test ML Feature (Crop Recommendation)")
    # Find the correct URL for ML
    try:
        res = client.post('/api/ml/crop-recommend/', {
            'N': 90, 'P': 42, 'K': 43, 'temperature': 20.8, 'humidity': 82.0, 'ph': 6.5, 'rainfall': 202.9
        })
        print(f"ML API Status: {res.status_code}")
        print(f"ML Result: {res.data}")
    except Exception as e:
        print("Could not reach ML endpoint:", e)
        
    print("\n✅ End-to-End Verification Fully Completed.")

if __name__ == '__main__':
    run_tests()
