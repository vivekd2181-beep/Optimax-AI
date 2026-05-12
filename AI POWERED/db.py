import mysql.connector
from mysql.connector import Error

def create_db_connection():
    """
    Creates a connection to the MySQL database.
    """
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='password', # User should update this to match their local DB
            database='analytics_db'
        )
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def initialize_database():
    """
    Initializes the analytics_db and prediction_logs table.
    """
    try:
        # Connect without database first to create it if needed
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='password' # User should update this to match their local DB
        )
        cursor = connection.cursor()
        cursor.execute("CREATE DATABASE IF NOT EXISTS analytics_db")
        cursor.execute("USE analytics_db")
        
        # Create prediction logs table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS prediction_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                input_features JSON,
                prediction INT,
                probability FLOAT,
                response_time_ms FLOAT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
        cursor.close()
        connection.close()
        print("Database 'analytics_db' and 'prediction_logs' table initialized successfully.")
    except Error as e:
        print(f"Database initialization failed: {e}")

if __name__ == "__main__":
    initialize_database()
