import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from marketplace.models import Store, Product

User = get_user_model()

class FinalVerificationTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.farmer = User.objects.create_user(username='testfarmer', password='password123', email='farmer@test.com', role='FARMER')
        self.customer = User.objects.create_user(username='testcustomer', password='password123', email='customer@test.com', role='CUSTOMER')
        self.admin = User.objects.create_user(username='testadmin', password='password123', email='admin@test.com', role='ADMIN')

    def test_end_to_end_flow(self):
        print("\n--- Starting AGRISHIELD v2.0 Final Verification ---")
        
        # 1. Login
        res = self.client.post('/api/users/login/', {'username': 'testfarmer', 'password': 'password123'})
        self.assertEqual(res.status_code, 200)
        farmer_token = res.data['access']
        print("✓ Successful Login (Farmer JWT generated)")

        # 2. Store Creation
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + farmer_token)
        res = self.client.post('/api/marketplace/stores/', {
            'name': 'Green Valley Farm',
            'description': 'Organic fresh produce',
            'address': 'Farm Road 1',
            'contact_number': '1234567890'
        })
        self.assertEqual(res.status_code, 201)
        store_id = res.data['id']
        print("✓ Successful Store Creation (ID: {})".format(store_id))

        # Admin Approves Store
        res_admin = self.client.post('/api/users/login/', {'username': 'testadmin', 'password': 'password123'})
        admin_token = res_admin.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + admin_token)
        self.client.patch('/api/marketplace/stores/{}/'.format(store_id), {'is_approved': True})

        # 3. Product Creation
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + farmer_token)
        res = self.client.post('/api/marketplace/products/', {
            'name': 'Organic Tomatoes',
            'price': '45.00',
            'quantity': 100,
            'unit': 'KG',
            'category': 'Vegetables',
            'description': 'Fresh red tomatoes'
        })
        self.assertEqual(res.status_code, 201)
        product_id = res.data['id']
        print("✓ Successful Product Creation (ID: {})".format(product_id))

        # Customer Login
        res_cust = self.client.post('/api/users/login/', {'username': 'testcustomer', 'password': 'password123'})
        customer_token = res_cust.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + customer_token)

        # 4. Order Placement
        res = self.client.post('/api/marketplace/orders/', {
            'store': store_id,
            'total_amount': '90.00'
        })
        self.assertEqual(res.status_code, 201)
        print("✓ Successful Order Placement")

        # 5. Wishlist API
        res = self.client.post('/api/marketplace/wishlists/', {
            'product': product_id
        })
        self.assertEqual(res.status_code, 201)
        print("✓ Successful Wishlist API (Product saved to Wishlist)")

        # 6. Review API
        res = self.client.post('/api/marketplace/reviews/', {
            'store': store_id,
            'rating': 5,
            'comment': 'Amazing tomatoes!'
        })
        self.assertEqual(res.status_code, 201)
        print("✓ Successful Review API (5-star rating submitted)")
        
        print("--- Final Verification Complete ---")

if __name__ == '__main__':
    import unittest
    unittest.main()
