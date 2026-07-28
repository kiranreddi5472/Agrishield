import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from marketplace.serializers import ProductSerializer

data = {
    'name': 'Test Prod',
    'price': '10',
    'quantity': '5',
    'unit': 'KG',
    'category': 'Veg',
    'description': ''
}

serializer = ProductSerializer(data=data)
if not serializer.is_valid():
    print("Serializer Errors:", serializer.errors)
else:
    print("Valid!")
