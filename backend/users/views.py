from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer

    def post(self, request, *args, **kwargs):
        print("Incoming Data:", request.data)
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Serializer Errors:", serializer.errors)
            return Response(serializer.errors, status=400)
        self.perform_create(serializer)
        return Response(serializer.data, status=201)

class UserProfileView(generics.RetrieveAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

from rest_framework import viewsets
from rest_framework.decorators import action
from .models import SystemLog
from .serializers import SystemLogSerializer
from .permissions import IsAdminRole

class AdminUserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        role = self.request.query_params.get('role')
        if role:
            return User.objects.filter(role=role.upper()).order_by('-date_joined')
        return User.objects.all().order_by('-date_joined')

    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        user = self.get_object()
        user.is_active = False
        user.save()
        return Response({'status': 'suspended'})

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        user = self.get_object()
        user.is_active = True
        user.save()
        return Response({'status': 'activated'})

class SystemLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SystemLog.objects.all().order_by('-created_at')
    serializer_class = SystemLogSerializer
    permission_classes = [IsAdminRole]

from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

from rest_framework.views import APIView
from rest_framework import status
import random
from django.utils import timezone
from datetime import timedelta
from .models import PasswordResetOTP

class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Return success even if user doesn't exist for security reasons (prevent user enumeration)
            return Response({'message': 'If an account with that email exists, an OTP has been sent.'})
            
        # Generate 6-digit OTP
        otp_code = str(random.randint(100000, 999999))
        
        # Disable previous OTPs for this user
        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)
        
        # Save new OTP
        PasswordResetOTP.objects.create(user=user, otp_code=otp_code)
        
        # MOCK SENDING EMAIL
        print(f"=====================================")
        print(f"MOCK EMAIL TO {email}")
        print(f"Subject: AgriShield Password Reset OTP")
        print(f"Your OTP is: {otp_code}")
        print(f"This OTP will expire in 5 minutes.")
        print(f"=====================================")
        
        return Response({'message': 'If an account with that email exists, an OTP has been sent.'})

class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp_code = request.data.get('otp')
        new_password = request.data.get('new_password')
        
        if not all([email, otp_code, new_password]):
            return Response({'error': 'Email, OTP, and new password are required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        # Password strength validation
        import re
        if len(new_password) < 8 or not re.search(r'[A-Z]', new_password) or not re.search(r'[a-z]', new_password) or not re.search(r'[0-9]', new_password) or not re.search(r'[^A-Za-z0-9]', new_password):
            return Response({'error': 'Password must be at least 8 characters long, contain an uppercase letter, a lowercase letter, a number, and a special character.'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            user = User.objects.get(email=email)
            otp_obj = PasswordResetOTP.objects.filter(user=user, otp_code=otp_code, is_used=False).latest('created_at')
            
            # Check expiry (5 mins)
            if timezone.now() > otp_obj.created_at + timedelta(minutes=5):
                return Response({'error': 'OTP has expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Check attempts
            if otp_obj.attempts >= 3:
                otp_obj.is_used = True
                otp_obj.save()
                return Response({'error': 'Too many failed attempts. Please request a new OTP.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Success
            user.set_password(new_password)
            user.save()
            
            # Invalidate all OTPs
            PasswordResetOTP.objects.filter(user=user).update(is_used=True)
            
            return Response({'message': 'Password successfully reset.'})
            
        except User.DoesNotExist:
            return Response({'error': 'Invalid request.'}, status=status.HTTP_400_BAD_REQUEST)
        except PasswordResetOTP.DoesNotExist:
            # Increment attempts on latest OTP if it exists
            try:
                latest_otp = PasswordResetOTP.objects.filter(user__email=email, is_used=False).latest('created_at')
                latest_otp.attempts += 1
                latest_otp.save()
            except:
                pass
            return Response({'error': 'Invalid OTP.'}, status=status.HTTP_400_BAD_REQUEST)
