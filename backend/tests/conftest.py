import os
import tempfile
from pathlib import Path


test_db_path = Path(tempfile.gettempdir()) / "talentnet_pytest.db"
os.environ.setdefault("TALENTNET_DATABASE_URL", f"sqlite:///{test_db_path.as_posix()}")
