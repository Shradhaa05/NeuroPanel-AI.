import json
import os
import uuid
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("NeuroPanelDB")

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
os.makedirs(DATA_DIR, exist_ok=True)

class JSONCollection:
    def __init__(self, name):
        self.name = name
        self.filepath = os.path.join(DATA_DIR, f"{name}.json")
        self._ensure_file()

    def _ensure_file(self):
        if not os.path.exists(self.filepath):
            with open(self.filepath, 'w') as f:
                json.dump([], f)

    def _read(self):
        self._ensure_file()
        try:
            with open(self.filepath, 'r') as f:
                return json.load(f)
        except Exception:
            return []

    def _write(self, data):
        with open(self.filepath, 'w') as f:
            json.dump(data, f, indent=2, default=str)

    def find(self, query=None):
        data = self._read()
        if not query:
            return data
        
        results = []
        for doc in data:
            match = True
            for k, v in query.items():
                # Handle nested matching or basic equality
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                results.append(doc)
        return results

    def find_one(self, query=None):
        results = self.find(query)
        return results[0] if results else None

    def insert_one(self, document):
        doc_copy = document.copy()
        if "_id" not in doc_copy:
            doc_copy["_id"] = str(uuid.uuid4())
        data = self._read()
        data.append(doc_copy)
        self._write(data)
        
        class InsertOneResult:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        return InsertOneResult(doc_copy["_id"])

    def update_one(self, query, update, upsert=False):
        data = self._read()
        updated = False
        
        # Extract the fields to be set
        set_dict = update.get('$set', {}) if isinstance(update, dict) and '$set' in update else update

        for doc in data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                for uk, uv in set_dict.items():
                    doc[uk] = uv
                updated = True
                break

        if not updated and upsert:
            new_doc = query.copy()
            for uk, uv in set_dict.items():
                new_doc[uk] = uv
            if "_id" not in new_doc:
                new_doc["_id"] = str(uuid.uuid4())
            data.append(new_doc)
            self._write(data)
            return True

        if updated:
            self._write(data)
        return updated

    def delete_many(self, query):
        data = self._read()
        new_data = []
        deleted_count = 0
        for doc in data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                deleted_count += 1
            else:
                new_data.append(doc)
        self._write(new_data)
        
        class DeleteResult:
            def __init__(self, count):
                self.deleted_count = count
        return DeleteResult(deleted_count)

    def count_documents(self, query=None):
        return len(self.find(query))

class JSONDatabase:
    def __init__(self):
        self._collections = {}

    def __getitem__(self, name):
        if name not in self._collections:
            self._collections[name] = JSONCollection(name)
        return self._collections[name]

    def __getattr__(self, name):
        return self[name]

class JSONMongoClient:
    def __init__(self, *args, **kwargs):
        self.db = JSONDatabase()

    def __getitem__(self, name):
        return self.db

    def __getattr__(self, name):
        return self.db

# Dynamic client resolution
def get_db_client(uri="mongodb://localhost:27017/"):
    try:
        # Check if environment dictates fallback directly
        if os.environ.get("NEUROPANEL_FALLBACK_DB", "true").lower() == "true":
            logger.info("Using local JSON-backed MongoDB fallback simulation.")
            return JSONMongoClient()
        
        client = MongoClient(uri, serverSelectionTimeoutMS=1000)
        client.server_info()  # triggers connection failure if not running
        logger.info("Successfully connected to live MongoDB server.")
        return client
    except Exception as e:
        logger.warning(f"Failed to connect to MongoDB ({e}). Falling back to JSON-backed database simulation.")
        return JSONMongoClient()

db_client = get_db_client()
db = db_client["neuropanel_db"]
