from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StoreViewSet, ProductViewSet, OrderViewSet, CartViewSet, 
    AlertViewSet, NotificationViewSet, WishlistViewSet, ReviewViewSet, MotorControllerView,
    PlatformAnnouncementViewSet, ComplaintViewSet, PlatformSettingViewSet, AdminDashboardStatsView,
    GlobalSearchView, DatabaseBackupView, CustomerAddressViewSet
)

router = DefaultRouter()
router.register(r'stores', StoreViewSet)
router.register(r'products', ProductViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'cart', CartViewSet)
router.register(r'alerts', AlertViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'wishlist', WishlistViewSet)
router.register(r'reviews', ReviewViewSet)
router.register(r'addresses', CustomerAddressViewSet, basename='addresses')
router.register(r'complaints', ComplaintViewSet, basename='complaints')
router.register(r'admin/announcements', PlatformAnnouncementViewSet, basename='admin-announcements')
router.register(r'admin/settings', PlatformSettingViewSet, basename='admin-settings')

urlpatterns = [
    path('', include(router.urls)),
    path('motor-control/', MotorControllerView.as_view(), name='motor-control'),
    path('admin/dashboard/stats/', AdminDashboardStatsView.as_view(), name='admin-dashboard-stats'),
    path('admin/search/', GlobalSearchView.as_view(), name='admin-search'),
    path('admin/backup/', DatabaseBackupView.as_view(), name='admin-backup'),
]
