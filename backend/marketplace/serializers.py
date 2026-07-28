from rest_framework import serializers
from .models import Store, Product, Order, OrderItem, Cart, CartItem, Review, Alert, Notification, Wishlist

class StoreSerializer(serializers.ModelSerializer):
    store_rating = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    total_orders_delivered = serializers.SerializerMethodField()
    farmer_name = serializers.CharField(source='farmer.username', read_only=True)

    class Meta:
        model = Store
        fields = '__all__'
        read_only_fields = ('farmer',)

    def get_store_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews.exists():
            return round(sum(r.rating for r in reviews) / reviews.count(), 1)
        return 0

    def get_product_count(self, obj):
        return obj.products.count()
        
    def get_review_count(self, obj):
        return obj.reviews.count()
        
    def get_total_orders_delivered(self, obj):
        return obj.orders.filter(status='DELIVERED').count()

class ProductSerializer(serializers.ModelSerializer):
    currency = serializers.ReadOnlyField(default='INR')
    description = serializers.CharField(allow_blank=True, required=False)
    store_name = serializers.CharField(source='store.name', read_only=True)
    store_rating = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ('store',)
        
    def get_store_rating(self, obj):
        reviews = obj.store.reviews.all()
        if reviews.exists():
            return round(sum(r.rating for r in reviews) / reviews.count(), 1)
        return 0

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    currency = serializers.ReadOnlyField(default='INR')
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'quantity', 'price', 'currency')

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    currency = serializers.ReadOnlyField(default='INR')
    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ('customer',)

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    currency = serializers.ReadOnlyField(default='INR')
    class Meta:
        model = CartItem
        fields = ('id', 'product', 'product_name', 'quantity', 'price', 'currency')

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    currency = serializers.ReadOnlyField(default='INR')
    class Meta:
        model = Cart
        fields = ('id', 'items', 'currency')

class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ('customer',)

class AlertSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alert
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    alert = AlertSerializer(read_only=True)
    class Meta:
        model = Notification
        fields = '__all__'

class WishlistSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)
    class Meta:
        model = Wishlist
        fields = '__all__'
        read_only_fields = ('customer',)

from .models import PlatformAnnouncement, PlatformSetting, Complaint

class PlatformAnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformAnnouncement
        fields = '__all__'

class PlatformSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformSetting
        fields = '__all__'

class ComplaintSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    class Meta:
        model = Complaint
        fields = '__all__'
        read_only_fields = ('customer',)

from .models import CustomerAddress

class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerAddress
        fields = '__all__'
        read_only_fields = ('customer',)
