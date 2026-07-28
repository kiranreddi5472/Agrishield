from django.urls import path
from .views import (
    CropRecommendationView,
    YieldPredictionView,
    PricePredictionView,
    FertilizerRecommendationView,
    DiseaseDetectionView,
    AdminMLStatsView,
    UserMLHistoryView
)

urlpatterns = [
    path('crop-recommendation/', CropRecommendationView.as_view(), name='crop-recommendation'),
    path('yield-prediction/', YieldPredictionView.as_view(), name='yield-prediction'),
    path('price-prediction/', PricePredictionView.as_view(), name='price-prediction'),
    path('fertilizer-recommendation/', FertilizerRecommendationView.as_view(), name='fertilizer-recommendation'),
    path('disease-detection/', DiseaseDetectionView.as_view(), name='disease-detection'),
    path('admin/stats/', AdminMLStatsView.as_view(), name='admin-ml-stats'),
    path('user-history/', UserMLHistoryView.as_view(), name='user-ml-history'),
]
