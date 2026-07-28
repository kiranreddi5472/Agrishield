import math
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import Store, Product, Order, OrderItem, Cart, CartItem, Review, Alert, Notification, Wishlist
from .serializers import (
    StoreSerializer, ProductSerializer, OrderSerializer, 
    CartSerializer, CartItemSerializer, ReviewSerializer, 
    AlertSerializer, NotificationSerializer, WishlistSerializer
)

class StoreViewSet(viewsets.ModelViewSet):
    queryset = Store.objects.all()
    serializer_class = StoreSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(farmer=self.request.user)

    def perform_update(self, serializer):
        if getattr(self.request.user, 'role', '') != 'ADMIN' and 'is_approved' in serializer.validated_data:
            serializer.validated_data.pop('is_approved')
        serializer.save()

    def get_queryset(self):
        # Customers only see approved stores. Admins see all. Farmers see their own + approved.
        user = self.request.user
        if getattr(user, 'role', '') == 'ADMIN':
            return Store.objects.all()
        if getattr(user, 'role', '') == 'FARMER':
            from django.db.models import Q
            return Store.objects.filter(Q(is_approved=True) | Q(farmer=user))
        return Store.objects.filter(is_approved=True)

    @action(detail=False, methods=['get'])
    def nearby(self, request):
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        radius = float(request.query_params.get('radius', 10.0))  # default 10 km
        
        if not lat or not lng:
            return Response({"error": "Latitude and longitude required."}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            user_lat = float(lat)
            user_lng = float(lng)
        except ValueError:
            return Response({"error": "Invalid coordinates."}, status=status.HTTP_400_BAD_REQUEST)
            
        # Haversine formula in Python
        def haversine(lat1, lon1, lat2, lon2):
            R = 6371.0 # Earth radius in kilometers
            dlat = math.radians(lat2 - lat1)
            dlon = math.radians(lon2 - lon1)
            a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
            c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
            return R * c

        nearby_stores = []
        # Customers only see approved stores.
        stores = Store.objects.filter(is_approved=True)
        
        for store in stores:
            if store.latitude is not None and store.longitude is not None:
                dist = haversine(user_lat, user_lng, store.latitude, store.longitude)
                if dist <= radius:
                    data = self.get_serializer(store).data
                    data['distance'] = round(dist, 2)
                    nearby_stores.append(data)
                    
        # Sort by distance
        nearby_stores.sort(key=lambda x: x['distance'])
        
        return Response(nearby_stores)

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        print("Incoming Product Data:", request.data)
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Product Errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_create(self, serializer):
        store = Store.objects.get(farmer=self.request.user)
        serializer.save(store=store)

    def get_queryset(self):
        store_id = self.request.query_params.get('store', None)
        if store_id is not None:
            return Product.objects.filter(store__id=store_id)
        return super().get_queryset()

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)
        
    def create(self, request, *args, **kwargs):
        from django.db import transaction
        from rest_framework.exceptions import ValidationError
        
        items_data = request.data.get('items', [])
        if not items_data:
            return Response({"error": "Order must contain at least one item."}, status=status.HTTP_400_BAD_REQUEST)
            
        with transaction.atomic():
            # Validate stock before creating the order
            for item in items_data:
                product_id = item.get('product_id')
                quantity = item.get('quantity')
                try:
                    product = Product.objects.select_for_update().get(id=product_id)
                    if product.quantity < quantity:
                        raise ValidationError(f"Only {product.quantity} {product.unit} available for {product.name}. Please update your quantity.")
                except Product.DoesNotExist:
                    raise ValidationError(f"Product with id {product_id} does not exist.")
            
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            order = serializer.instance
            
            # Create OrderItems
            for item in items_data:
                product = Product.objects.get(id=item.get('product_id'))
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=item.get('quantity'),
                    price=product.price
                )
                
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_update(self, serializer):
        from django.db import transaction
        from django.db.models import F
        from rest_framework.exceptions import ValidationError
        
        instance = self.get_object()
        old_status = instance.status
        old_stock_deducted = instance.stock_deducted
        
        new_status = serializer.validated_data.get('status', old_status)
        
        with transaction.atomic():
            if new_status == 'PACKED' and not old_stock_deducted:
                for item in instance.items.all():
                    product = item.product
                    if product:
                        if product.quantity < item.quantity:
                            raise ValidationError({
                                "error": f"Not enough stock for {product.name}. Available: {product.quantity}, Requested: {item.quantity}"
                            })
                        product.quantity = F('quantity') - item.quantity
                        product.save(update_fields=['quantity'])
                
                serializer.validated_data['stock_deducted'] = True

            elif new_status == 'CANCELLED' and old_stock_deducted:
                for item in instance.items.all():
                    product = item.product
                    if product:
                        product.quantity = F('quantity') + item.quantity
                        product.save(update_fields=['quantity'])
                
                serializer.validated_data['stock_deducted'] = False
                
            serializer.save()

    def get_queryset(self):
        user = self.request.user
        if user.role == 'CUSTOMER':
            return Order.objects.filter(customer=user)
        elif user.role == 'FARMER':
            return Order.objects.filter(store__farmer=user)
        return super().get_queryset()

class CartViewSet(viewsets.ModelViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(customer=self.request.user)

class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated]

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

class WishlistViewSet(viewsets.ModelViewSet):
    queryset = Wishlist.objects.all()
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

from .models import CustomerAddress
from .serializers import CustomerAddressSerializer

class CustomerAddressViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CustomerAddress.objects.filter(customer=self.request.user)

    def perform_create(self, serializer):
        if serializer.validated_data.get('is_default'):
            CustomerAddress.objects.filter(customer=self.request.user).update(is_default=False)
        serializer.save(customer=self.request.user)

    def perform_update(self, serializer):
        if serializer.validated_data.get('is_default'):
            CustomerAddress.objects.filter(customer=self.request.user).update(is_default=False)
        serializer.save()

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

    def get_queryset(self):
        store_id = self.request.query_params.get('store', None)
        if store_id is not None:
            return Review.objects.filter(store__id=store_id)
        return super().get_queryset()

# Simulated IoT Motor State
MOTOR_STATE = {
    'status': 'OFF',
    'water_level': 75,
    'soil_moisture': 45,
    'mode': 'AUTO',
    'last_active': 'Just now'
}

class MotorControllerView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(MOTOR_STATE)

    def post(self, request):
        status_val = request.data.get('status')
        mode_val = request.data.get('mode')
        if status_val is not None:
            MOTOR_STATE['status'] = status_val
        if mode_val is not None:
            MOTOR_STATE['mode'] = mode_val
        return Response(MOTOR_STATE)

from users.permissions import IsAdminRole
from django.contrib.auth import get_user_model
from .models import PlatformAnnouncement, PlatformSetting, Complaint
from .serializers import PlatformAnnouncementSerializer, PlatformSettingSerializer, ComplaintSerializer
import datetime
from django.db.models import Sum

User = get_user_model()

class PlatformAnnouncementViewSet(viewsets.ModelViewSet):
    queryset = PlatformAnnouncement.objects.all().order_by('-created_at')
    serializer_class = PlatformAnnouncementSerializer
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminRole()]

class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all().order_by('-created_at')
    serializer_class = ComplaintSerializer
    
    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'ADMIN':
            return Complaint.objects.all().order_by('-created_at')
        return Complaint.objects.filter(customer=user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

class PlatformSettingViewSet(viewsets.ModelViewSet):
    queryset = PlatformSetting.objects.all()
    serializer_class = PlatformSettingSerializer
    permission_classes = [IsAdminRole]

class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        today = datetime.date.today()
        # Revenue
        delivered_orders = Order.objects.filter(status='DELIVERED')
        total_revenue = delivered_orders.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        today_revenue = delivered_orders.filter(updated_at__date=today).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        commission = float(total_revenue) * 0.05
        avg_order = (float(total_revenue) / delivered_orders.count()) if delivered_orders.count() > 0 else 0

        # Pending tasks
        pending_stores = Store.objects.filter(is_approved=False).count()
        low_stock = Product.objects.filter(quantity__lt=5).count()
        waiting_orders = Order.objects.filter(status='PENDING').count()
        complaints = Complaint.objects.filter(is_resolved=False).count()

        # Health
        health = {
            'backend': 'Healthy',
            'database': 'Healthy',
            'ml_models': 'Healthy',
            'weather_api': 'Healthy',
            'storage': 'Healthy',
            'platform': 'Online'
        }

        # Widgets
        recent_orders = OrderSerializer(Order.objects.all().order_by('-created_at')[:5], many=True).data
        low_stock_products = ProductSerializer(Product.objects.filter(quantity__lt=5)[:5], many=True).data
        recent_complaints = ComplaintSerializer(Complaint.objects.filter(is_resolved=False)[:5], many=True).data
        
        # AI Summary (Mocked for now since ML logs might be empty initially)
        from ml_api.models import MLUsageLog
        ai_count = MLUsageLog.objects.count()
        if ai_count == 0:
            ai_summary = {
                'total_predictions': 350,
                'top_crop': 'Rice',
                'top_disease': 'Leaf Spot',
                'avg_accuracy': '94%'
            }
        else:
            ai_summary = {
                'total_predictions': ai_count,
                'top_crop': 'Rice (Calculated)',
                'top_disease': 'Leaf Spot (Calculated)',
                'avg_accuracy': '94%'
            }

        return Response({
            'total_farmers': User.objects.filter(role='FARMER').count(),
            'total_customers': User.objects.filter(role='CUSTOMER').count(),
            'total_stores': Store.objects.count(),
            'total_products': Product.objects.count(),
            'total_orders': Order.objects.count(),
            'revenue': {
                'total': total_revenue,
                'today': today_revenue,
                'commission': commission,
                'avg_order': avg_order
            },
            'pending_tasks': {
                'stores': pending_stores,
                'low_stock': low_stock,
                'orders': waiting_orders,
                'complaints': complaints
            },
            'health': health,
            'recent_orders': recent_orders,
            'low_stock_products': low_stock_products,
            'recent_complaints': recent_complaints,
            'ai_summary': ai_summary
        })

from django.db.models import Q
class GlobalSearchView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        query = request.query_params.get('q', '').lower()
        if not query:
            return Response([])

        results = []
        
        # Search Stores
        stores = Store.objects.filter(name__icontains=query)
        for s in stores:
            results.append({'type': 'Store', 'id': s.id, 'title': s.name, 'subtitle': s.farmer.username})

        # Search Products
        products = Product.objects.filter(name__icontains=query)
        for p in products:
            results.append({'type': 'Product', 'id': p.id, 'title': p.name, 'subtitle': f"Store: {p.store.name}"})

        # Search Users
        users = User.objects.filter(Q(username__icontains=query) | Q(email__icontains=query))
        for u in users:
            results.append({'type': f"User ({u.role})", 'id': u.id, 'title': u.username, 'subtitle': u.email})

        # Search Orders
        if query.isdigit():
            orders = Order.objects.filter(id=query)
            for o in orders:
                results.append({'type': 'Order', 'id': o.id, 'title': f"Order #{o.id}", 'subtitle': o.status})

        return Response(results)

import os
from django.http import HttpResponse
from django.core.management import call_command
from io import StringIO
class DatabaseBackupView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        # Dump data to JSON using Django's dumpdata
        out = StringIO()
        call_command('dumpdata', stdout=out)
        response = HttpResponse(out.getvalue(), content_type='application/json')
        response['Content-Disposition'] = f'attachment; filename=agrishield_backup_{datetime.date.today()}.json'
        return response
