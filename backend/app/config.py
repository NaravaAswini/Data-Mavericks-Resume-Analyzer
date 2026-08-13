import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("SECRET_KEY", "resumeiq_hackathon_super_secret_jwt_key_2026_data_mavericks")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

if os.getenv("APP_ENV") == "test" or "PYTEST_CURRENT_TEST" in os.environ:
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///:memory:")
else:
    _default_db_path = BASE_DIR / "resumeiq.db"
    DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{_default_db_path.as_posix()}")

_upload_dir = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
if not _upload_dir.is_absolute():
    _upload_dir = BASE_DIR / _upload_dir
UPLOAD_DIR = str(_upload_dir)

UPLOAD_DIR_PATH = Path(UPLOAD_DIR)
UPLOAD_DIR_PATH.mkdir(parents=True, exist_ok=True)
