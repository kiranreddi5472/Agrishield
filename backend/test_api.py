import requests
import json

BASE_URL = 'http://localhost:8000/api'

def run_tests():
    print("1. Login API Response")
    res = requests.post(f"{BASE_URL}/users/login/", json={
        "username": "customer_jane",
        "password": "password123"
    })
    token = res.json().get('access')
    print(json.dumps(res.json(), indent=2))
    
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n2. Products List API Response (Showing INR currency)")
    res = requests.get(f"{BASE_URL}/marketplace/products/", headers=headers)
    print(json.dumps(res.json(), indent=2))
    
    print("\n3. Crop Recommendation API Response")
    res = requests.post(f"{BASE_URL}/ml/crop-recommendation/", json={
        "N": 90, "P": 42, "K": 43, "temperature": 20.8, "humidity": 82.0, "ph": 6.5, "rainfall": 202.9
    })
    print(json.dumps(res.json(), indent=2))

if __name__ == '__main__':
    try:
        run_tests()
    except Exception as e:
        print(f"Error: {e}. Is the server running?")
