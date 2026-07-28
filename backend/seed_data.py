import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from users.models import FarmerProfile, CustomerProfile
from marketplace.models import Store, Product

User = get_user_model()

def seed():
    print("Seeding data...")
    
    # Create Admin
    admin_user, created = User.objects.get_or_create(username='admin', defaults={'email': 'admin@agrishield.com', 'role': 'ADMIN'})
    if created:
        admin_user.set_password('admin123')
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        print("Admin user created.")

    # Create Farmer
    farmer_user, created = User.objects.get_or_create(username='farmer_john', defaults={'email': 'john@farm.com', 'role': 'FARMER', 'first_name': 'John'})
    if created:
        farmer_user.set_password('password123')
        farmer_user.save()
        FarmerProfile.objects.create(user=farmer_user, farm_name='Green Acres', location='California')
        print("Farmer user created.")

    # Create Customer
    customer_user, created = User.objects.get_or_create(username='customer_jane', defaults={'email': 'jane@customer.com', 'role': 'CUSTOMER', 'first_name': 'Jane'})
    if created:
        customer_user.set_password('password123')
        customer_user.save()
        CustomerProfile.objects.create(user=customer_user, address='123 Main St, NY')
        print("Customer user created.")

    # Create Store
    store, created = Store.objects.get_or_create(farmer=farmer_user, defaults={
        'name': 'Green Acres Fresh Produce',
        'description': '100% Organic farm fresh vegetables',
        'address': 'California Valley',
        'contact_number': '1234567890',
        'is_approved': True
    })
    if created:
        print("Store created.")

    # Create Products
    if not Product.objects.exists():
        Product.objects.create(store=store, name='Organic Tomatoes', price=40.00, quantity=100, unit='KG', category='Vegetables', description='Freshly picked tomatoes')
        Product.objects.create(store=store, name='Fresh Onion', price=35.00, quantity=200, unit='KG', category='Vegetables', description='Farm fresh onions')
        Product.objects.create(store=store, name='Fresh Potato', price=30.00, quantity=150, unit='KG', category='Vegetables', description='Farm fresh potatoes')
        Product.objects.create(store=store, name='Organic Mango', price=120.00, quantity=50, unit='KG', category='Fruits', description='Sweet organic mangoes')
        Product.objects.create(store=store, name='Fresh Milk', price=60.00, quantity=50, unit='LITRE', category='Dairy', description='Cow milk')
        print("Products created.")

    print("Seeding complete!")

if __name__ == '__main__':
    seed()
