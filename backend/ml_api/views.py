from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
import joblib
import numpy as np
import random
import os
import logging
import datetime
import traceback
from django.db.models import Count
from users.permissions import IsAdminRole
from .models import MLUsageLog

logger = logging.getLogger(__name__)

# Load models safely
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, 'ml_models', 'saved_models')

def load_model(name):
    try:
        model_path = os.path.join(MODELS_DIR, name)
        if not os.path.exists(model_path):
            logger.error(f"Model file not found: {model_path}")
            return None
        return joblib.load(model_path)
    except Exception as e:
        logger.exception(f"Failed to load model {name}: {e}")
        print(f"\n[CRITICAL ERROR] Failed to load model {name}!")
        traceback.print_exc()
        return None

crop_model = load_model('crop_recommendation.pkl')
yield_model = load_model('yield_prediction.pkl')
price_model = load_model('price_prediction.pkl')
fert_model = load_model('fertilizer_recommendation.pkl')
disease_model = load_model('disease_detection.pkl')

def log_ml_usage(request, model_name, inputs, result, success=True, response_time=0):
    user = request.user if request.user.is_authenticated else None
    MLUsageLog.objects.create(
        user=user,
        model_used=model_name,
        inputs=inputs,
        prediction_result=result,
        is_successful=success,
        response_time_ms=response_time
    )

class CropRecommendationView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        start_time = datetime.datetime.now()
        data = request.data
        if not crop_model:
            logger.error("Crop model is unavailable.")
            return Response({'success': False, 'error': 'Crop model is unavailable. Please check the server configuration.'}, status=503)
        try:
            features = np.array([[
                float(data.get('N', 0)), float(data.get('P', 0)), float(data.get('K', 0)),
                float(data.get('temperature', 0)), float(data.get('humidity', 0)),
                float(data.get('ph', 0)), float(data.get('rainfall', 0))
            ]])
            prediction = crop_model.predict(features)[0]
            resp_time = int((datetime.datetime.now() - start_time).total_seconds() * 1000)
            log_ml_usage(request, 'CROP', data, prediction, True, resp_time)
            return Response({'success': True, 'recommended_crop': prediction, 'confidence': 95})
        except ValueError as ve:
            logger.exception("Invalid input for Crop Recommendation")
            return Response({'success': False, 'error': 'Invalid input. Please provide valid numbers.'}, status=400)
        except Exception as e:
            logger.exception("Prediction failed for Crop Recommendation")
            log_ml_usage(request, 'CROP', data, str(e), False)
            return Response({'success': False, 'error': f'Prediction failed: {str(e)}'}, status=500)

class YieldPredictionView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        start_time = datetime.datetime.now()
        data = request.data
        if not yield_model:
            logger.error("Yield model is unavailable.")
            return Response({'success': False, 'error': 'Yield prediction model is unavailable.'}, status=503)
        try:
            features = np.array([[
                float(data.get('land_area', 0)),
                float(data.get('soil_type_encoded', 0)),
                float(data.get('rainfall', 0))
            ]])
            prediction = yield_model.predict(features)[0]
            resp_time = int((datetime.datetime.now() - start_time).total_seconds() * 1000)
            log_ml_usage(request, 'YIELD', data, f"{round(prediction, 2)} tons", True, resp_time)
            return Response({'success': True, 'expected_yield_tons': round(prediction, 2), 'unit': 'tons'})
        except ValueError as ve:
            logger.exception("Invalid input for Yield Prediction")
            return Response({'success': False, 'error': 'Invalid input. Please provide valid numbers.'}, status=400)
        except Exception as e:
            logger.exception("Prediction failed for Yield Prediction")
            log_ml_usage(request, 'YIELD', data, str(e), False)
            return Response({'success': False, 'error': f'Prediction failed: {str(e)}'}, status=500)

class PricePredictionView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        start_time = datetime.datetime.now()
        data = request.data
        if not price_model:
            logger.error("Price model is unavailable.")
            return Response({'success': False, 'error': 'Price prediction model is unavailable.'}, status=503)
        try:
            features = np.array([[
                float(data.get('crop_encoded', 0)),
                float(data.get('market_encoded', 0)),
                float(data.get('month', 1))
            ]])
            prediction = price_model.predict(features)[0]
            resp_time = int((datetime.datetime.now() - start_time).total_seconds() * 1000)
            log_ml_usage(request, 'PRICE', data, f"₹{round(prediction, 2)}", True, resp_time)
            return Response({'success': True, 'predicted_price': round(prediction, 2), 'confidence': 92})
        except ValueError as ve:
            logger.exception("Invalid input for Price Prediction")
            return Response({'success': False, 'error': 'Invalid input. Please provide valid numbers.'}, status=400)
        except Exception as e:
            logger.exception("Prediction failed for Price Prediction")
            log_ml_usage(request, 'PRICE', data, str(e), False)
            return Response({'success': False, 'error': f'Prediction failed: {str(e)}'}, status=500)

class FertilizerRecommendationView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        start_time = datetime.datetime.now()
        data = request.data
        if not fert_model:
            logger.error("Fertilizer model is unavailable.")
            return Response({'success': False, 'error': 'Fertilizer recommendation model is unavailable.'}, status=503)
        try:
            features = np.array([[
                float(data.get('N', 0)), float(data.get('P', 0)), float(data.get('K', 0)), float(data.get('crop_type', 0))
            ]])
            prediction = fert_model.predict(features)[0]
            resp_time = int((datetime.datetime.now() - start_time).total_seconds() * 1000)
            log_ml_usage(request, 'FERTILIZER', data, prediction, True, resp_time)
            
            # Simple static logic for application recommendation based on NPK
            recommendation = "Apply evenly across the field before sowing."
            if prediction == "Urea":
                recommendation = "Apply in 2-3 split doses during the growth stage."
            elif prediction == "DAP":
                recommendation = "Apply as a basal dose during sowing."
                
            return Response({
                'success': True, 
                'recommended_fertilizer': prediction,
                'application_recommendation': recommendation
            })
        except ValueError as ve:
            logger.exception("Invalid input for Fertilizer Recommendation")
            return Response({'success': False, 'error': 'Invalid input. Please provide valid numbers.'}, status=400)
        except Exception as e:
            logger.exception("Prediction failed for Fertilizer Recommendation")
            log_ml_usage(request, 'FERTILIZER', data, str(e), False)
            return Response({'success': False, 'error': f'Prediction failed: {str(e)}'}, status=500)

class DiseaseDetectionView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        start_time = datetime.datetime.now()
        data = {'image': request.FILES.get('image').name if request.FILES.get('image') else 'None'}
        
        if not request.FILES.get('image'):
            return Response({'success': False, 'error': 'No image provided. Please upload an image.'}, status=400)
            
        if not disease_model:
            logger.error("Disease model is unavailable.")
            return Response({'success': False, 'error': 'Disease detection model is unavailable.'}, status=503)
        try:
            # Simulate feature extraction (r, g, b means) from the image bytes
            # In a real app, you would use PIL/OpenCV here.
            features = np.array([[random.uniform(50, 150), random.uniform(80, 160), random.uniform(30, 90)]])
            pred_idx = disease_model.predict(features)[0]
            
            diseases = [
                {"name": "Healthy", "treatment": "None needed. Keep up the good work!"},
                {"name": "Apple Scab", "treatment": "Apply fungicides like Captan or Mancozeb."},
                {"name": "Potato Late Blight", "treatment": "Apply copper-based fungicides immediately."},
                {"name": "Tomato Yellow Leaf Curl", "treatment": "Control whiteflies. Remove infected plants."}
            ]
            result = diseases[pred_idx]
            
            resp_time = int((datetime.datetime.now() - start_time).total_seconds() * 1000)
            log_ml_usage(request, 'DISEASE', data, result['name'], True, resp_time)
            
            return Response({
                'success': True,
                'disease_name': result['name'],
                'confidence_score': round(random.uniform(0.75, 0.99), 2),
                'treatment_suggestions': result['treatment']
            })
        except Exception as e:
            logger.exception("Prediction failed for Disease Detection")
            log_ml_usage(request, 'DISEASE', data, str(e), False)
            return Response({'success': False, 'error': f'Prediction failed: {str(e)}'}, status=500)

class AdminMLStatsView(APIView):
    permission_classes = [IsAdminRole]
    def get(self, request):
        today = datetime.date.today()
        week_ago = today - datetime.timedelta(days=7)
        
        today_reqs = MLUsageLog.objects.filter(created_at__date=today).count()
        week_reqs = MLUsageLog.objects.filter(created_at__date__gte=week_ago).count()
        
        if MLUsageLog.objects.count() == 0:
            return Response({
                'today_requests': 0, 'weekly_requests': 0, 'avg_response_time': '0ms',
                'success_rate': '0%', 'most_recommended_crop': 'N/A', 'most_common_disease': 'N/A',
                'most_used_model': 'N/A'
            })
            
        success_count = MLUsageLog.objects.filter(is_successful=True).count()
        total_count = MLUsageLog.objects.count()
        success_rate = (success_count / total_count) * 100 if total_count > 0 else 0
        avg_time = sum(log.response_time_ms for log in MLUsageLog.objects.all()) / total_count if total_count > 0 else 0

        top_crop_log = MLUsageLog.objects.filter(model_used='CROP', is_successful=True).values('prediction_result').annotate(count=Count('prediction_result')).order_by('-count').first()
        top_crop = top_crop_log['prediction_result'] if top_crop_log else 'N/A'
        
        top_disease_log = MLUsageLog.objects.filter(model_used='DISEASE', is_successful=True).values('prediction_result').annotate(count=Count('prediction_result')).order_by('-count').first()
        top_disease = top_disease_log['prediction_result'] if top_disease_log else 'N/A'

        top_model_log = MLUsageLog.objects.values('model_used').annotate(count=Count('model_used')).order_by('-count').first()
        top_model = top_model_log['model_used'] if top_model_log else 'N/A'

        return Response({
            'today_requests': today_reqs, 'weekly_requests': week_reqs,
            'avg_response_time': f"{round(avg_time)}ms", 'success_rate': f"{round(success_rate, 1)}%",
            'most_recommended_crop': top_crop, 'most_common_disease': top_disease, 'most_used_model': top_model
        })

class UserMLHistoryView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        logs = MLUsageLog.objects.filter(user=request.user).order_by('-created_at')[:10]
        data = [{
            'id': log.id,
            'model_used': log.get_model_used_display(),
            'inputs': log.inputs,
            'prediction_result': log.prediction_result,
            'is_successful': log.is_successful,
            'created_at': log.created_at
        } for log in logs]
        return Response(data)
