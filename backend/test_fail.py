import requests
import json

payload = {
    "username": "farmer_fail_test",
    "password": "Password123!",
    "email": "farmerfail@example.com",
    "first_name": "New",
    "last_name": "Farmer",
    "phone": "9876543210",
    "farm_name": "My Farm",
    "location": "NY",
    "address": "",
    "role": "FARMER"
}

res = requests.post("http://127.0.0.1:8000/api/users/register/", json=payload)
print(res.status_code)
print(res.text)
