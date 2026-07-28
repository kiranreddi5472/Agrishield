import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from marketplace.models import Product

def seed_images():
    print("Starting product image seeding...")
    
    mapping = {
        'tomato': '/images/products/tomato.jpg',
        'potato': '/images/products/potato.jpg',
        'carrot': '/images/products/carrot.jpg',
        'apple': '/images/products/apple.jpg',
        'banana': '/images/products/banana.jpg',
        'mango': '/images/products/mango.jpg',
        'rice': '/images/products/rice.jpg',
        'milk': '/images/products/milk.jpg',
        'onion': '/images/products/onion.jpg',
        'spinach': '/images/products/spinach.jpg'
    }

    products = Product.objects.all()
    updated_count = 0

    for product in products:
        if not product.image or product.image == '' or 'via.placeholder.com' in product.image or 'images.unsplash.com' in product.image:
            name_lower = product.name.lower()
            assigned_image = '/images/default-product.jpg'
            
            # Check mapping
            for key, val in mapping.items():
                if key in name_lower:
                    assigned_image = val
                    break
            
            product.image = assigned_image
            product.save()
            updated_count += 1
            print(f"Updated product ID {product.id} ({product.name}) -> {assigned_image}")

    print(f"Done! Successfully updated {updated_count} products.")

if __name__ == "__main__":
    seed_images()
