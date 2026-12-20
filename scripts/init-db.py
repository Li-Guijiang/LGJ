import app.models  # noqa: F401  (register all SQLModel tables)
from app.database import init_db

init_db()
print("tables initialized")
