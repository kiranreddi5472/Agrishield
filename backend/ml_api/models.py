from django.db import models
from django.conf import settings

class MLUsageLog(models.Model):
    MODEL_CHOICES = (
        ('CROP', 'Crop Recommendation'),
        ('YIELD', 'Yield Prediction'),
        ('PRICE', 'Price Prediction'),
        ('DISEASE', 'Disease Detection'),
        ('FERTILIZER', 'Fertilizer Recommendation'),
    )
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    model_used = models.CharField(max_length=20, choices=MODEL_CHOICES)
    inputs = models.JSONField(null=True, blank=True)
    prediction_result = models.CharField(max_length=255)
    confidence_score = models.FloatField(null=True, blank=True)
    response_time_ms = models.IntegerField(default=0)
    is_successful = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
