import pymysql

try:
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='Kiran@123',
        port=3306
    )
    with connection.cursor() as cursor:
        cursor.execute("CREATE DATABASE IF NOT EXISTS agrishield_db;")
    connection.commit()
    connection.close()
    print("Database agrishield_db created successfully.")
except Exception as e:
    print(f"Error creating database: {e}")
