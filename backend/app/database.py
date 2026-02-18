from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "sehatlog")

# Async client for FastAPI
mongo_client: AsyncIOMotorClient = None
database = None

# Sync client for seed scripts
sync_client: MongoClient = None

async def connect_db():
    """Connect to MongoDB"""
    global mongo_client, database
    mongo_client = AsyncIOMotorClient(MONGO_URL)
    database = mongo_client[DATABASE_NAME]
    print(f"✅ Connected to MongoDB: {DATABASE_NAME}")

async def close_db():
    """Close MongoDB connection"""
    global mongo_client
    if mongo_client:
        mongo_client.close()
        print("❌ Closed MongoDB connection")

def get_database():
    """Get database instance"""
    return database

def get_sync_database():
    """Get synchronous database for seed scripts"""
    global sync_client
    if not sync_client:
        sync_client = MongoClient(MONGO_URL)
    return sync_client[DATABASE_NAME]
